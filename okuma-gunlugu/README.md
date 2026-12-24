# Okuma Günlüğüm

Öğrencilerin bireysel kitap okumalarını takip eden uygulama.

- Öğrenci kullanıcı adı (örn. `aysey`) ve şifresiyle (örn. `kedi47`) girer. Türkçe harf ve büyük harf fark etmez.
- Her gün kitap adını, kaç sayfa okuduğunu ve ne anladığını yazar. Daha önce girdiği kitaplar dokunarak seçilir; biten kitap işaretlenir. Okunan sayfalar her 100'ü geçtiğinde boğumlar birleşip süslü bir boğum olur. Okudukça kitap kurdu uzar, okumadığı günlerde enerjisi azalır.
- Bir gün 15 sayfa ve üzeri okuyan öğrenci ertesi gün öğretmeninden tebrik mesajı ve konfetiyle karşılanır.
- Öğretmen paneli (okul Google hesabıyla giriş): günlük ve haftalık görünüm, öğrenci bazlı grafik, sınıf listeleri, kullanıcı adı/şifre kartları, şifre yenileme ve kullanıcı adı değiştirme; 3 gün ve daha uzun süredir okuma girmeyen öğrenciler uyarısı; öğretmenin kendi tebrik mesajları.
- Oturum sayfa yenilenince korunur; "Beni hatırla" işaretlenirse tarayıcı kapanınca da sürer.
- Ortak öğretmen paneli: üstte **Kitap Kurdu** ve **Video Kutusu** sekmeleri. Video Kutusu (öğrenci videoları, Google Drive) ayrı bir Apps Script projesidir; panel ona öğretmenin oturumuyla sorar. Yönetici, Okul sekmesinden her öğretmene hangi uygulamanın açılacağını seçer ve öğretmeni birden fazla sınıfa atar.
- Yönetici paneli: öğretmen ekleme/çıkarma, sınıfları öğretmene devretme, okul geneli 7 günlük özet.

## Yapı (yeni sistem)

| Parça | Nerede |
|---|---|
| Site (öğrenci ve öğretmen ekranları) | Firebase Hosting — `web/index.html` |
| Veritabanı | Cloud Firestore — erişim `web/firestore.rules` ile sınırlı |
| Giriş | Firebase Authentication — öğrenciler kullanıcı adı + şifre, öğretmenler Google |
| Yönetim köprüsü | Google Apps Script — `Firebase.gs` (öğrenci hesabı açma, yayınlama, taşıma) |

`web/` klasörüne gönderilen her değişiklik, Apps Script köprüsü tarafından en geç 5 dakikada Firebase'e yayınlanır.

## Eski sistem

`Index.html` ve `Code.gs` eski (yalnızca Apps Script + Google E-Tablo) sürümdür. `eskiVerileriTasi` ile veriler yeni sisteme taşınır (öğrencilere kullanıcı adı ve yeni şifre verilir). Önceki sürümde sınıf kodu + meyve şifresiyle taşınmış öğrenciler `girisBilgileriniYenile` ile çevrilir; `eskiAdresiYonlendir` çalıştırıldıktan sonra eski adres yeni adrese yönlendirir.

Öğrenci adları, şifreleri ve okuma kayıtları bu depoda değil, okulun Firebase projesindeki veritabanında tutulur.
