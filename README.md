# Süre sayacı

Aç: https://15875of-a11y.github.io/sure-sayaci/

iPad için ders ve çalışma kronometresi. Her durdurup başlatma yeni bir parça açar, parçalara not kelimeleri yerleştirilir, süreler çizgi veya daire grafiğinde görünür.

## Dosyalar

- `index.html`: uygulamanın tamamı.
- `sayac.mp4`: yüzen pencerede (Resim içinde Resim) oynayan 8 saatlik sayaç videosu. `index.html` ile aynı klasörde durmalı.
- `araclar/video_uret.py`: bu videoyu üretir.
- `araclar/tek_dosya.py`: videoyu sayfanın içine gömüp tek dosyalık sürüm üretir.
- `testler/`: Playwright testleri.

## Çalıştırma

Dosyayı doğrudan açmak yerine bir sunucudan aç:

```
python3 -m http.server 8000
```

Sonra `http://localhost:8000` adresine git. Kayıtlar tarayıcıda saklanır. Claude artifact'ı olarak açıldığında Claude hesabına da yazılması için kod vardır.

## Test

```
node testler/akis.js
node testler/oynatma.js
```

## Yüzen pencere

iPadOS diğer uygulamaların üstünde yalnızca video penceresine izin verir. Bu yüzden pencerede hazır bir sayaç videosu oynar, pencerenin oynat ve duraklat düğmeleri sayacı başlatıp durdurur. Notlar sayfada yazılır.

Bilgisayardaki Chromium'da denendi, gerçek iPad'de henüz denenmedi.
