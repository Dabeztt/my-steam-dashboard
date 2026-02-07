import { getOwnedGames, getRecentlyPlayed, getPlayerSummary, minutesToHours, getGameHeaderImage } from "./lib/steam-api";
import DashboardClient from "./components/DashboardClient";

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

  return (
    <DashboardClient
      profile={profile ? { personaname: profile.personaname, avatarfull: profile.avatarfull } : null}
      totalGames={totalGames}
      totalPlaytime={totalPlaytime}
      recentCount={recentCount}
      currentGame={currentGame}
      recentGames={recentGames.map(g => ({
        appid: g.appid,
        name: g.name,
        playtime_forever: minutesToHours(g.playtime_forever),
        playtime_2weeks: g.playtime_2weeks ? minutesToHours(g.playtime_2weeks) : 0,
        image: getGameHeaderImage(g.appid),
      }))}
      topGames={topGames.map(g => ({
        appid: g.appid,
        name: g.name,
        playtime_hours: minutesToHours(g.playtime_forever),
        playtime_pct: (g.playtime_forever / maxHours) * 100,
        image: getGameHeaderImage(g.appid),
      }))}
    />
  );
}
