# DriveHabitSim — 3D Sürüş Alışkanlığı ve Kokpit Simülatörü

**DriveHabitSim**, tarayıcı üzerinde çalışan, **.NET 9 Blazor Web App (InteractiveServer)** ve yerel **Three.js** modülleri ile geliştirilmiş 3D sürüş alışkanlığı simülatörüdür. Kurgusal kompakt hatchback (**Nova V**) kokpiti içinden gerçekçi çok turlu direksiyon hareketleri, 3 gerçek zamanlı ayna yansıması, şehir içi bulvar, 6 şeritli O-4 otoyolu, interaktif GPS haritası ve akaryakıt istasyonu deneyimi sunar.

---

## Oynanış Önizlemesi

![DriveHabitSim — Nova V 3D Sürüş Simülatörü Oynanış](docs/gameplay.gif)

---

## Özellikler

- **Gerçekçi Nova V Kokpiti & Çok Turlu Direksiyon (`-450°` / `+450°`)**:
  - Hıza duyarlı direksiyon dönüş oranı, hareket hâlindeyken doğal **kaster toplama (self-centering)**, dönüş sonrası otomatik sinyal kapatma, 9-3 pozisyonunda direksiyonla birlikte hareket eden 3D sürücü elleri ve kolları.
  - Gömülü 7 inç dijital gösterge paneli (hız, devir yayı, vites, aktif hız limiti, yakıt barı, direksiyon açı göstergesi) ve 9.3 inç dikey **DriveLink Nav** gündüz GPS ekranı.
- **Gerçek Zamanlı 3 Ayna & Kör Nokta Uyarısı**:
  - Sol yan ayna, iç dikiz aynası ve sağ yan ayna ayrı `WebGLRenderTarget` kameralarıyla yatay optik yansıma üretir.
  - Yan aynalarda kör nokta algılandığında yanan kehribar kör nokta LED'i ve arayüzden ayna/koltuk yüksekliği kalibrasyonu içerir.
- **Bağlantılı Şehir İçi & 6 Şeritli O-4 Otoyolu (`120 km/s`)**:
  - 4 şeritli trafik ışıklı şehir içi bulvar, geri park pratik alanı, doğu/batı bağlantı rampaları ve orta refüj bariyerli 6 şeritli O-4 otoyolu.
  - Türkiye/Avrupa sağdan akan trafik düzeni ve araçlar arası katı çarpışma fiziği.
- **İnteraktif Bölge Haritası & Akaryakıt İstasyonu (`OtoPetrol`)**:
  - `Harita [N]` (veya `Tab`) ile şehir, otoyol, park alanı ve **OtoPetrol** arasında canlı GPS rota seçimi.
  - Gerçekçi yakıt tüketimi (`39.0 L` depo) ve istasyon pompasına yanaşıp el freni (`Space`) çekerek `F` tuşuyla güvenli yakıt dolumu.
- **Sürüş Alışkanlığı Koçu & Raporlama**:
  - Ayna-Sinyal-Manevra (MSM) sırası, kör nokta ihlali, şerit takibi, 2 saniye takip mesafesi, hız limiti uyumu, yumuşak direksiyon/fren ve kırmızı ışık ihlallerini canlı puanlar; oturum sonunda kategori bazlı rapor üretir.
- **Prosedürel Web Audio Ses Motoru**:
  - Harici ses dosyası gerektirmeyen motor devri sesi, sinyal röle tıkırtısı, geri park sensörü, darbe ve korna sesleri.

---

## Kontroller

| İşlev | Tuş / Etkileşim |
|---|---|
| Gaz / Fren | `W` / `S` (veya Ok Tuşları) |
| Direksiyon (`-450°` / `+450°`) | `A` / `D` (veya `M` ile Fare Direksiyonu) |
| Sol / Sağ / Dörtlü Sinyal | `Q` / `E` / `H` |
| Sol / İç / Sağ Ayna Bakışı | `1` / `2` / `3` |
| Manuel Vites Yükselt / Düşür | `Shift` / `Ctrl` |
| Otomatik Geri (`R`) / İleri (`D`) | `X` |
| El Freni | `Space` |
| Far / Korna | `L` / `K` |
| Harita / Pompada Yakıt Doldur | `N` (veya `Tab`) / `F` |
| Kabin İçi Bakış / Sıfırla | Fare Sürükle / `R` |

---

## Mimari

Proje Clean Architecture katmanlarına göre yapılandırılmıştır:

- `src/DriveHabitSim.Domain`: Saf domain modelleri, `Result<T>`, sürüş alışkanlığı değerlendirme motoru (`DrivingHabitEvaluator`).
- `src/DriveHabitSim.Application`: Sabitler, yerelleştirme anahtarları (`LocalizationKeys`), DTO'lar ve kullanım senaryosu işleyicileri.
- `src/DriveHabitSim.Infrastructure`: Thread-safe bellek içi oturum geçmişi deposu ve `TR` / `EN` yerelleştirme sözlüğü.
- `src/DriveHabitSim.Web`: Blazor InteractiveServer arayüzü, interaktif SVG harita ve yerel Three.js ES6 simülasyon motoru (`wwwroot/js/sim/`).
- `tests/DriveHabitSim.Tests`: Sürüş koçu kuralları, oturum geçmişi ve yerelleştirme kapsama testleri (15 xUnit testi).

---

## Kurulum ve Çalıştırma

```bash
dotnet build DriveHabitSim.sln /warnaserror
dotnet test DriveHabitSim.sln
dotnet run --project src/DriveHabitSim.Web
```

---

## Geliştirme Ortamı, Kullanılan Modeller ve Token İstatistikleri

Bu proje **Google Antigravity** ajan geliştirme ortamında (Windows, .NET 9 SDK, Three.js ES Modülleri) sıfırdan mimari tasarım, 3D sahne/fizik kodlaması, 7 ayrı canlı tarayıcı doğrulama oturumu, otoyol/harita/akaryakıt istasyonu eklemesi ve marka dönüşümü dâhil **~72 dakikalık** tek bir geliştirme oturumunda oluşturulmuştur.

Aşağıdaki değerler `README.md` güncellemesi öncesindeki oturum kayıtlarından doğrudan ölçülmüştür:

| Rol / Aşama | Kullanılan Model | Çağrı Sayısı | Yeni Girdi Token | Önbellek Okuma (Cache) | Çıktı Token | Toplam İşlenen Token |
|---|---|---:|---:|---:|---:|---:|
| Planlama & Mimari Kararlar | `Gemini 4 Neon (High)` | 28 | 476.457 | 6.542.430 | 52.058 | 7.070.945 |
| Kodlama, Hata Ayıklama & Doğrulama | `Gemini 4 Hydrogen (High)` | 118 | 1.202.716 | 28.743.597 | 222.005 | 30.168.318 |
| Tarayıcı Test & Görsel Denetim (7 Alt Ajan) | `Gemini 4 Hydrogen` | 106 | 480.283 | 3.261.771 | 102.527 | 3.844.581 |
| **Genel Toplam** | **Çoklu Model (Neon + Hydrogen)** | **252** | **2.159.456** | **38.547.798** | **376.590** | **41.083.844** |

- **Önbellek hariç aktif token tüketimi (Yeni Girdi + Çıktı)**: `2.536.046` token
- **Not**: Bu `README.md` dosyasının yazıldığı son adımın küçük token miktarı bu ölçümün ardından eklenmiştir.

---

## Feragatname (Disclaimer)

Bu proje ticari olmayan, açık kaynaklı bir eğitim ve sürüş alışkanlığı simülasyonudur. **Nova V**, **DriveLink Nav** ve **OtoPetrol** bu simülatör için oluşturulmuş tamamen kurgusal adlar ve tasarımlardır; herhangi bir otomobil üreticisi veya akaryakıt markasıyla bağlantısı, ortaklığı ya da onayı yoktur.
