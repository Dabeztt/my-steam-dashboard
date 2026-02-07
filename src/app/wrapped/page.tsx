import { getOwnedGames, getRecentlyPlayed, getPlayerSummary, minutesToHours, getGameHeaderImage } from "../lib/steam-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Clock, Gamepad2, TrendingUp, Flame, Package, Star, BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WrappedPage() {
  const [profile, games, recentGames] = await Promise.all([
    getPlayerSummary(),
    getOwnedGames(),
    getRecentlyPlayed(),
  ]);

  // --- Compute recap data ---
  const totalGames = games.length;
  const totalPlaytime = minutesToHours(games.reduce((s, g) => s + g.playtime_forever, 0));
  const playedGames = games.filter(g => g.playtime_forever > 0);
  const neverPlayed = totalGames - playedGames.length;

  // Recent (last 2 weeks)
  const recentHours = minutesToHours(recentGames.reduce((s, g) => s + (g.playtime_2weeks || 0), 0));
  const recentSorted = [...recentGames].sort((a, b) => (b.playtime_2weeks || 0) - (a.playtime_2weeks || 0));
  const topRecent = recentSorted[0];
  const topRecentHours = topRecent ? minutesToHours(topRecent.playtime_2weeks || 0) : 0;

  // New games = played recently but low total playtime (likely just started)
  const newlyStarted = recentGames.filter(g => g.playtime_forever < 120); // under 2h total

  // All-time sorted
  const allTimeSorted = [...games].sort((a, b) => b.playtime_forever - a.playtime_forever);
  const topAllTime = allTimeSorted[0];

  // Account age
  const accountCreated = profile?.timecreated ? new Date(profile.timecreated * 1000) : null;
  const accountAgeDays = accountCreated ? Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24)) : 0;
  const accountAgeYears = (accountAgeDays / 365).toFixed(1);

  // Avg hours per day (all time)
  const avgHoursPerDay = accountAgeDays > 0 ? (totalPlaytime / accountAgeDays).toFixed(1) : "0";

  // Diversity score: what % of library have you actually touched?
  const diversityPct = totalGames > 0 ? Math.round((playedGames.length / totalGames) * 100) : 0;

  // Longest session estimate: game with highest playtime_2weeks
  const longestRecentSession = topRecentHours;

  // "Loyalty" — top game's % of total playtime
  const topGamePct = topAllTime && totalPlaytime > 0
    ? Math.round((minutesToHours(topAllTime.playtime_forever) / totalPlaytime) * 100)
    : 0;

  // Playtime tier
  function getPlaytimeTier(hours: number): { tier: string; desc: string } {
    if (hours >= 10000) return { tier: "Legendary", desc: "You've seen things others can only dream of." };
    if (hours >= 5000) return { tier: "Veteran", desc: "Gaming is not a hobby, it's a lifestyle." };
    if (hours >= 2000) return { tier: "Dedicated", desc: "Serious commitment. Respect." };
    if (hours >= 500) return { tier: "Regular", desc: "A healthy relationship with gaming." };
    if (hours >= 100) return { tier: "Casual", desc: "Dipping your toes in." };
    return { tier: "Tourist", desc: "Just passing through?" };
  }

  const tier = getPlaytimeTier(totalPlaytime);

  return (
    <div className="animate-in">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-gaming-yellow" />
          Your Gaming Wrapped
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          The story your Steam library tells. Updated in real-time.
        </p>
      </div>

      {/* Tier Card */}
      <Card className="border-gaming-yellow/20 bg-gradient-to-br from-card to-gaming-yellow/5 mb-6 card-glow">
        <CardContent className="flex items-center gap-6 p-6">
          {profile?.avatarfull && (
            <img
              src={profile.avatarfull}
              alt="avatar"
              className="w-20 h-20 rounded-full border-2 border-gaming-yellow/50 shadow-[0_0_20px_rgba(241,196,15,0.2)]"
            />
          )}
          <div>
            <Badge className="bg-gaming-yellow/20 text-gaming-yellow border-gaming-yellow/30 mb-2">
              {tier.tier} Gamer
            </Badge>
            <div className="text-xl font-bold">{profile?.personaname || "Gamer"}</div>
            <div className="text-sm text-muted-foreground mt-1">{tier.desc}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Account age: {accountAgeYears} years ({accountAgeDays.toLocaleString()} days)
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Recap */}
      <Card className="border-border bg-card mb-6 card-glow">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Flame className="w-4 h-4 text-gaming-orange" />
            Last 2 Weeks
          </CardTitle>
          <Badge variant="outline" className="text-gaming-orange border-gaming-orange/30 bg-gaming-orange/10 text-xs">
            Live recap
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <div className="text-center p-3 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-gaming-blue">{recentHours}h</div>
              <div className="text-[11px] text-muted-foreground">Hours played</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-gaming-green">{recentGames.length}</div>
              <div className="text-[11px] text-muted-foreground">Games touched</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-gaming-cyan">{newlyStarted.length}</div>
              <div className="text-[11px] text-muted-foreground">New games started</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-accent/30">
              <div className="text-2xl font-bold text-gaming-purple">{longestRecentSession}h</div>
              <div className="text-[11px] text-muted-foreground">Top game hours</div>
            </div>
          </div>

          {topRecent && (
            <>
              <Separator className="bg-border/50 mb-4" />
              <div className="flex items-center gap-4">
                <img
                  src={getGameHeaderImage(topRecent.appid)}
                  alt={topRecent.name}
                  className="w-28 h-[52px] object-cover rounded"
                />
                <div>
                  <div className="text-xs text-muted-foreground">Most played recently</div>
                  <div className="text-sm font-bold">{topRecent.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {topRecentHours}h in last 2 weeks · {minutesToHours(topRecent.playtime_forever)}h total
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* All-Time Stats */}
        <Card className="border-border bg-card card-glow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gaming-cyan" />
              All-Time Numbers
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-0">
            {[
              { label: "Total hours", value: `${totalPlaytime.toLocaleString()}h`, icon: Clock },
              { label: "Games owned", value: totalGames, icon: Gamepad2 },
              { label: "Games played", value: playedGames.length, icon: Star },
              { label: "Never touched", value: neverPlayed, icon: Package },
              { label: "Avg hours/day", value: `${avgHoursPerDay}h`, icon: TrendingUp },
            ].map((item, i, arr) => {
              const Icon = item.icon;
              return (
                <div key={item.label}>
                  <div className="flex justify-between items-center py-3">
                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <Icon className="w-4 h-4" /> {item.label}
                    </div>
                    <div className="text-sm font-semibold">{item.value}</div>
                  </div>
                  {i < arr.length - 1 && <Separator className="bg-border/50" />}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Fun Facts */}
        <Card className="border-border bg-card card-glow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gaming-yellow" />
              Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* Library Diversity */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground">Library explored</span>
                <span className="font-semibold">{diversityPct}%</span>
              </div>
              <Progress value={diversityPct} className="h-2" />
              <div className="text-[11px] text-muted-foreground mt-1">
                {diversityPct < 30 ? "Most of your library is collecting dust." :
                 diversityPct < 60 ? "Decent exploration. Room to discover more." :
                 diversityPct < 80 ? "You actually play what you buy. Rare breed." :
                 "Almost everything played. Respect."}
              </div>
            </div>

            <Separator className="bg-border/50" />

            {/* Loyalty */}
            {topAllTime && (
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">Loyalty to {topAllTime.name}</span>
                  <span className="font-semibold">{topGamePct}%</span>
                </div>
                <Progress value={topGamePct} className="h-2" />
                <div className="text-[11px] text-muted-foreground mt-1">
                  {topGamePct > 50 ? "One game to rule them all." :
                   topGamePct > 25 ? `${topAllTime.name} has a special place in your heart.` :
                   "You spread the love across many games."}
                </div>
              </div>
            )}

            <Separator className="bg-border/50" />

            {/* Days equivalent */}
            <div className="text-sm">
              <span className="text-muted-foreground">Your total playtime equals </span>
              <span className="font-bold text-foreground">{Math.floor(totalPlaytime / 24)} full days</span>
              <span className="text-muted-foreground"> of non-stop gaming. That's </span>
              <span className="font-bold text-foreground">{(totalPlaytime / 24 / 7).toFixed(1)} weeks</span>
              <span className="text-muted-foreground">.</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Games Breakdown */}
      {recentGames.length > 0 && (
        <Card className="border-border bg-card card-glow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Flame className="w-4 h-4 text-gaming-orange" />
              Recent Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSorted.map((game, i) => {
              const hours2w = minutesToHours(game.playtime_2weeks || 0);
              const pct = recentHours > 0 ? Math.round((hours2w / recentHours) * 100) : 0;
              return (
                <div key={game.appid}>
                  <div className="flex items-center gap-4 py-3">
                    <img
                      src={getGameHeaderImage(game.appid)}
                      alt={game.name}
                      className="w-20 h-[37px] object-cover rounded flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="text-sm font-semibold truncate">{game.name}</div>
                        <div className="text-xs text-muted-foreground flex-shrink-0 ml-3">{hours2w}h</div>
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>
                    <div className="text-xs font-semibold text-muted-foreground w-10 text-right">{pct}%</div>
                  </div>
                  {i < recentSorted.length - 1 && <Separator className="bg-border/30" />}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
