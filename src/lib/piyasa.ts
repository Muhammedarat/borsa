export type Row = {
  id: string;
  name: string;
  buy: string;
  sell: string;
  change: number | null;
};

export type Prices = {
  currency: Row[];
  gold: Row[];
  updatedAt: string;
  /** true: Bloomberg HT'ye ulaşılamadı, son başarılı veri gösteriliyor */
  stale: boolean;
};

const BASE = "https://www.bloomberght.com";
const CACHE_MS = 60_000;

let cache: { data: Prices; at: number } | null = null;

function text(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function toNum(s: string): number | null {
  const n = parseFloat(s.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** "Serbest Piyasada Altın" tablosunu okur (alış / satış / % sütunları) */
function parseGoldTable(html: string): Row[] {
  const table = (html.match(/<table[\s\S]*?<\/table>/g) ?? []).find((t) =>
    t.includes("Serbest Piyasada Altın"),
  );
  if (!table) return [];

  const rows: Row[] = [];
  for (const [, id, body] of table.matchAll(
    /<tr class="[^"]*security-([^"]+)"[^>]*>([\s\S]*?)<\/tr>/g,
  )) {
    const name = body.match(/<div class="font-bold">([\s\S]*?)<\/div>/)?.[1];
    const buy = body.match(/<span class="[^"]*\bbid\b[^"]*">([\s\S]*?)<\/span>/)?.[1];
    const sell = body.match(/<span class="[^"]*\bask\b[^"]*">([\s\S]*?)<\/span>/)?.[1];
    if (!name || !buy || !sell) continue;

    const rawChange = body.match(/<span class="[^"]*\bpercentChange\b[^"]*">([\s\S]*?)<\/span>/)?.[1];

    rows.push({
      id,
      name: text(name),
      buy: text(buy),
      sell: text(sell),
      change: rawChange ? toNum(text(rawChange)) : null,
    });
  }
  return rows;
}

/** Döviz sayfasındaki özet tablodan alış / satış okur */
function parseFxSummary(html: string): { buy: string; sell: string } | null {
  const table = (html.match(/<table[\s\S]*?<\/table>/g) ?? [])[0];
  if (!table) return null;
  const buy = table.match(/<span class="[^"]*\bbid\b[^"]*">([\s\S]*?)<\/span>/)?.[1];
  const sell = table.match(/<span class="[^"]*\bask\b[^"]*">([\s\S]*?)<\/span>/)?.[1];
  if (!buy || !sell) return null;
  return { buy: text(buy), sell: text(sell) };
}

async function fetchHtml(path: string) {
  const res = await fetch(`${BASE}/${path}`, {
    cache: "no-store",
    headers: { "User-Agent": "Mozilla/5.0 (compatible; KuyumcuPano/1.0)" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Bloomberg HT ${path}: ${res.status}`);
  return res.text();
}

export async function getPrices(): Promise<Prices | null> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  try {
    const [goldHtml, usdHtml, eurHtml] = await Promise.all([
      fetchHtml("altin/gram-altin"),
      fetchHtml("doviz/dolar"),
      fetchHtml("doviz/euro"),
    ]);

    const gold = parseGoldTable(goldHtml);
    if (!gold.length) throw new Error("Altın tablosu okunamadı");

    const currency: Row[] = [];
    const usd = parseFxSummary(usdHtml);
    if (usd) currency.push({ id: "dolar", name: "DOLAR", ...usd, change: null });
    const eur = parseFxSummary(eurHtml);
    if (eur) currency.push({ id: "euro", name: "EURO", ...eur, change: null });

    const data = { currency, gold, updatedAt: new Date().toISOString(), stale: false };
    cache = { data, at: Date.now() };
    return data;
  } catch (error) {
    console.error(error);
    return cache ? { ...cache.data, stale: true } : null;
  }
}
