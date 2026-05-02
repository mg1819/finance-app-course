const BASE = "https://www.alphavantage.co/query";

export class AlphaVantageError extends Error {}

export async function fetchQuote(ticker: string): Promise<number> {
  const key = process.env.STOCK_API_KEY;
  if (!key) {
    throw new AlphaVantageError(
      "STOCK_API_KEY missing. Set it in .env.local to fetch live prices."
    );
  }
  const url = `${BASE}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(ticker)}&apikey=${key}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new AlphaVantageError(`HTTP ${res.status} fetching ${ticker}`);
  }
  const json = (await res.json()) as Record<string, unknown>;

  if (typeof json["Note"] === "string") {
    throw new AlphaVantageError(`Rate limit: ${json["Note"]}`);
  }
  if (typeof json["Information"] === "string") {
    throw new AlphaVantageError(String(json["Information"]));
  }
  if (typeof json["Error Message"] === "string") {
    throw new AlphaVantageError(`Invalid ticker: ${ticker}`);
  }

  const quote = json["Global Quote"] as Record<string, string> | undefined;
  const priceStr = quote?.["05. price"];
  const price = priceStr ? Number(priceStr) : NaN;
  if (!Number.isFinite(price) || price <= 0) {
    throw new AlphaVantageError(`No price returned for ${ticker}`);
  }
  return price;
}
