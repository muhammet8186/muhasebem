$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$port = 8765
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)

function Get-ContentType([string]$path) {
    switch ([System.IO.Path]::GetExtension($path).ToLowerInvariant()) {
        '.html' { 'text/html; charset=utf-8'; break }
        '.js' { 'text/javascript; charset=utf-8'; break }
        '.webmanifest' { 'application/manifest+json; charset=utf-8'; break }
        '.json' { 'application/json; charset=utf-8'; break }
        '.png' { 'image/png'; break }
        '.css' { 'text/css; charset=utf-8'; break }
        '.svg' { 'image/svg+xml'; break }
        '.woff2' { 'font/woff2'; break }
        '.woff' { 'font/woff'; break }
        '.ttf' { 'font/ttf'; break }
        '.otf' { 'font/otf'; break }
        default { 'application/octet-stream' }
    }
}

function Send-Response($stream, [int]$status, [string]$reason, [string]$contentType, [byte[]]$body, [bool]$headOnly) {
    $headers = "HTTP/1.1 $status $reason`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`nX-Content-Type-Options: nosniff`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headers)
    $stream.Write($headerBytes, 0, $headerBytes.Length)
    if (-not $headOnly -and $body.Length -gt 0) { $stream.Write($body, 0, $body.Length) }
    $stream.Flush()
}

try {
    $listener.Start()
    Start-Process "http://localhost:$port/ProFinans-Son.html"
    Write-Host "ProFinans açıldı: http://localhost:$port/ProFinans-Son.html"
    Write-Host 'Bu pencereyi uygulamayı kullanırken açık bırakın. Durdurmak için Ctrl+C basın.'

    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) { continue }
            $parts = $requestLine.Split(' ')
            $method = $parts[0]
            $requestPath = $parts[1].Split('?')[0]
            while ($true) { $headerLine = $reader.ReadLine(); if ([string]::IsNullOrEmpty($headerLine)) { break } }
            $reader.Dispose()

            if ($method -notin @('GET', 'HEAD')) {
                Send-Response $stream 405 'Method Not Allowed' 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Method not allowed')) ($method -eq 'HEAD')
                continue
            }

            $relativePath = [System.Uri]::UnescapeDataString($requestPath.TrimStart('/')).Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            if ([string]::IsNullOrWhiteSpace($relativePath)) { $relativePath = 'ProFinans-Son.html' }
            $filePath = [System.IO.Path]::GetFullPath((Join-Path $root $relativePath))
            $rootPrefix = $root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
            if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
                Send-Response $stream 403 'Forbidden' 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Forbidden')) ($method -eq 'HEAD')
            } elseif (Test-Path -LiteralPath $filePath -PathType Leaf) {
                $body = [System.IO.File]::ReadAllBytes($filePath)
                Send-Response $stream 200 'OK' (Get-ContentType $filePath) $body ($method -eq 'HEAD')
            } else {
                Send-Response $stream 404 'Not Found' 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Not found')) ($method -eq 'HEAD')
            }
        } catch {
            Write-Warning "İstek işlenemedi: $($_.Exception.Message)"
        } finally {
            $client.Close()
        }
    }
} catch {
    Write-Error "ProFinans yerel sunucusu başlatılamadı: $($_.Exception.Message)"
    Write-Host '8765 numaralı bağlantı noktası kullanımda olabilir.'
    Read-Host 'Çıkmak için Enter basın'
} finally {
    if ($listener) { $listener.Stop() }
}
