# Yağmur varlık lisansları

## Çevre görselleri ve marka

Dört çevre görseli bu proje için yerleşik OpenAI ImageGen aracıyla üretildi ve yerel WebP dosyaları olarak paketlendi. Tam görseller `public/assets/environments`, küçük önizlemeler `public/assets/previews` altında bulunur. Kaynak fotoğraf veya stok görsel girdi olarak kullanılmadı.

- `city.webp` — Yüksek kattan görülen yağmurlu Tokyo esintili şehir, amber ışıklar ve ıslak caddeler.
- `forest.webp` — Sisli iğne yapraklı orman, yakın dallar, kayalık dere ve yosun.
- `coast.webp` — Kayalık Kuzey Atlantik kıyısı, çelik mavisi dalgalar ve fırtına bulutları.
- `mountain.webp` — Sisli Alp vadisi, uzak sırtlar ve şafak ışığı.

Her görsel için geniş dış mekân kompozisyonu, fotogerçekçi doku ve doğal renk düzeni istendi. Pencere, yazı ve yağmur bindirmeleri kompozisyonun dışında tutuldu. [OpenAI Kullanım Koşulları](https://openai.com/policies/terms-of-use/).

`public/assets/branding/mark.svg` bu proje için çizilen önceki simgedir. Güncel `public/assets/branding/app-icon.png`, kullanıcının sağladığı yağmurlu pencere görselinin ImageGen ile düzenlenmiş sürümüdür. Uygulamanın Windows simgesi ve masaüstü kısayolunun ICO dosyası güncel PNG’den türetilir.

## Ses kayıtları

Aşağıdaki saha kayıtları `public/assets/audio` altında bulunur. Dosyalar kaynak baytlarıyla saklanır. Uygulama döngü birleşimini, filtreleme ve ses dengesini oynatma sırasında uygular.

| Dosya | Kayıt ve kaynak | Lisans |
|---|---|---|
| glass.ogg | [Rain against the Window — Cori Samuel](https://commons.wikimedia.org/wiki/File:Rain_against_the_window.ogg) | Hak sahibi tarafından kamu malına bırakıldı |
| rain.ogg | [Heavy rain in Glenshaw, PA — Sage Ross](https://commons.wikimedia.org/wiki/File:Heavy_rain_in_Glenshaw,_PA.ogg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| roof.wav | [Lluvia en techo de lamina — Doggo19292](https://commons.wikimedia.org/wiki/File:Lluvia_en_techo_de_lamina.wav) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| wind.ogg | [Wind — Beeld en Geluid](https://commons.wikimedia.org/wiki/File:Wind_-_SoundCloud_-_Beeld_en_Geluid.ogg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| forest.ogg | [Forest ambience — nille](https://commons.wikimedia.org/wiki/File:20090610_0_ambience.ogg) | Hak sahibi tarafından kamu malına bırakıldı |
| traffic.oga | [Ambient sound street traffic Berlin — SchlurcherBot](https://commons.wikimedia.org/wiki/File:Ambient_sound_street_traffic_Berlin_2026-05-17.oga) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| sea.ogg | [Ocean waves crushing — Luftrum](https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| thunder.ogg | [Thunder — Bidgee](https://commons.wikimedia.org/wiki/File:Thunder.ogg) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| rail.ogg | [Complete Train Ride, 4 minutes — stephan](https://commons.wikimedia.org/wiki/File:Complete_train_ride_4_minutes.ogg) | Hak sahibi tarafından kamu malına bırakıldı |
| fire.ogg | [Campfire sound ambience — Glaneur de sons](https://commons.wikimedia.org/wiki/File:Campfire_sound_ambience.ogg) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

## Tipografi ve ikonlar

- DM Sans ve Playfair Display yerel Fontsource paketlerinden gelir. [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/).
- Arayüz ikonları Lucide projesindendir. [Lucide lisansı](https://lucide.dev/license).


## Ahşap

Pencere pervazındaki wood.webp, [Dark Wood](https://polyhaven.com/a/dark_wood) renk haritasından türetildi. [Poly Haven CC0 lisansı](https://polyhaven.com/license).

## Yağmur 1.1 görselleri

Yerleşik OpenAI ImageGen ile yeni fotoğraf tabanlı ortamlar üretildi.

- `public/assets/environments/train.webp` ve önizlemesi. Hareketli yolcu treninin yan penceresinden, mavi saatte sisli ve ıslak çam ormanı. Açıklık boyunca yatay kaydırmaya uygun kompozisyon.
- `public/assets/motion/station.webp`. Gece küçük bir taş istasyona yandan bakış. Amber pencereler, çatı altındaki peron lambaları ve ıslak zemin.
- `public/assets/environments/hearth.webp` ve önizlemesi. Sade bir dağ evi, doğal kireç taşı şömine ve mavi saat pencere ışığı. Ateş görüntüsü için boş ve koyu ocak açıklığı.
- `public/assets/motion/hearth.webm` ve `hearth.webp`. [Fantastic fireplace — free video library](https://commons.wikimedia.org/wiki/File:Fantastic-fireplace-fire-chimney-hearth-_background_-_texture_-_motion_graphics_-_free_video_library.webm), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Video sessizleştirildi, küçültüldü ve döngü için geçiş eklendi. Poster videodan alındı.
