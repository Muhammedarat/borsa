# Payas Nur Kuyumculuk — Altın Fiyat Panosu

Şahap Kuyumcu'nun canlı fiyat akışından (WebSocket) otomatik çekilen altın fiyatlarını
gösteren, TV'de tam ekran çalışmaya uygun pano uygulaması. Fiyatlar anlıktır; elle giriş gerekmez.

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

- `src/app/price-board.tsx` — `SHOP_NAME` (dükkan adı), `YENILEME_SN` (ekranın kaç
  saniyede bir yeni fiyat çekeceği)
- `src/lib/piyasa.ts` — `MAKAS_TL` (gram başına makas: alıştan düşülür, satışa eklenir;
  yalnızca altın ürünlerine uygulanır)

## Not

Fiyatlar, Şahap Kuyumcu'nun fiyat ekranının kullandığı canlı veri akışından okunur;
resmi bir açık API değildir. Akış adresi veya yapısı değişirse güncellenmelidir.
