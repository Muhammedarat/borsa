"use client";

import { useEffect, useState } from "react";
import type { Prices, Row } from "@/lib/piyasa";

/* ====== Buradan değiştirebilirsiniz ====== */
const SHOP_NAME = "Payas Nur Kuyumculuk"; // Üstteki dükkan adı
const YENILEME_SN = 5; // Ekran kaç saniyede bir yeni fiyat çeker
/* ========================================= */

type Item = { name: string; buy: string; sell: string; pct: number };

function fmtPct(n: number): string {
  return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function pctColor(pct: number): string {
  return pct > 0 ? "text-green-500" : pct < 0 ? "text-red-500" : "text-neutral-500";
}

function buildItems(data: Prices): { left: Item[]; right: Item[] } {
  // Akıştaki sırayla: ilk 9 ürün solda, kalanı sağda
  const toItem = (r: Row): Item => ({ name: r.name, buy: r.buy, sell: r.sell, pct: r.pct });
  return {
    left: data.gold.slice(0, 9).map(toItem),
    right: data.gold.slice(9).map(toItem),
  };
}

function PricePill({ label, value }: { label: string; value: string }) {
  return (
    <div className="w-[clamp(8rem,12vw,15rem)] shrink-0 rounded-lg border border-neutral-700 bg-neutral-900 px-2 py-1 text-center">
      <div className="text-[0.6rem] font-semibold tracking-[0.2em] text-neutral-400">{label}</div>
      <div className="whitespace-nowrap text-[clamp(0.85rem,1.4vw,1.3rem)] font-bold tabular-nums">₺{value}</div>
    </div>
  );
}

function PriceCard({ item }: { item: Item }) {
  return (
    <div className="flex min-h-0 flex-1 items-center gap-2 rounded-xl border border-neutral-800 bg-black px-4 py-1.5">
      <span className="min-w-0 flex-1 truncate text-[clamp(0.9rem,1.5vw,1.4rem)] font-bold">{item.name}</span>
      {item.pct !== 0 && (
        <span
          key={item.pct}
          className={`animate-pct-pop inline-block shrink-0 text-[clamp(0.75rem,1.2vw,1.1rem)] font-bold tabular-nums ${pctColor(item.pct)}`}
        >
          %{fmtPct(item.pct)}
        </span>
      )}
      <PricePill label="ALIŞ" value={item.buy} />
      <PricePill label="SATIŞ" value={item.sell} />
    </div>
  );
}

function Headline({ data }: { data: Prices }) {
  const welcome = `PAYAS NUR KUYUMCULUĞA HOŞ GELDİNİZ. TAVSİYE EDİLEN SATIŞ TUTARLARI`;
  const prices = data.gold.map((r) => (
    <span key={r.id} className="mx-5">
      {r.name}: {r.buy} - {r.sell}
      {r.pct !== 0 && (
        <span key={r.pct} className={`animate-pct-pop ml-2 inline-block ${pctColor(r.pct)}`}>
          %{fmtPct(r.pct)}
        </span>
      )}
    </span>
  ));

  return (
    <footer className="overflow-hidden border-t border-neutral-800 bg-black py-2.5">
      <div className="animate-marquee flex w-max items-center whitespace-nowrap text-[clamp(0.95rem,1.8vw,1.6rem)] font-bold">
        <span className="flex items-center">
          <span className="mx-5">{welcome}</span>
          {prices}
        </span>
        <span className="flex items-center" aria-hidden>
          <span className="mx-5">{welcome}</span>
          {prices}
        </span>
      </div>
    </footer>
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
      <div className="text-[clamp(0.85rem,1.5vw,1.3rem)] font-bold">{date}</div>
      <div className="text-[clamp(0.85rem,1.5vw,1.3rem)] font-bold tabular-nums">{time}</div>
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

  const { left, right } = data ? buildItems(data) : { left: [], right: [] };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-black font-sans text-white">
      {/* Üst bar */}
      <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-neutral-800 bg-neutral-900 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
            <rect x="2" y="2" width="36" height="36" rx="8" fill="none" stroke="white" strokeWidth="3" />
            <rect x="9" y="20" width="4" height="11" fill="white" />
            <rect x="16" y="14" width="4" height="17" fill="white" />
            <rect x="23" y="9" width="4" height="22" fill="white" />
          </svg>
          <div className="leading-none">
            <div className="text-[clamp(0.9rem,1.6vw,1.4rem)] font-black tracking-wide">KUYUMCU</div>
            <div className="text-[clamp(0.6rem,1vw,0.85rem)] font-semibold tracking-[0.45em] text-neutral-300">
              PANO
            </div>
          </div>
        </div>
        <h1 className="text-center text-[clamp(1.6rem,3.5vw,3rem)] font-black leading-tight tracking-wide">
          {SHOP_NAME}
        </h1>
        <Clock />
      </header>

      {(failed || data?.stale) && (
        <p role="status" className="bg-neutral-800 px-4 py-1 text-center text-sm text-neutral-300">
          Güncel veri alınamadı, son alınan fiyatlar gösteriliyor.
        </p>
      )}

      {/* Ürün kartları */}
      <main className="grid min-h-0 flex-1 gap-2 p-3 md:grid-cols-2">
        {data ? (
          <>
            <div className="flex min-h-0 flex-col gap-2">
              {left.map((it) => (
                <PriceCard key={it.name} item={it} />
              ))}
            </div>
            <div className="flex min-h-0 flex-col gap-2">
              {right.map((it) => (
                <PriceCard key={it.name} item={it} />
              ))}
            </div>
          </>
        ) : (
          <p className="col-span-full py-16 text-center text-neutral-400">
            Veriler alınıyor, bir dakika içinde tekrar denenecek...
          </p>
        )}
      </main>

      {data && <Headline data={data} />}
    </div>
  );
}
