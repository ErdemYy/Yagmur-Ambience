# Yağmur 1.1.3 teslim raporu

| Windows x64 dosyası | Konumu |
|---|---|
| Taşınabilir EXE | `C:\Users\Erdem\Documents\Yağmur\Release\Yağmur.exe` |
| NSIS kurulum paketi | `C:\Users\Erdem\Documents\Yağmur\Release\Yağmur-Kurulum.exe` |
| Masaüstü kısayolu | `C:\Users\Erdem\Desktop\Yağmur.lnk` |

## Ortamlar

- **Gece Şehri.** Islak cadde yansımaları ve seyrek değişen bina ışıkları.
- **Orman Kulübesi.** Dalları ve yağmurun yönünü etkileyen kısa esintiler, saçaktan dökülen su ve yerel ses.
- **Fırtınalı Sahil.** Kayalık üzerindeki fenerin dönen ışığı, sis içindeki ışık huzmesi ve kıyıya vuran köpüklü dalgalar.
- **Sisli Dağ Evi.** Derinliğe göre farklı hızlarda kar, vadide hareket eden sis ve açıldığında beliren küçük yerleşim.
- **Son Tren.** Kayan manzara, tünel ışığı ve istasyon. Tren yavaşlayıp dururken ray sesi azalır. Camdaki yağmur sürer.
- **Şömine.** Ayrı bir taş dağ evi iç mekânı. Gerçek ateş kaydı şömine açıklığına eşlendi. Alevlerin parlak uçları, sıcak közler ve ara sıra yükselen kıvılcımlar ocak içinde kalır. Ateşin ışığı ocağa en yakın taşlara yansır. Çıtırtı katmanının seviyesi ayrı ayarlanabilir ve ani ses sıçramaları otomatik yumuşatılır. İlk açılışta kapalı gelen ana sesi **M** ile açabilirsiniz.

Animasyonlar ortamların kendi zaman çizelgelerinde ilerler. Uygulama simgesi, kullanıcının sağladığı yağmurlu pencere görselinden uyarlanıp Windows için çok boyutlu ICO olarak işlendi. Sahne görselleri, video, ses ve yazı tipleri yerel paketlenir.

## Simge tasarımı

Düzenleme için yerleşik ImageGen kullanıldı.

> undefined

## Doğrulama ve kapsam

Sahneler fotogerçekçi görüntü varlıkları, gerçek zamanlı GPU efektleri ve fotoğraf tabanlı 2.5B kompozisyon kullanır. Tren hareketi ve istasyon duruşu, rüzgâr, dalga ve sis zamanlamaları simülasyon testinde kontrol edildi. Üretim arayüzü testi altı ortamı, yalnızca Şömine sahnesinde video oynatılmasını, trenin istasyon varlığını, ses, dil, hava ve kalıcı ayarları doğruladı. Kurulum paketi üretildi. Temiz kurulum doğrulaması bu çalışmanın dışında kaldı.

[Kaynaklar ve lisanslar](../ASSET_LICENSES.md) · [Mimari](ARCHITECTURE.md)


## Görsel doğrulama

- [Şömine](screenshots/07-somine.jpg) — dağıtım EXE’sinin Windows penceresinden alındı. Gerçek alev hareketi ve sade görünüm doğrulandı.
- [Son Tren](screenshots/06-son-tren.png) — tarayıcıdaki üretim derlemesinden istasyon görünümü.

Şömine videosunun döngü sonundan başa dönerek oynatmayı sürdürdüğü ayrıca kontrol edildi.

Şömine çıtırtısı Web Audio çıkışında ölçüldü. Ses açıldığında sinyal gözlendi ve sessize alındığında ölçüm sıfıra indi. Bu testin kapsamı dijital ses çıkışıyla sınırlıydı.
