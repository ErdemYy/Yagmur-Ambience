# Yağmur

<p align="center"><img src="public/assets/branding/app-icon.png" width="112" alt="Yağmur uygulama ikonu" /></p>
<h1 align="center">Yağmur · Ultra Cinematic Desktop Experience</h1>
<p align="center">Windows için çevrimdışı çalışan, gerçekçi yağmur atmosferleri, canlı ışık katmanları ve mekâna özel seslerle tasarlanmış masaüstü deneyimi.</p>
<p align="center"><img src="https://img.shields.io/badge/platform-Windows%2010%2B-0b1220?style=flat-square" /><img src="https://img.shields.io/badge/version-1.1.3-4d8bb8?style=flat-square" /><img src="https://img.shields.io/badge/runtime-Tauri%202-ffc857?style=flat-square" /></p>

## Deneyim

Yağmur, çalışma sırasında arkada sakin biçimde yaşayan altı sinematik ortam sunar. Tren, dalga, rüzgâr, kar, sis ve şömine hareketleri sahne açıldığında kendiliğinden devam eder; ekranda aksiyon butonları bulunmaz.

| Gece Şehri | Orman Kulübesi |
|:---:|:---:|
| ![Gece Şehri](docs/screenshots/01-gece-sehri.jpg) | ![Orman Kulübesi](docs/screenshots/03-orman-kulubesi.jpg) |
| Fırtınalı Sahil | Sisli Dağ Evi |
|:---:|:---:|
| ![Fırtınalı Sahil](docs/screenshots/04-firtinali-sahil.jpg) | ![Sisli Dağ Evi](docs/screenshots/05-sisli-dag-evi.jpg) |
| Son Tren | Şömine |
|:---:|:---:|
| ![Son Tren](docs/screenshots/06-son-tren.png) | ![Şömine](docs/screenshots/07-somine.jpg) |

## Öne çıkanlar

- **Altı doğal ortam:** Gece Şehri, Orman Kulübesi, Fırtınalı Sahil, Sisli Dağ Evi, Son Tren ve ayrı Şömine ekranı.
- **Canlı sinematik katmanlar:** Yağmur damlaları, refraktif cam, yıldırım, sis, deniz köpüğü, hareketli tren ve sıcak ateş korları.
- **Mekâna özel ses:** Yağmur, cam, rüzgâr, orman, deniz, ray, gök gürültüsü ve şömine için ayrı miks katmanları.
- **Çevrimdışı çalışma:** İlk kurulumdan sonra sahneler ve sesler yerel varlıklardan çalışır.
- **Masaüstü odaklı kontrol:** Sistem tepsisi, tam ekran, kısayol, gizli arayüz ve düşük dikkat dağıtma modu.
- **Profesyonel görsel kimlik:** Yağmur damlalı pencere ikonu, koyu mavi arayüz ve dengeli amber ışık paleti.

## Çalıştırma

Kaynak kodunu klonlayıp geliştirme komutlarını çalıştırabilir veya Windows x64 çıktısını yerel `Release/` klasöründen kullanabilirsiniz: **Portable** `Yağmur.exe` ve **Kurulum sihirbazı** `Yağmur-Kurulum.exe`. Microsoft Edge WebView2 Runtime gerekir. Kurulumdan sonra uygulama internet bağlantısı olmadan çalışır.

## Kısayollar

| Kısayol | İşlev |
|---|---|
| `M` | Sesi aç/kapat |
| `F11` | Tam ekran |
| `H` | Kontrolleri gizle/göster |
| `Esc` | Paneli veya odak görünümünü kapat |

## Geliştirme

Gereksinimler: Windows x64, Node.js, Rust MSVC araç zinciri, C++ Build Tools ve WebView2.

```powershell
npm ci
npm run tauri -- dev
npm run build
npm run tauri -- build
```

## Proje yapısı

```text
src/                  React arayüzü, sahne mantığı ve Web Audio miksajı
public/assets/        Ortam görselleri, sesler, hareket varlıkları ve ikon
src-tauri/             Tauri 2 Windows kabuğu ve sistem tepsisi
docs/screenshots/      README ve sürüm dokümantasyonu için görseller
Release/               Yerel Windows build çıktıları (Git’e dahil edilmez)
```

## Lisans ve krediler

Varlık kaynakları ve kullanım notları için [ASSET_LICENSES.md](ASSET_LICENSES.md) dosyasına bakın. Teknik kararlar [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), doğrulama notları [docs/FINAL_REPORT.md](docs/FINAL_REPORT.md) içinde yer alır.

---

<p align="center">Sessiz bir pencere, uzun bir gece. · <strong>Yağmur</strong></p>

