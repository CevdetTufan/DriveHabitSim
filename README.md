# DriveHabitSim — 3D Sürüş Alışkanlığı ve Kokpit Simülatörü

**DriveHabitSim**, tarayıcı üzerinde çalışan, **.NET 9 Blazor Web App (InteractiveServer)** ve yerel **Three.js** modülleri ile geliştirilmiş 3D sürüş alışkanlığı simülatörüdür. Kurgusal kompakt hatchback (**Nova V**) kokpiti içinden gerçekçi çok turlu direksiyon hareketleri, 3 gerçek zamanlı ayna yansıması, **Blender 3D Python (`bpy`/`bmesh`)** betiği ile modellenmiş parlak boyalı trafik araçları, organik kavisli şehir içi yol ağı, nehir köprüleri, döner kavşak, interaktif GPS haritası ve akaryakıt istasyonu deneyimi sunar.

---

## Oynanış Önizlemesi

![DriveHabitSim — Nova V 3D Sürüş Simülatörü Oynanış](docs/gameplay.gif)

### Oyun Haritası (`Harita [N]`)

![DriveHabitSim — Kavisli Şehir Haritası, Nehir Köprüleri ve Döner Kavşak](docs/map.png)

---

## Özellikler

- **Gerçekçi Nova V Kokpiti & Doğal Çok Turlu Direksiyon (`-450°` / `+450°`)**:
  - Kademeli tuş dokunuş rampası, hıza duyarlı dönüş oranı ve açı limiti, dururken/geri viteste çevrilen açıyı sabit tutma, viraj çıkışlarında doğal **kaster + atalet geri toplaması**, `0°` merkez kilidi, otomatik sinyal kapatma ve 9-3 pozisyonunda direksiyonla birlikte hareket eden 3D sürücü elleri/kolları.
  - Gömülü 7 inç dijital gösterge paneli (hız, devir yayı, vites, aktif hız limiti, yakıt barı, direksiyon açı göstergesi) ve 9.3 inç dikey **DriveLink Nav** gündüz GPS ekranı.
- **Gerçek Zamanlı 3 Ayna & Kör Nokta Uyarısı**:
  - Sol yan ayna, iç dikiz aynası ve sağ yan ayna ayrı `WebGLRenderTarget` kameralarıyla yatay optik yansıma üretir.
  - Yan aynalarda kör nokta algılandığında yanan kehribar kör nokta LED'i ve arayüzden ayna/koltuk yüksekliği kalibrasyonu içerir.
- **Blender 3D Python Script (`car.fbx`) ile Üretilen Dış Trafik Araçları & Işıklandırma**:
  - Şehirdeki diğer trafik araçları, **Gemini 4 Neon** tarafından **Blender 3D** için sıfırdan yazılan `bpy`/`bmesh` Python betiğiyle üretilip `materials/car.fbx` → `wwwroot/models/car.fbx` olarak dışa aktarılmıştır.
  - Yerel `FBXLoader` ile yüklenip yükleme sırasında 6 materyal grubuna birleştirilir (araç başına `156 → 6` mesh, 26× daha az çizim çağrısı); `PMREMGenerator` gündüz gökyüzü ortam yansıması (`scene.environment`), parlak boya ve füme camlarla 60 FPS akıcılıkta çalışır.
- **Organik Kavisli Şehir Ağı, Nehir Köprüleri & Döner Kavşak**:
  - Catmull-Rom eğrileriyle örülmüş kavisli bulvarlar, çapraz mavi nehir üzerinde 2 ana araç köprüsü, güneydoğuda yeşil adalı **Döner Kavşak**, bağlantısız dış yol uzantılarında kırmızı-beyaz **`YOL KAPALI`** bariyerleri ve sağdan akan çoklu trafik döngüleri.
  - Şehir bölgeleri: **Hastane**, **Şehir Parkı** (gölet), **Karakol**, **Süpermarket**, **Okul** (koşu pisti ve okul servisleri), **Postane**, **İtfaiye**, **Park Çalışma Alanı**, **Benzin İstasyonu (`OtoPetrol`)** ve **Evler**.
- **İnteraktif Bölge Haritası & Akaryakıt İstasyonu (`OtoPetrol`)**:
  - `Harita [N]` (veya `Tab`) ile tüm şehir bölgelerine, döner kavşağa, hastane/okul/park alanı ve **OtoPetrol**'e canlı mesafe ve GPS rota seçimi.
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
- `src/DriveHabitSim.Web`: Blazor InteractiveServer arayüzü, interaktif kavisli SVG harita, yerel Three.js ES6 simülasyon motoru (`wwwroot/js/sim/`, `carModelLoader.js`, `FBXLoader.js`) ve `wwwroot/models/car.fbx`.
- `materials/car.fbx`: Blender 3D Python betiğiyle üretilen dış araç FBX kaynağı.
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
- **Not**: İlk kurulum ölçümünün ardından devam eden geliştirme aşamasında dış trafik araçları (`materials/car.fbx`), **Gemini 4 Neon** tarafından **Blender 3D Python (`bpy`/`bmesh`)** betiği ile modellenmiş; ardından `Gemini 4 Neon` + `Gemini 4 Hydrogen` iş birliğiyle IBL gündüz yansıması, 6-mesh çizim optimizasyonu, organik kavisli şehir haritası (2 nehir köprüsü, döner kavşak, kapalı yol bariyerleri) ve kademeli direksiyon fiziği eklenmiştir.

---

## Feragatname (Disclaimer)

Bu proje ticari olmayan, açık kaynaklı bir eğitim ve sürüş alışkanlığı simülasyonudur. **Nova V**, **DriveLink Nav** ve **OtoPetrol** bu simülatör için oluşturulmuş tamamen kurgusal adlar ve tasarımlardır; herhangi bir otomobil üreticisi veya akaryakıt markasıyla bağlantısı, ortaklığı ya da onayı yoktur.
