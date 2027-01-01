# ProFinans - çevrimdışı kullanım için yerel başlatıcı
# PowerShell 5.1+ ile çalışır. Node.js veya internet bağlantısı gerektirmez.

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 8765
$Prefix = "http://127.0.0.1:$Port/"

if (-not (Test-Path (Join-Path $Root "index.html"))) {
    Write-Host "index.html bulunamadi: $Root" -ForegroundColor Red
    Read-Host "Kapatmak icin Enter"
    exit 1
}

# Port doluysa başka bir yerel port dene.
$listener = $null
foreach ($candidate in 8765..8775) {
    try {
        $test = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $candidate)
        $test.Start()
        $test.Stop()
        $Port = $candidate
        $Prefix = "http://127.0.0.1:$Port/"
        break
    } catch {}
}

try {
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add($Prefix)
    $listener.Start()
} catch {
    Write-Host "Yerel sunucu baslatilamadi: $($_.Exception.Message)" -ForegroundColor Red
    Read-Host "Kapatmak icin Enter"
    exit 1
}

$url = "http://127.0.0.1:$Port/"
Write-Host "ProFinans aciliyor: $url" -ForegroundColor Green
Write-Host "Bu pencereyi kapatmayin; kapatirsaniz yerel sunucu durur."
Start-Process $url

$mime = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".webmanifest" = "application/manifest+json"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".woff" = "font/woff"
    ".woff2" = "font/woff2"
    ".ttf"  = "font/ttf"
    ".ico"  = "image/x-icon"
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        try {
            $requestPath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
            if ([string]::IsNullOrWhiteSpace($requestPath)) { $requestPath = "index.html" }

            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $requestPath))
            $rootFull = [System.IO.Path]::GetFullPath($Root).TrimEnd('\') + '\'
            if (-not $fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -or
                -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                $context.Response.StatusCode = 404
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 - Not Found")
            } else {
                $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
                $context.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
                if ($requestPath -eq "sw.js") {
                    $context.Response.Headers.Add("Service-Worker-Allowed", "/")
                    $context.Response.Headers.Add("Cache-Control", "no-cache")
                }
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                $context.Response.StatusCode = 200
            }

            $context.Response.ContentLength64 = $bytes.Length
            if ($context.Request.HttpMethod -ne "HEAD") {
                $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
        } catch {
            try { $context.Response.StatusCode = 500 } catch {}
        } finally {
            $context.Response.OutputStream.Close()
        }
    }
} finally {
    if ($listener -and $listener.IsListening) { $listener.Stop() }
    if ($listener) { $listener.Close() }
}
