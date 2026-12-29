"use client";

import { useEffect, useState } from "react";
import type { Prices, Row } from "@/lib/piyasa";

/* ====== Buradan değiştirebilirsiniz ====== */
const SHOP_NAME = "Payas Nur Kuyumculuk"; // Üstteki dükkan adı
const YENILEME_SN = 5; // Ekran kaç saniyede bir yeni fiyat çeker
/* ========================================= */

type Item = { name: string; buy: string; sell: string; dir: "up" | "down" | "flat" };

function buildItems(data: Prices): { left: Item[]; right: Item[] } {
  // Akıştaki sırayla: ilk 9 ürün solda, kalanı sağda
  const toItem = (r: Row): Item => ({ name: r.name, buy: r.buy, sell: r.sell, dir: r.dir });
  return {
    left: data.gold.slice(0, 9).map(toItem),
    right: data.gold.slice(9).map(toItem),
  };
}

function PricePill({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[7rem] rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-center sm:min-w-[9rem]">
      <div className="text-[0.6rem] font-semibold tracking-[0.2em] text-neutral-400">{label}</div>
      <div className="text-[clamp(0.9rem,1.5vw,1.4rem)] font-bold tabular-nums">₺{value}</div>
    </div>
  );
}

function PriceCard({ item }: { item: Item }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-black px-4 py-3">
      <span className="flex min-w-0 items-center gap-2">
        <span
          className={
            item.dir === "up"
              ? "text-green-500"
              : item.dir === "down"
                ? "text-red-500"
                : "text-neutral-500"
          }
        >
          {item.dir === "up" ? "▲" : item.dir === "down" ? "▼" : "•"}
        </span>
        <span className="truncate text-[clamp(0.9rem,1.5vw,1.4rem)] font-bold">{item.name}</span>
      </span>
      <div className="flex shrink-0 gap-2">
        <PricePill label="ALIŞ" value={item.buy} />
        <PricePill label="SATIŞ" value={item.sell} />
      </div>
    </div>
  );
}

function Headline({ data }: { data: Prices }) {
  const welcome = `PAYAS NUR KUYUMCULUĞA HOŞ GELDİNİZ. TAVSİYE EDİLEN SATIŞ TUTARLARI`;
  const prices = data.gold.map((r) => (
    <span key={r.id} className="mx-5">
      {r.name}: {r.buy} - {r.sell}{" "}
      <span
        className={
          r.dir === "up"
            ? "text-green-500"
            : r.dir === "down"
              ? "text-red-500"
              : "text-neutral-500"
        }
      >
        {r.dir === "up" ? "▲" : r.dir === "down" ? "▼" : "•"}
      </span>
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
    <div className="flex min-h-screen flex-col bg-black font-sans text-white">
      {/* Dükkan adı */}
      <header className="border-b border-neutral-800 px-5 py-4 text-center">
        <h1 className="text-[clamp(1.6rem,3.5vw,3rem)] font-black leading-tight">{SHOP_NAME}</h1>
      </header>

      {(failed || data?.stale) && (
        <p role="status" className="bg-neutral-800 px-4 py-1 text-center text-sm text-neutral-300">
          Güncel veri alınamadı, son alınan fiyatlar gösteriliyor.
        </p>
      )}

      {/* Ürün kartları */}
      <main className="grid flex-1 items-start gap-3 p-4 md:grid-cols-2">
        {data ? (
          <>
            <div className="flex flex-col gap-3">
              {left.map((it) => (
                <PriceCard key={it.name} item={it} />
              ))}
            </div>
            <div className="flex flex-col gap-3">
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
