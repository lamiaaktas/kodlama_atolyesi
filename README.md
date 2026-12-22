# Kodlama Atölyesi

1. sınıflar için blok tabanlı kodlama sitesi. Google Apps Script üzerinde çalışır.

- `Index.html` – sitenin ekranı. Apps Script bu dosyayı buradan okur; buraya gönderilen her güncelleme en geç 5 dakikada siteye yansır.
- `Code.gs` – Apps Script'teki sunucu kodunun kopyası (öğretmen şifresi burada değil, yalnızca Apps Script'te yazılıdır).
- `CanliDers.gs` – Canlı Ders etkinliğinin sunucu kodu. Apps Script projesine "CanliDers" adlı ayrı bir dosya olarak eklenir; kurulum adımları dosyanın başında.
- `LegoSes.gs` – Lego Atölyesi'nin Google seslendirmesi. Apps Script projesine ayrı bir dosya olarak eklenir; kurulum adımları dosyanın başında.
- `DunyaAtolyesi.gs` – Dünya Atölyesi'nin sunucu kodu. Apps Script projesine "DunyaAtolyesi" adlı ayrı bir dosya olarak eklenir; kurulum adımları dosyanın başında.
- `lego-ses/liste.json` – Lego Atölyesi'nde sesli okunan cümlelerin listesi (Index.html'deki `legoSesMetinleri()` ile üretilir).

Etkinlikler: Kodlama, Robot Yarat, Robotumu Yürüt, Lego Atölyesi (1-2. sınıflar için 3B lego tasarımı; sesli, adım adım görev kartları) ve Küçük Kâşif (kulüpteki mat üzerinde giden robot için 5 seviyeli 12 görev; öğrenci önce dijitalde çözer, sonra gerçek robotta dener) Kesim Atölyesi (Cricut için yazı, şekil, isim etiketi ve sticker tasarımı; öğrenci tasarımını öğretmene gönderir; öğretmen panelden açıp SVG ya da Yazdır-Kes için PNG olarak indirir) ve Canlı Ders (öğretmen PowerPoint/PDF yükler, slaytların arasına çoktan seçmeli, doğru/yanlış, kısa cevap, anket ve çizim soruları ekler; öğretmen panelinin Canlı Ders sekmesinden dersi başlatınca öğrenciler tabletlerinde canlı takip eder. Öğrenci yalnızca kendi cevabını görür; sınıfın cevaplarını yalnızca öğretmen görür). Dünya Atölyesi (4. sınıflar için 3B dünya kurma: öğrenci adasını editörde kurar, oyun modunda altın toplama, parkur, soru kapıları ve karakter görevleri oynar, sınıf arkadaşlarının dünyalarını gezer; sınıfın takımadasında her öğrencinin kendi adası vardır, arkadaşları izinle kurar ya da yalnızca gezer; `dunya-atolyesi/index.html` dosyasında durur). Lego Atölyesi ilk açıldığında three.js kütüphanesini internetten yükler. Kesim Atölyesi `kesim-atolyesi/index.html` dosyasında durur; yazı tipleri içine gömülü olduğu için büyüktür ve ilk açıldığında GitHub'dan bir kez çekilir. Yeni etkinlikler öğretmen panelindeki Etkinlikler sekmesinden sınıf sınıf açılır.

Çocukların çalışmaları, sınıf listeleri ve profiller bu depoda değil, öğretmenin Google Drive'ında tutulur.

Karakter çizimleri: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT lisansı).

## Diğer uygulamalar

- [`dijital-kale/`](dijital-kale/) – Dijital Kale Macerası: 4. sınıflar için dijital vatandaşlık dersleri (ayrı Apps Script projesi).
- [`siber-adalar/`](siber-adalar/) – Siber Adalar: 3. sınıflar için dört adalı 3B dijital vatandaşlık platform oyunu (ayrı Apps Script projesi).
- [`klavye-kasifleri/`](klavye-kasifleri/) – Klavye Kâşifleri: 4. sınıflar için Türkçe Q on parmak klavye kursu; anlatımlar, oyunlar, rozetler ve öğrenci hızlarını gösteren öğretmen paneli (ayrı Apps Script projesi).
- [`okuma-gunlugu/`](okuma-gunlugu/) – Okuma Günlüğüm: öğrencilerin günlük kitap okumalarını, sayfa sayılarını ve ne anladıklarını takip eden uygulama; kitap kurdu, öğretmen mesajları ve öğretmen paneli (ayrı Apps Script projesi).
- [`docs/spike-kamera-kumanda/`](docs/spike-kamera-kumanda/) – Kamera Kumanda: LEGO SPIKE Prime robotunu bilgisayar ya da telefon kamerasıyla, el hareketleriyle sürme sayfası; tamam (👌) işaretiyle iki ek motoru açıp kapatır. Adres: https://lamiaaktas.github.io/kodlama_atolyesi/spike-kamera-kumanda/ (Android'de Chrome, iPhone'da Bluefy ile açılır).
