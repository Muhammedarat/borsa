# Sarraf Kuyumculuk — Altın Fiyat Panosu

Bloomberg HT'den otomatik çekilen altın ve döviz fiyatlarını gösteren, TV'de tam ekran
çalışmaya uygun pano uygulaması. Veriler 60 saniyede bir yenilenir, elle giriş gerekmez.

## Bilgisayarınızda çalıştırma

Gerekenler: [Node.js](https://nodejs.org) (LTS sürümü)

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın. TV'de tam ekran için **F11** tuşuna basın.

## İnternette yayınlama — Vercel (ücretsiz, en kolayı)

1. Projeyi [GitHub](https://github.com)'a yükleyin (yeni repo açıp dosyaları ekleyin).
2. [vercel.com](https://vercel.com) adresinde ücretsiz hesap açın.
3. **Add New → Project** deyip GitHub'daki reponuzu seçin.
4. Ayarlara dokunmadan **Deploy** butonuna basın. Birkaç dakika içinde
   `proje-adiniz.vercel.app` gibi bir adresiniz olur.
5. Bu adrese TV'den, telefondan, her yerden ulaşılır. Kod güncellenince site
   otomatik yenilenir.

## Kendi sunucunuzda (VPS) yayınlama — Docker

Sunucuda Docker kurulu olmalı. Proje klasöründe:

```bash
docker build -t kuyumcu-pano .
docker run -d --restart unless-stopped -p 3000:3000 --name kuyumcu-pano kuyumcu-pano
```

Site `http://sunucu-adresiniz:3000` adresinden açılır. Alan adı ve HTTPS için
sunucuya [Nginx](https://nginx.org) + [Certbot](https://certbot.eff.org) kurulması gerekir.

## Kendi sunucunuzda (VPS) yayınlama — PM2 (Docker'sız)

```bash
npm install -g pm2
npm install
npm run build
pm2 start npm --name kuyumcu-pano -- run start
pm2 save
```

## Ayarlar

`src/app/price-board.tsx` dosyasının en üstünde:

- `SHOP_NAME` — üstteki dükkan adı
- `KART_ORAN` — kredi kartı farkı (0.05 = %5)
- `YENILEME_SN` — verilerin kaç saniyede bir yenileneceği

## Not

Fiyatlar Bloomberg HT'nin sayfalarından okunur; resmi bir veri akışı değildir.
Sayfa yapısı değişirse çekme işlemi güncellenmelidir.
