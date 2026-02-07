import { getDeals, getDealLink, type CheapSharkDeal } from "../lib/cheapshark";
import { getOwnedGames } from "../lib/steam-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tag, ExternalLink, Star, TrendingDown, Percent, Gamepad2, Package } from "lucide-react";

export const dynamic = "force-dynamic";

type FilterKey = "all" | "not-owned" | "big-discount";

function DealsFilter({ active }: { active: FilterKey }) {
  const filters: { key: FilterKey; label: string; href: string }[] = [
    { key: "all", label: "All Deals", href: "/deals" },
    { key: "not-owned", label: "Not in Library", href: "/deals?filter=not-owned" },
    { key: "big-discount", label: "≥80% Off", href: "/deals?filter=big-discount" },
  ];
  return (
    <div className="flex items-center gap-2 mb-6 flex-wrap">
      <Tag className="w-4 h-4 text-muted-foreground" />
      {filters.map(f => (
        <a
          key={f.key}
          href={f.href}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            active === f.key
              ? "bg-gaming-green/20 text-gaming-green border border-gaming-green/30"
              : "bg-accent/50 text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent"
          }`}
        >
          {f.label}
        </a>
      ))}
    </div>
  );
}

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const params = await searchParams;
  const filterKey = (params.filter as FilterKey) || "all";

  const [deals, ownedGames] = await Promise.all([
    getDeals({ pageSize: 40 }),
    getOwnedGames(),
  ]);

  const ownedAppIds = new Set(ownedGames.map(g => String(g.appid)));

  // Tag deals with ownership
  const taggedDeals = deals
    .filter(d => d.steamAppID)
    .map(d => ({
      ...d,
      owned: ownedAppIds.has(d.steamAppID!),
      savingsNum: parseFloat(d.savings),
      salePriceNum: parseFloat(d.salePrice),
      normalPriceNum: parseFloat(d.normalPrice),
    }));

  // Filter
  let filtered = taggedDeals;
  if (filterKey === "not-owned") filtered = taggedDeals.filter(d => !d.owned);
  if (filterKey === "big-discount") filtered = taggedDeals.filter(d => d.savingsNum >= 80);

  const totalDeals = filtered.length;
  const avgDiscount = totalDeals > 0
    ? Math.round(filtered.reduce((s, d) => s + d.savingsNum, 0) / totalDeals)
    : 0;
  const freeGames = filtered.filter(d => d.salePriceNum === 0).length;

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <TrendingDown className="w-7 h-7 text-gaming-green" />
          Steam Deals
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Live prices from CheapShark. Your wallet is already crying.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card className="border-border bg-card card-glow">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-lg bg-gaming-green/10 flex items-center justify-center">
              <Tag className="w-5 h-5 text-gaming-green" />
            </div>
            <div>
              <div className="text-xl font-bold">{totalDeals}</div>
              <div className="text-[11px] text-muted-foreground">Active Deals</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card card-glow">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-lg bg-gaming-yellow/10 flex items-center justify-center">
              <Percent className="w-5 h-5 text-gaming-yellow" />
            </div>
            <div>
              <div className="text-xl font-bold">{avgDiscount}%</div>
              <div className="text-[11px] text-muted-foreground">Avg Discount</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card card-glow">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-lg bg-gaming-cyan/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-gaming-cyan" />
            </div>
            <div>
              <div className="text-xl font-bold">{freeGames}</div>
              <div className="text-[11px] text-muted-foreground">Free Games</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <DealsFilter active={filterKey} />

      {/* Deals List */}
      <Card className="border-border bg-card card-glow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-gaming-green" />
            Top Deals ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-0">
          {filtered.length > 0 ? (
            filtered.map((deal, i) => (
              <div key={deal.dealID}>
                <div className="flex items-center gap-4 py-3.5 cursor-default group">
                  {/* Thumbnail */}
                  <img
                    src={`https://cdn.akamai.steamstatic.com/steam/apps/${deal.steamAppID}/header.jpg`}
                    alt={deal.title}
                    className="w-[120px] h-[56px] object-cover rounded flex-shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold truncate">{deal.title}</span>
                      {deal.owned && (
                        <Badge variant="outline" className="text-gaming-blue border-gaming-blue/30 bg-gaming-blue/10 text-[10px] flex-shrink-0">
                          <Gamepad2 className="w-3 h-3 mr-1" /> Owned
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {deal.steamRatingText && deal.steamRatingText !== "null" && (
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          {deal.steamRatingText} ({deal.steamRatingPercent}%)
                        </span>
                      )}
                      {deal.metacriticScore !== "0" && (
                        <span>MC: {deal.metacriticScore}</span>
                      )}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <Badge className="bg-gaming-green/20 text-gaming-green border-gaming-green/30 text-xs">
                      -{Math.round(deal.savingsNum)}%
                    </Badge>
                    <div className="text-right">
                      <div className="text-[11px] text-muted-foreground line-through">${deal.normalPrice}</div>
                      <div className={`text-sm font-bold ${deal.salePriceNum === 0 ? "text-gaming-green" : "text-foreground"}`}>
                        {deal.salePriceNum === 0 ? "FREE" : `$${deal.salePrice}`}
                      </div>
                    </div>
                  </div>

                  {/* Buy Link */}
                  <a
                    href={getDealLink(deal.dealID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-md hover:bg-accent transition-colors opacity-0 group-hover:opacity-100"
                    title="Open on Steam"
                  >
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  </a>
                </div>
                {i < filtered.length - 1 && <Separator className="bg-border/30" />}
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No deals match this filter. Check back later.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
