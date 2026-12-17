# Mimari

## Masaüstü ve ayarlar

Rust/Tauri 2 kabuğu özel pencere kontrollerini, yerel sistem tepsisini ve süreç kapanışını yönetir. Pencere durumu ve isteğe bağlı başlangıç için Tauri eklentileri kullanılır. WebView2’nin yerel protokolü derlenmiş ön ucu ve medya dosyalarını EXE içinden sunar. İzinler pencere işlevleri, yerel olaylar ve başlangıç tercihleriyle sınırlıdır.

React, ayarları WebView yerel deposunda sürümlü bir anahtarla saklar. Yükleme sırasında sayı aralıkları ve türler doğrulanır. Diğer katmanlar güncel ayarları referans üzerinden okur, kareler React üzerinden yeniden çizilmez.

## Görüntü

Three.js tam ekran bir geometri üzerine GLSL çalıştırır. WebP çevre plate’i örtüşen kamera hareketi, sahneye özgü UV deformasyonları, animasyonlu alçak sis, yağış ve aydınlatma ile işlenir. Sahne geçişi iki doku arasında sürer ve karışım bitince önceki GPU kaynağı bırakılır. Cam ve sahne odakları kontrollü olarak izlenir.

Rain Simulation Engine büyük damlalar için konum, hız, birleşme ve yavaş silinen izleri CanvasTexture yüksekliğine yazar. Shader yüzey gradyanını kullanarak arka plan UV’sini kırar, ince damlaları ve farklı derinliklerde dış yağmuru GPU üzerinde üretir. Cam çizimi tekrar kapanan bağımsız bir maske kullanır.

Weather Engine sahne aydınlığı, renk sıcaklığı, bulut, sis, rüzgâr ve şimşek enerjisini yumuşak biçimde ilerletir. Sürüm, fotoğraf tabanlı bir 2.5B kompozisyon kullanır. Derinlik yaklaşımı parallax ve maskeleme temellidir. Kalite doku çözünürlüğü, DPR, damla sayısı ve shader işini değiştirir. Pencere görünmezken çizimler atlanır. WebGL erişimi kaybolursa sabit görsel görüntülenir ve bağlam geri geldiğinde çizim sürer.

SceneMotion, etkin sahnenin zaman çizelgesini yönetir. Rüzgâr, dalga ve sis geçişleri doğal aralıklarla kendiliğinden gerçekleşir. Son Tren’de ray sesi ve manzaranın kayması aynı hız eğrisini kullanır. İstasyon sırasında dış görsel durur ve cam animasyonu sürer. GPU sahne katmanı karı farklı derinliklerde çizer. Şömine kendi ortamında video dokusuyla ocak açıklığına eşlenir. Shader ateşin rengini tonlar ve çevresindeki taşa yansıyan ışığı hesaplar. Video, pencere gizlendiğinde duraklatılır.

## Ses

Web Audio API, yerel sesleri decode eder, kesintisiz döngü birleşimleri hazırlar ve sahne kazançlarını yumuşak geçişlerle günceller. Cam, çatı, dış yağmur, rüzgâr, sert rüzgâr, orman, trafik ve deniz ayrı gain düğümlerinden geçer. Şimşek motoru gök gürültüsünü mesafeye bağlı gecikmeyle planlar. Uyku zamanlayıcısı son 30 saniyede sesi kademeli azaltır.


