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

  // Fetch achievements in parallel batches of 5
  const BATCH_SIZE = 5;
  for (let i = 0; i < topPlayed.length; i += BATCH_SIZE) {
    const batch = topPlayed.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(game => getGameAchievements(game.appid).then(ach => ({ game, ach })))
    );
    for (const result of results) {
      if (result.status === "fulfilled" && result.value.ach.total > 0) {
        const { game, ach } = result.value;
        gamesWithAchievements.push({
          appid: game.appid,
          name: game.name,
          playtime_hours: minutesToHours(game.playtime_forever),
          achievements_total: ach.total,
          achievements_unlocked: ach.unlocked,
          completion: Math.round((ach.unlocked / ach.total) * 100),
        });
      }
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
    { icon: Flame, label: "Almost There", value: nearComplete.length, color: "text-gaming-orange", bg: "bg-gaming-orange/10" },
  ];

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <Trophy className="w-7 h-7 text-gaming-yellow" />
          Achievement Hunter
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Data from your top {topPlayed.length} most played games. Keep grinding.
        </p>
      </div>

      {/* Stats */}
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

      {/* Perfect Games */}
      {perfectGames.length > 0 && (
        <Card className="border-gaming-yellow/20 bg-card mb-5 card-glow">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="w-4 h-4 text-gaming-yellow" />
              Perfect Games
            </CardTitle>
            <Badge variant="outline" className="text-gaming-yellow border-gaming-yellow/30 bg-gaming-yellow/10 text-xs">
              100% completed
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {perfectGames.map(game => (
                <div key={game.appid} className="flex items-center gap-3 p-3 rounded-md bg-gaming-yellow/5 hover:bg-gaming-yellow/10 transition-colors cursor-default">
                  <img src={getGameHeaderImage(game.appid)} alt={game.name} className="w-16 h-[30px] object-cover rounded" />
                  <div>
                    <div className="text-[13px] font-semibold">{game.name}</div>
                    <div className="text-[11px] text-gaming-yellow">{game.achievements_total} achievement</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Games */}
      <Card className="border-border bg-card card-glow">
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
