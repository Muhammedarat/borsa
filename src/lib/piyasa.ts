export type Row = {
  id: string;
  name: string;
  buy: string;
  sell: string;
  change: number | null;
  /** Kaynak sitedeki gibi: oturum başı fiyata göre yüzde değişim (makas dahil satıştan) */
  pct: number;
};

export type Prices = {
  gold: Row[];
  updatedAt: string;
  /** true: veri alınamadı, son başarılı veri gösteriliyor */
  stale: boolean;
};

/* ====== Buradan değiştirebilirsiniz ====== */
const MAKAS_TL = 50; // Gram başına makas: alıştan düşülür, satışa eklenir (sadece altınlar)
/* ========================================= */

const WS_URL = "wss://sslsocket.aifanet.com/5.250.255.173/14002";

let goldCache: { rows: Row[]; at: number } | null = null;
let wsConnected = false;

function fmt(n: number): string {
  return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

type WsItem = { Code: string; Category: string; Bid: number; Ask: number };

/** Ürünlerin gram karşılıkları (makas hesabı için) */
const GRAMS: Record<string, number> = {
  GAUTRY: 1,
  CEYREK: 1.6,
  YARIM: 3.2,
  TUM: 7.2,
  ATA: 7.2,
  "2.5'LUKTL": 18,
  "35LIKLIRATL": 35,
  "ATA5'LITL": 36,
  "1GR22K": 1,
  "1GR24K": 1,
  "2.5GR24K": 2.5,
  "5GR24K": 5,
  "10GR24K": 10,
  "20GR24K": 20,
  "50GR24K": 50,
  "100GR24K": 100,
};

/** Gram altın (GAUTRY) oturum başı fiyatı: yüzde tüm ürünlerde altına göre hesaplanır */
let anchorGold: number | null = null;
let goldPct = 0;

/** Şahap Kuyumcu fiyat ekranındaki tablo: ham kodlar, makas yalnızca altınlara uygulanır */
function mapGold(items: WsItem[]): Row[] {
  const gautry = items.find((x) => x.Code === "GAUTRY" && Number.isFinite(x.Ask));
  if (gautry) {
    if (anchorGold === null) anchorGold = gautry.Ask;
    goldPct = +((1 - anchorGold / gautry.Ask) * 100).toFixed(2);
  }
  return items
    .filter((x) => x.Code && Number.isFinite(x.Bid) && Number.isFinite(x.Ask))
    .map((x) => {
      const grams = GRAMS[x.Code] ?? 0; // GUMUS listede yok -> makas uygulanmaz
      const makas = MAKAS_TL * grams;
      return {
        id: x.Code,
        name: x.Code,
        buy: fmt(x.Bid - makas),
        sell: fmt(x.Ask + makas),
        change: null,
        pct: goldPct,
      };
    });
}

/** WebSocket bağlantısını açık tutar; her mesajda önbelleği günceller (anlık veri) */
function ensureSocket() {
  if (wsConnected) return;
  wsConnected = true;
  const ws = new WebSocket(WS_URL);
  ws.onmessage = (e) => {
    try {
      const rows = mapGold(JSON.parse(String(e.data)));
      if (rows.length) goldCache = { rows, at: Date.now() };
    } catch {
      /* bozuk mesajı atla */
    }
  };
  ws.onclose = () => {
    wsConnected = false;
    setTimeout(ensureSocket, 5_000);
  };
  ws.onerror = () => ws.close();
}

/** İlk bağlantıda tek seferlik okuma (yedek) */
function fetchGoldOnce(): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WS_URL);
    const timer = setTimeout(() => {
      ws.close();
      reject(new Error("WebSocket zaman aşımı"));
    }, 8_000);
    ws.onmessage = (e) => {
      clearTimeout(timer);
      try {
        const rows = mapGold(JSON.parse(String(e.data)));
        ws.close();
        if (rows.length) resolve(rows);
        else reject(new Error("Altın verisi boş geldi"));
      } catch (error) {
        reject(error);
      }
    };
    ws.onerror = () => {
      clearTimeout(timer);
      reject(new Error("WebSocket bağlantı hatası"));
    };
  });
}

export async function getPrices(): Promise<Prices | null> {
  ensureSocket();

  if (!goldCache) {
    try {
      goldCache = { rows: await fetchGoldOnce(), at: Date.now() };
    } catch (error) {
      console.error(error);
    }
  }

  if (!goldCache) return null;

  return {
    gold: goldCache.rows,
    updatedAt: new Date(goldCache.at).toISOString(),
    stale: Date.now() - goldCache.at > 30_000,
  };
}
