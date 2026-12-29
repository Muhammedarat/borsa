"use client";

import { useEffect, useState } from "react";
import type { Prices, Row } from "@/lib/piyasa";

/* ====== Buradan değiştirebilirsiniz ====== */
const SHOP_NAME = "PAYAS NUR KUYUMCULUK"; // Üstteki dükkan adı
const KART_ORAN = 0.05; // K.KARTI = SATIŞ x (1 + bu oran) -> 0.05 = %5
const YENILEME_SN = 60; // Veriler kaç saniyede bir yenilensin
/* ========================================= */

function num(s: string): number {
  return parseFloat(s.replace(/\./g, "").replace(",", "."));
}

function fmt(n: number, dec = 0): string {
  return n.toLocaleString("tr-TR", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
}

type Item = { name: string; buy: string; sell: string; card: string };

function item(rows: Row[], id: string, name: string): Item | null {
  const row = rows.find((r) => r.id === id);
  if (!row) return null;
  return { name, buy: row.buy, sell: row.sell, card: fmt(num(row.sell) * (1 + KART_ORAN)) };
}

function buildItems(rows: Row[]): { left: Item[]; right: Item[] } {
  const left = [
    item(rows, "gram-altin", "GRAM 24"),
    item(rows, "22-ay-bilezik-gr", "22 AYAR BİLEZİK"),
    item(rows, "14-ay-bilezik-gr", "14 AYAR BİLEZİK"),
    item(rows, "has-altin", "HAS ALTIN"),
    item(rows, "altin-ons", "ALTIN ONS ($)"),
    item(rows, "altin-ons-tl", "ALTIN ONS TL"),
    item(rows, "kulce-dolar", "KÜLÇE DOLAR"),
    item(rows, "kulce-euro", "KÜLÇE EURO"),
  ].filter((x): x is Item => x !== null);

  const right = [
    item(rows, "ceyrek-altin", "YENİ ÇEYREK"),
    item(rows, "yarim-altin", "YENİ YARIM"),
    item(rows, "tam-altin", "YENİ TAM"),
    item(rows, "besli-altin", "BEŞLİ"),
    item(rows, "ikibucuk-altin", "İKİBUÇUK"),
    item(rows, "ata-altin", "ATA LİRA"),
    item(rows, "cumhuriyet-altini", "CUMHURİYET"),
    item(rows, "gremse-altin", "GREMSE"),
    item(rows, "ziynet-altini", "ZİYNET"),
  ].filter((x): x is Item => x !== null);

  return { left, right };
}

function PriceTable({ items }: { items: Item[] }) {
  return (
    <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-lg text-[clamp(0.85rem,1.6vw,1.5rem)]">
      <thead>
        <tr className="bg-neutral-700 text-white">
          <th className="px-3 py-2.5 text-left font-bold">ÜRÜN</th>
          <th className="px-3 py-2.5 text-center font-bold">ALIŞ</th>
          <th className="px-3 py-2.5 text-center font-bold">SATIŞ</th>
          <th className="px-3 py-2.5 text-center font-bold">K.KARTI</th>
        </tr>
      </thead>
      <tbody>
        {items.map((it, i) => (
          <tr key={it.name} className={i % 2 === 0 ? "bg-neutral-900" : "bg-neutral-800"}>
            <td className="border-t border-neutral-700 px-3 py-2.5 font-bold">{it.name}</td>
            <td className="border-t border-neutral-700 px-3 py-2.5 text-center tabular-nums">{it.buy}</td>
            <td className="border-t border-neutral-700 px-3 py-2.5 text-center font-bold tabular-nums">{it.sell}</td>
            <td className="border-t border-neutral-700 px-3 py-2.5 text-center tabular-nums">{it.card}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const date = new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  }).format(now);
  const time = new Intl.DateTimeFormat("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
  return (
    <div className="text-right leading-tight">
      <div className="text-[clamp(0.8rem,1.4vw,1.25rem)] font-bold">{date}</div>
      <div className="text-[clamp(0.8rem,1.4vw,1.25rem)] font-bold tabular-nums">{time}</div>
    </div>
  );
}

export default function PriceBoard({ initial }: { initial: Prices | null }) {
  const [data, setData] = useState(initial);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/prices", { cache: "no-store" });
        if (!res.ok) throw new Error();
        setData(await res.json());
        setFailed(false);
      } catch {
        setFailed(true);
      }
    }, YENILEME_SN * 1000);
    return () => clearInterval(timer);
  }, []);

  const usd = data?.currency.find((r) => r.id === "dolar");
  const eur = data?.currency.find((r) => r.id === "euro");
  const { left, right } = data ? buildItems(data.gold) : { left: [], right: [] };

  const ticker = data
    ? [
        usd && `USD: ${fmt(num(usd.buy), 2)} - ${fmt(num(usd.sell), 2)}`,
        eur && `EUR: ${fmt(num(eur.buy), 2)} - ${fmt(num(eur.sell), 2)}`,
        ...data.gold.map((r) => `${r.name}: ${r.buy} - ${r.sell}`),
      ]
        .filter(Boolean)
        .join("  |  ")
    : "";

  const marqueeText = `${SHOP_NAME} HOŞ GELDİNİZ. TAVSİYE EDİLEN SATIŞ TUTARLARI`;

  return (
    <div className="flex min-h-screen flex-col bg-black font-sans text-white">
      {/* Üst bar */}
      <header className="flex items-center justify-between gap-4 border-b border-neutral-800 bg-neutral-900 px-4 py-3">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-8 w-8 fill-white" aria-hidden>
            <rect x="2" y="12" width="4" height="10" />
            <rect x="8" y="7" width="4" height="15" />
            <rect x="14" y="3" width="4" height="19" />
            <rect x="20" y="9" width="4" height="13" />
          </svg>
          <div className="leading-none">
            <div className="text-lg font-black tracking-wide">KUYUMCU</div>
            <div className="text-xs font-bold tracking-[0.4em] text-neutral-300">PANO</div>
          </div>
        </div>
        <h1 className="text-center text-[clamp(1.4rem,3.6vw,3rem)] font-black tracking-wide">
          {SHOP_NAME}
        </h1>
        <Clock />
      </header>

      {/* USD / EUR şeridi */}
      <div className="bg-neutral-800/70 px-4 py-2 text-center text-[clamp(1rem,2vw,1.75rem)] font-bold">
        {usd && (
          <span className="mr-8">
            <span className="text-sky-400">USD:</span> {fmt(num(usd.buy), 2)} / {fmt(num(usd.sell), 2)}
          </span>
        )}
        {eur && (
          <span>
            <span className="text-sky-400">EUR:</span> {fmt(num(eur.buy), 2)} / {fmt(num(eur.sell), 2)}
          </span>
        )}
      </div>

      {(failed || data?.stale) && (
        <p role="status" className="bg-amber-500/20 px-4 py-1 text-center text-sm text-amber-300">
          Güncel veri alınamadı, son alınan fiyatlar gösteriliyor.
        </p>
      )}

      {/* Tablolar */}
      <main className="grid flex-1 items-start gap-4 p-4 md:grid-cols-2">
        {data ? (
          <>
            <PriceTable items={left} />
            <PriceTable items={right} />
          </>
        ) : (
          <p className="col-span-full py-16 text-center text-neutral-400">
            Veriler alınıyor, bir dakika içinde tekrar denenecek...
          </p>
        )}
      </main>

      {/* Kayan yazı */}
      <div className="overflow-hidden border-t border-neutral-800 bg-neutral-900 py-2">
        <div className="animate-marquee flex w-max whitespace-nowrap text-[clamp(1rem,2vw,1.75rem)] font-bold">
          <span className="pr-16">{marqueeText}</span>
          <span className="pr-16">{marqueeText}</span>
        </div>
      </div>

      {/* Kur şeridi */}
      <div className="flex items-center gap-4 border-t border-neutral-800 bg-black px-4 py-2">
        <div className="shrink-0 text-center text-[clamp(0.7rem,1.2vw,1.1rem)] font-bold leading-tight">
          KAPALI ÇARŞI KUR
          <br />
          FİYATLARI
        </div>
        <div className="overflow-hidden whitespace-nowrap text-[clamp(0.7rem,1.2vw,1.1rem)] text-neutral-200">
          {ticker}
        </div>
      </div>
    </div>
  );
}
