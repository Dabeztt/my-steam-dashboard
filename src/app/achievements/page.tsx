import { getOwnedGames, getGameAchievements, minutesToHours, getGameHeaderImage } from "../lib/steam-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Trophy, BarChart3, Star, Flame, Target } from "lucide-react";

export const dynamic = "force-dynamic";

interface GameWithAchievements {
  appid: number;
  name: string;
  playtime_hours: number;
  achievements_total: number;
  achievements_unlocked: number;
  completion: number;
}

export default async function AchievementsPage() {
  const games = await getOwnedGames();

  const topPlayed = [...games]
    .sort((a, b) => b.playtime_forever - a.playtime_forever)
    .slice(0, 20);

  const gamesWithAchievements: GameWithAchievements[] = [];

  for (const game of topPlayed) {
    const achData = await getGameAchievements(game.appid);
    if (achData.total > 0) {
      gamesWithAchievements.push({
        appid: game.appid,
        name: game.name,
        playtime_hours: minutesToHours(game.playtime_forever),
        achievements_total: achData.total,
        achievements_unlocked: achData.unlocked,
        completion: Math.round((achData.unlocked / achData.total) * 100),
      });
    }
  }

  gamesWithAchievements.sort((a, b) => b.completion - a.completion);

  const totalUnlocked = gamesWithAchievements.reduce((s, g) => s + g.achievements_unlocked, 0);
  const totalAchievements = gamesWithAchievements.reduce((s, g) => s + g.achievements_total, 0);
  const avgCompletion = totalAchievements > 0 ? Math.round((totalUnlocked / totalAchievements) * 100) : 0;
  const perfectGames = gamesWithAchievements.filter(g => g.completion === 100);
  const nearComplete = gamesWithAchievements.filter(g => g.completion >= 70 && g.completion < 100);

  const statCards = [
    { icon: Trophy, label: "Unlocked", value: totalUnlocked, color: "text-gaming-yellow", bg: "bg-gaming-yellow/10" },
    { icon: BarChart3, label: "Avg Completion", value: `${avgCompletion}%`, color: "text-gaming-blue", bg: "bg-gaming-blue/10" },
    { icon: Star, label: "Perfect Games", value: perfectGames.length, color: "text-gaming-green", bg: "bg-gaming-green/10" },
    { icon: Flame, label: "Almost There (70%+)", value: nearComplete.length, color: "text-gaming-orange", bg: "bg-gaming-orange/10" },
  ];

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <Trophy className="w-7 h-7 text-gaming-yellow" />
          Achievement Hunter
        </h2>
        <p className="text-muted-foreground text-sm mt-1">Real achievement data from your top {topPlayed.length} most played games.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((stat) => {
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

      {/* Perfect Games */}
      {perfectGames.length > 0 && (
        <Card className="border-gaming-yellow/20 bg-card mb-5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="w-4 h-4 text-gaming-yellow" />
              Perfect Games
            </CardTitle>
            <Badge variant="outline" className="text-gaming-yellow border-gaming-yellow/30 bg-gaming-yellow/10 text-xs">
              100% Complete
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {perfectGames.map(game => (
                <div key={game.appid} className="flex items-center gap-3 p-3 rounded-md bg-gaming-yellow/5 hover:bg-gaming-yellow/10 transition-colors cursor-default">
                  <img src={getGameHeaderImage(game.appid)} alt={game.name} className="w-16 h-[30px] object-cover rounded" />
                  <div>
                    <div className="text-[13px] font-semibold">{game.name}</div>
                    <div className="text-[11px] text-gaming-yellow">{game.achievements_total} achievements</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Games */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="w-4 h-4 text-gaming-cyan" />
            All Games ({gamesWithAchievements.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-0">
          {gamesWithAchievements.map((game, i) => {
            const isPerfect = game.completion === 100;
            return (
              <div key={game.appid}>
                <div className="flex items-center gap-4 py-3 cursor-default">
                  <div className="w-6 text-center">
                    {isPerfect ? <Star className="w-4 h-4 text-gaming-yellow mx-auto" /> :
                     game.completion >= 70 ? <Flame className="w-4 h-4 text-gaming-orange mx-auto" /> :
                     <Target className="w-4 h-4 text-muted-foreground mx-auto" />}
                  </div>
                  <img src={getGameHeaderImage(game.appid)} alt={game.name} className="w-16 h-[30px] object-cover rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="text-sm font-semibold truncate">{game.name}</div>
                      <div className="text-[13px] text-muted-foreground flex-shrink-0 ml-3">
                        {game.achievements_unlocked} / {game.achievements_total}
                      </div>
                    </div>
                    <Progress
                      value={game.completion}
                      className="h-1.5"
                    />
                  </div>
                  <div className={`w-12 text-right text-sm font-bold ${isPerfect ? "text-gaming-green" : game.completion >= 70 ? "text-gaming-orange" : "text-muted-foreground"}`}>
                    {game.completion}%
                  </div>
                </div>
                {i < gamesWithAchievements.length - 1 && <Separator className="bg-border/30" />}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
