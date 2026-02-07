import { getOwnedGames, minutesToHours, unixToDate, getGameHeaderImage } from "../lib/steam-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Gamepad2, Clock, CheckCircle2, Package, BarChart3, Zap, CalendarDays, TrendingUp, Trophy, Archive, Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const games = await getOwnedGames();

  const sortedByPlaytime = [...games].sort((a, b) => b.playtime_forever - a.playtime_forever);
  const topGames = sortedByPlaytime.slice(0, 15);
  const totalPlaytime = minutesToHours(games.reduce((s, g) => s + g.playtime_forever, 0));
  const totalDays = Math.floor(totalPlaytime / 24);
  const playedGames = games.filter(g => g.playtime_forever > 0);
  const neverPlayed = games.length - playedGames.length;
  const backlogRate = games.length > 0 ? Math.round((neverPlayed / games.length) * 100) : 0;

  const buckets = [
    { label: "0h", min: 0, max: 0, count: 0 },
    { label: "<1h", min: 1, max: 60, count: 0 },
    { label: "1-10h", min: 60, max: 600, count: 0 },
    { label: "10-50h", min: 600, max: 3000, count: 0 },
    { label: "50-100h", min: 3000, max: 6000, count: 0 },
    { label: "100-500h", min: 6000, max: 30000, count: 0 },
    { label: "500h+", min: 30000, max: Infinity, count: 0 },
  ];
  games.forEach(g => {
    const b = buckets.find(b => g.playtime_forever >= b.min && g.playtime_forever < b.max);
    if (b) b.count++;
  });
  const maxBucket = Math.max(...buckets.map(b => b.count), 1);

  const statCards = [
    { icon: Gamepad2, label: "Total Games", value: games.length, color: "text-gaming-blue", bg: "bg-gaming-blue/10" },
    { icon: Clock, label: "Hours Burned", value: `${totalPlaytime.toLocaleString()}h`, color: "text-gaming-red", bg: "bg-gaming-red/10" },
    { icon: CheckCircle2, label: "Played", value: playedGames.length, color: "text-gaming-green", bg: "bg-gaming-green/10" },
    { icon: Package, label: "Bought & Forgot", value: neverPlayed, color: "text-gaming-yellow", bg: "bg-gaming-yellow/10" },
  ];

  const quickStats = [
    { icon: CalendarDays, label: "Days of Gaming", value: `${totalDays} days` },
    { icon: TrendingUp, label: "Avg per Game", value: `${playedGames.length > 0 ? Math.round(totalPlaytime / playedGames.length) : 0}h` },
    { icon: Trophy, label: "Most Played", value: topGames[0]?.name || "—" },
    { icon: Archive, label: "Backlog Rate", value: `${backlogRate}%` },
    { icon: Wallet, label: "Est. Money Spent", value: `$${(games.length * 12).toLocaleString()}` },
  ];

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-gaming-cyan" />
          Gaming Stats
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Real data from your Steam account. Every number tells a story.
        </p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className={`border-border bg-card card-glow cursor-default stagger-${i + 1}`}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div>
                  <div className="text-[26px] font-bold leading-tight">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Playtime Distribution */}
        <Card className="border-border bg-card card-glow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gaming-cyan" />
              Playtime Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-[200px] pt-4">
              {buckets.map(b => (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-semibold text-muted-foreground">{b.count}</span>
                  <div
                    className="w-full min-h-1 rounded-t bg-gradient-to-t from-gaming-blue to-gaming-cyan transition-all duration-500"
                    style={{ height: `${(b.count / maxBucket) * 100}%` }}
                  />
                  <span className="text-[11px] text-muted-foreground">{b.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="border-border bg-card card-glow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4 text-gaming-yellow" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-0">
            {quickStats.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.label}>
                  <div className="flex justify-between items-center py-3">
                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <Icon className="w-4 h-4" /> {s.label}
                    </div>
                    <div className="text-sm font-semibold">{s.value}</div>
                  </div>
                  {i < quickStats.length - 1 && <Separator className="bg-border/50" />}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Full Table */}
      <Card className="border-border bg-card mt-5 card-glow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Trophy className="w-4 h-4 text-gaming-yellow" />
            Top {topGames.length} Most Played
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-3 py-2.5 text-xs text-muted-foreground font-semibold">#</th>
                  <th className="text-left px-3 py-2.5 text-xs text-muted-foreground font-semibold">Game</th>
                  <th className="text-right px-3 py-2.5 text-xs text-muted-foreground font-semibold">Hours</th>
                  <th className="text-left px-3 py-2.5 text-xs text-muted-foreground font-semibold">Last Played</th>
                </tr>
              </thead>
              <tbody>
                {topGames.map((game, i) => (
                  <tr key={game.appid} className="border-b border-border/30 hover:bg-accent/30 transition-colors">
                    <td className={`px-3 py-3 text-sm font-bold ${i < 3 ? "text-gaming-yellow" : "text-muted-foreground"}`}>{i + 1}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <img src={getGameHeaderImage(game.appid)} alt={game.name} className="w-16 h-[30px] object-cover rounded" />
                        <span className="text-sm font-semibold">{game.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm font-semibold text-right text-gaming-blue">{minutesToHours(game.playtime_forever).toLocaleString()}</td>
                    <td className="px-3 py-3 text-[13px] text-muted-foreground">{unixToDate(game.rtime_last_played)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
