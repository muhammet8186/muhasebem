PROFINANS - BAKIM VE KONTROL PAKETI
===================================

Baslatma (Windows)
------------------
1. ZIP dosyasini bir klasore cikartin.
2. Start-ProFinans.cmd dosyasina cift tiklayin.
3. Acilan PowerShell penceresini uygulamayi kullandiginiz surece kapatmayin.

Alternatif olarak index.html dosyasini bir web sunucusu uzerinden acabilirsiniz.
PWA / cevrimdisi kullanim icin uygulamanin HTTP(S) uzerinden sunulmasi gerekir;
file:// adresinden acmak Service Worker ozelliklerini etkinlestirmez.

Veri kaydi hakkinda
-------------------
ProFinans isletme verilerini tarayici localStorage alanina kalici olarak yazmaz.
Veriler secilen / olusturulan XLSX dosyasinda tutulur. Android gibi dosyaya dogrudan
yazma API'si bulunmayan tarayicilarda her kayit sonrasinda guncel XLSX dosyasi
indirilir. Indirilen en yeni dosyayi kullanin ve sonraki acilista yeniden secin.
Duzenli olarak Excel ve JSON tam yedegi alin.

Kontrol ozeti
-------------
- Tum satir ici JavaScript bloklari Node.js sozdizimi denetiminden gecirildi.
- index.html ve ProFinans-Son.html dosyalari ayni guncel surume esitlendi.
- Service Worker onbellek listesinde belirtilen yerel dosyalarin mevcut oldugu dogrulandi.
- PWA onbellek surumu guncellendi; uygulama kabugu yenilenir.
- ZIP arsiv butunlugu kontrol edildi.

Not: Bu paket statik / sozdizimi ve dosya butunlugu kontrollerinden gecirilmistir.
Tum muhasebe senaryolari, farkli cihazlardaki dosya izinleri ve gercek kullanici
is akislari icin ayri saha testi gerekir. Finansal verilerle kullanmadan once test
verisiyle kaydetme, kapatip yeniden acma ve yedekten geri yukleme adimlarini deneyin.


Yeni makbuz firma/seri takibi
-----------------------------
- Makbuz grubu taniminda firma adi tutulur.
- Gelir/Gider ve cari tahsilat/odeme kayitlarinda firma ve seri secilebilir.
- Firma secimi yalnizca acik uygulama oturumunda bellekte tutulur; yeniden acilista sifirlanir.
- Ayni makbuz numarasi farkli firmalarda veya farkli serilerde kullanilabilir.
- Ayni firma + seri + numara tekrarinda uyari verilir.
