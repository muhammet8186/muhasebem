ProFinans - Tarayici Tabanli Kalici Yedekleme Klasoru

KURULUM
1. ZIP dosyasini bir klasore cikarin.
2. index.html dosyasini Chrome veya Edge ile acin.
3. Ayarlar > Veri Yedekleme > Yedekleme Klasoru Sec adimina gidin.
4. Yedeklerin saklanacagi klasoru secin.

KULLANIM
- Klasor taniticisi tarayicinin IndexedDB alaninda saklanir.
- Ayni tarayici profili ve ayni uygulama adresiyle tekrar acildiginda tanitici geri yuklenir.
- index.html (file://) ve web adresi farkli kaynaklardir; her biri icin ilk kullanimda klasor bir kez secilmelidir.
- Tarayici guvenlik nedeniyle yeniden acilista izin isteyebilir. Bu durumda Kayitli Klasore Izin Ver dugmesini kullanin.
- Chrome veya Edge onerilir. Bazi tarayicilar file:// adresinde klasor secimini desteklemeyebilir.

NOT
Bu surumde Node.js veya Render gerekmez. Tarayici verileri temizlenirse ya da baska tarayici profili kullanilirsa klasor taniticisi kaybolabilir.


PROGRAMI BASLATMA
- ZIP dosyasini cikardiktan sonra Start-ProFinans.cmd dosyasina cift tiklayin.
- Program varsayilan internet tarayicinizda index.html dosyasini acar.
- Bu baslatici yalnizca programi acar; Node.js veya arka plan servisi baslatmaz.


CEVRIMDISI BASLATMA:
Windows'ta Start-ProFinans.ps1 dosyasina sag tiklayip PowerShell ile calistirin veya Start-ProFinans.cmd dosyasina cift tiklayin. Yerel sunucu penceresini uygulama kullanildigi surece acik birakin. Ilk acilista uygulama dosyalari tarayiciya onbelleklenir; sonraki acilislar ayni tarayici profiliyle cevrimdisi kullanimi destekler. Node.js ve internet baglantisi gerekmez.
