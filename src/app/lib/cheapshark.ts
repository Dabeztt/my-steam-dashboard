// CheapShark API — Free, no API key needed
const BASE = "https://www.cheapshark.com/api/1.0";

export interface CheapSharkDeal {
  dealID: string;
  title: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  metacriticScore: string;
  steamRatingText: string;
  steamRatingPercent: string;
  steamAppID: string | null;
  dealRating: string;
  thumb: string;
  releaseDate: number;
  storeID: string;
  isOnSale: string;
}

interface DealParams {
  storeID?: string;
  pageSize?: number;
  sortBy?: string;
  onSale?: boolean;
  upperPrice?: number;
}

export async function getDeals(params: DealParams = {}): Promise<CheapSharkDeal[]> {
  const {
    storeID = "1", // Steam
    pageSize = 30,
    sortBy = "Deal Rating",
    onSale = true,
    upperPrice,
  } = params;

  const url = new URL(`${BASE}/deals`);
  url.searchParams.set("storeID", storeID);
  url.searchParams.set("pageSize", String(pageSize));
  url.searchParams.set("sortBy", sortBy);
  if (onSale) url.searchParams.set("onSale", "1");
  if (upperPrice !== undefined) url.searchParams.set("upperPrice", String(upperPrice));

  try {
    const res = await fetch(url.toString(), { next: { revalidate: 600 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export function getDealLink(dealID: string): string {
  return `https://www.cheapshark.com/redirect?dealID=${dealID}`;
}
