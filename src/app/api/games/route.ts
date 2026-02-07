import { NextResponse } from "next/server";
import { getOwnedGames, minutesToHours, getGameHeaderImage } from "../../lib/steam-api";

export async function GET() {
  const games = await getOwnedGames();

  const formatted = games
    .sort((a, b) => b.playtime_forever - a.playtime_forever)
    .map(g => ({
      appid: g.appid,
      name: g.name,
      playtime_hours: minutesToHours(g.playtime_forever),
      image: getGameHeaderImage(g.appid),
    }));

  return NextResponse.json(formatted);
}
