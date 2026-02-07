import { getOwnedGames, getRecentlyPlayed, getPlayerSummary, minutesToHours, getGameHeaderImage } from "./lib/steam-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Gamepad2, Clock, MonitorPlay, CalendarDays, Flame } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [profile, games, recentGames] = await Promise.all([
    getPlayerSummary(),
    getOwnedGames(),
    getRecentlyPlayed(),
  ]);

  const sortedByPlaytime = [...games].sort((a, b) => b.playtime_forever - a.playtime_forever);
  const topGames = sortedByPlaytime.slice(0, 5);
  const totalPlaytime = minutesToHours(games.reduce((sum, g) => sum + g.playtime_forever, 0));
  const totalGames = games.length;
  const recentCount = recentGames.length;
  const maxHours = topGames[0]?.playtime_forever || 1;
  const currentGame = profile?.gameextrainfo || null;

  const stats = [
    { icon: Gamepad2, label: "Games Owned", value: totalGames.toLocaleString(), color: "text-gaming-blue", bg: "bg-gaming-blue/10" },
    { icon: Clock, label: "Total Playtime", value: `${totalPlaytime.toLocaleString()}h`, color: "text-gaming-red", bg: "bg-gaming-red/10" },
    { icon: MonitorPlay, label: "Played This Week", value: recentCount, color: "text-gaming-green", bg: "bg-gaming-green/10" },
    { icon: CalendarDays, label: "Days of Gaming", value: Math.floor(totalPlaytime / 24), color: "text-gaming-purple", bg: "bg-gaming-purple/10" },
  ];

  return (
    <div className="animate-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          {profile?.avatarfull && (
            <img
              src={profile.avatarfull}
              alt="avatar"
              className="w-12 h-12 rounded-full border-2 border-gaming-blue shadow-[0_0_12px_rgba(74,158,255,0.3)]"
            />
          )}
          <div>
            <h2 className="text-[28px] font-bold tracking-tight">Welcome, {profile?.personaname || "Gamer"}</h2>
            <p className="text-muted-foreground text-sm mt-0.5">
              {currentGame
                ? <><span className="inline-block w-2 h-2 rounded-full bg-gaming-green mr-1.5 animate-pulse" /> Currently playing <strong className="text-foreground">{currentGame}</strong></>
                : "Here's your gaming overview."}
            </p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-border bg-card hover:-translate-y-0.5 transition-all duration-200 cursor-default">
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`w-14 h-14 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <Icon className={`w-7 h-7 ${stat.color}`} />
                </div>
                <div>
                  <div className="text-[28px] font-bold leading-tight">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Games */}
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <MonitorPlay className="w-4 h-4 text-gaming-green" />
              Recently Played
            </CardTitle>
            <Badge variant="outline" className="text-gaming-green border-gaming-green/30 bg-gaming-green/10 text-xs">
              Last 2 Weeks
            </Badge>
          </CardHeader>
          <CardContent className="px-4 pt-0 pb-4">
            {recentGames.length > 0 ? recentGames.map((game) => (
              <div key={game.appid} className="flex items-center gap-4 px-3 py-3 rounded-md hover:bg-accent/50 transition-colors cursor-default">
                <img
                  src={getGameHeaderImage(game.appid)}
                  alt={game.name}
                  className="w-20 h-[37px] object-cover rounded flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{game.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {minutesToHours(game.playtime_forever)}h total
                    {game.playtime_2weeks ? ` · ${minutesToHours(game.playtime_2weeks)}h recent` : ""}
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-6 text-muted-foreground text-sm">No games played recently</div>
            )}
          </CardContent>
        </Card>

        {/* Top Games */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Flame className="w-4 h-4 text-gaming-orange" />
              Most Played
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pt-0 pb-4">
            {topGames.map((game, i) => (
              <div key={game.appid} className="flex items-center gap-4 px-3 py-3 rounded-md hover:bg-accent/50 transition-colors cursor-default">
                <div className={`w-6 text-center font-bold text-base ${i === 0 ? "text-gaming-yellow" : "text-muted-foreground"}`}>
                  {i + 1}
                </div>
                <img
                  src={getGameHeaderImage(game.appid)}
                  alt={game.name}
                  className="w-20 h-[37px] object-cover rounded flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{game.name}</div>
                  <div className="mt-1.5">
                    <Progress value={(game.playtime_forever / maxHours) * 100} className="h-1.5" />
                  </div>
                </div>
                <div className="text-sm font-semibold text-muted-foreground min-w-[60px] text-right">
                  {minutesToHours(game.playtime_forever).toLocaleString()}h
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
