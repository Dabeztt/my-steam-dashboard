// Steam API Service — Server-side only
const API_KEY = process.env.STEAM_API_KEY || "";
const STEAM_ID = process.env.STEAM_ID || "";
const BASE = "https://api.steampowered.com";

export interface SteamGameOwned {
  appid: number;
  name: string;
  playtime_forever: number; // minutes
  playtime_2weeks?: number;
  img_icon_url: string;
  rtime_last_played: number; // unix timestamp
}

export interface SteamPlayerSummary {
  steamid: string;
  personaname: string;
  avatarfull: string;
  profileurl: string;
  timecreated: number;
  personastate: number;
  gameextrainfo?: string;
  gameid?: string;
}

export interface SteamAchievement {
  apiname: string;
  achieved: number;
  unlocktime: number;
  name?: string;
  description?: string;
}

export async function getPlayerSummary(): Promise<SteamPlayerSummary | null> {
  try {
    const res = await fetch(
      `${BASE}/ISteamUser/GetPlayerSummaries/v2/?key=${API_KEY}&steamids=${STEAM_ID}`,
      { next: { revalidate: 300 } }
    );
    const data = await res.json();
    return data.response?.players?.[0] || null;
  } catch {
    return null;
  }
}

export async function getOwnedGames(): Promise<SteamGameOwned[]> {
  try {
    const res = await fetch(
      `${BASE}/IPlayerService/GetOwnedGames/v1/?key=${API_KEY}&steamid=${STEAM_ID}&include_appinfo=1&include_played_free_games=1&format=json`,
      { next: { revalidate: 300 } }
    );
    const data = await res.json();
    return data.response?.games || [];
  } catch {
    return [];
  }
}

export async function getRecentlyPlayed(): Promise<SteamGameOwned[]> {
  try {
    const res = await fetch(
      `${BASE}/IPlayerService/GetRecentlyPlayedGames/v1/?key=${API_KEY}&steamid=${STEAM_ID}&count=10&format=json`,
      { next: { revalidate: 120 } }
    );
    const data = await res.json();
    return data.response?.games || [];
  } catch {
    return [];
  }
}

export async function getGameAchievements(appid: number): Promise<{ total: number; unlocked: number }> {
  try {
    const res = await fetch(
      `${BASE}/ISteamUserStats/GetPlayerAchievements/v1/?key=${API_KEY}&steamid=${STEAM_ID}&appid=${appid}&format=json`,
      { next: { revalidate: 600 } }
    );
    const data = await res.json();
    const achievements: SteamAchievement[] = data.playerstats?.achievements || [];
    return {
      total: achievements.length,
      unlocked: achievements.filter((a) => a.achieved === 1).length,
    };
  } catch {
    return { total: 0, unlocked: 0 };
  }
}

export function minutesToHours(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10;
}

export function unixToDate(timestamp: number): string {
  if (!timestamp) return "Never";
  return new Date(timestamp * 1000).toISOString().split("T")[0];
}

export function getAccountAgeDays(timecreated?: number): number {
  if (!timecreated) return 0;
  return Math.floor((Date.now() - timecreated * 1000) / (1000 * 60 * 60 * 24));
}

export function getGameHeaderImage(appid: number): string {
  return `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/header.jpg`;
}
