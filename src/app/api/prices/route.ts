import { getPrices } from "@/lib/piyasa";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPrices();
  return data
    ? Response.json(data)
    : Response.json({ error: "Veri alınamadı" }, { status: 502 });
}
