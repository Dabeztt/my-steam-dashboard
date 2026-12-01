"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Gamepad2, Clock, MonitorPlay, CalendarDays, Flame } from "lucide-react";
import AnimateIn from "./AnimateIn";
import CountUp from "./CountUp";

function getGreeting(name: string): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return `Morning, ${name}`;
  if (hour >= 12 && hour < 17) return `Hey ${name}, good afternoon`;
  if (hour >= 17 && hour < 22) return `Evening grind, ${name}?`;
  return `Still up, ${name}?`;
}

interface DashboardProps {
  profile: { personaname: string; avatarfull: string } | null;
  totalGames: number;
  totalPlaytime: number;
  recentCount: number;
  currentGame: string | null;
  recentGames: { appid: number; name: string; playtime_forever: number; playtime_2weeks: number; image: string }[];
  topGames: { appid: number; name: string; playtime_hours: number; playtime_pct: number; image: string }[];
}

const STAT_ICONS = [Gamepad2, Clock, MonitorPlay, CalendarDays];
const STAT_COLORS = ["text-gaming-blue", "text-gaming-red", "text-gaming-green", "text-gaming-purple"];
const STAT_BGS = ["bg-gaming-blue/10", "bg-gaming-red/10", "bg-gaming-green/10", "bg-gaming-purple/10"];

export default function DashboardClient({ profile, totalGames, totalPlaytime, recentCount, currentGame, recentGames, topGames }: DashboardProps) {
  const greeting = getGreeting(profile?.personaname || "Gamer");
  const daysOfGaming = Math.floor(totalPlaytime / 24);

  const stats = [
    { label: "Owned", value: totalGames, suffix: "" },
    { label: "Hours Played", value: totalPlaytime, suffix: "h" },
    { label: "This Week", value: recentCount, suffix: "" },
    { label: "Days of Gaming", value: daysOfGaming, suffix: "" },
  ];

  return (
    <div>
      {/* Hero Header */}
      <AnimateIn variant="fadeIn">
        <div className="mb-8">
          <div className="flex items-center gap-5">
            {profile?.avatarfull && (
              <img
                src={profile.avatarfull}
                alt="avatar"
                className="w-16 h-16 rounded-full border-2 border-gaming-blue shadow-[0_0_20px_rgba(74,158,255,0.3)]"
              />
            )}
            <div>
              <h2 className="text-[28px] font-bold tracking-tight" suppressHydrationWarning>
                {greeting}
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                {currentGame
                  ? <><span className="inline-block w-2 h-2 rounded-full bg-gaming-green mr-1.5 animate-pulse" /> Currently in <strong className="text-foreground">{currentGame}</strong></>
                  : `${totalGames} games in the vault. What are we playing today?`}
              </p>
            </div>
          </div>
        </div>
      </AnimateIn>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => {
          const Icon = STAT_ICONS[i];
          return (
            <AnimateIn key={stat.label} variant="fadeUp" delay={i * 80}>
              <Card className="border-border bg-card card-glow cursor-default h-full">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`w-12 h-12 rounded-lg ${STAT_BGS[i]} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-6 h-6 ${STAT_COLORS[i]}`} />
                  </div>
                  <div>
                    <div className="text-[26px] font-bold leading-tight">
                      <CountUp target={stat.value} />{stat.suffix}
                    </div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                </CardContent>
              </Card>
            </AnimateIn>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Games */}
        <AnimateIn variant="slideLeft" delay={300}>
          <Card className="border-border bg-card card-glow">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MonitorPlay className="w-4 h-4 text-gaming-green" />
                Recently Played
              </CardTitle>
              <Badge variant="outline" className="text-gaming-green border-gaming-green/30 bg-gaming-green/10 text-xs">
                Last 2 weeks
              </Badge>
            </CardHeader>
            <CardContent className="px-4 pt-0 pb-4">
              {recentGames.length > 0 ? (
                recentGames.map((game) => (
                  <div key={game.appid} className="flex items-center gap-4 px-3 py-3 rounded-md hover:bg-accent/50 transition-colors duration-200 cursor-default">
                    <img src={game.image} alt={game.name} className="w-20 h-[37px] object-cover rounded flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{game.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {game.playtime_forever}h total
                        {game.playtime_2weeks ? ` · ${game.playtime_2weeks}h recent` : ""}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-muted-foreground text-sm">No games played recently. Backlog growing.</div>
              )}
            </CardContent>
          </Card>
        </AnimateIn>

        {/* Top Games */}
        <AnimateIn variant="slideRight" delay={400}>
          <Card className="border-border bg-card card-glow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Flame className="w-4 h-4 text-gaming-orange" />
                Most Played
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pt-0 pb-4">
              {topGames.map((game, i) => (
                <div key={game.appid} className="flex items-center gap-4 px-3 py-3 rounded-md hover:bg-accent/50 transition-colors duration-200 cursor-default">
                  <div className={`w-6 text-center font-bold text-base ${i === 0 ? "text-gaming-yellow" : "text-muted-foreground"}`}>
                    {i + 1}
                  </div>
                  <img src={game.image} alt={game.name} className="w-20 h-[37px] object-cover rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{game.name}</div>
                    <div className="mt-1.5"><Progress value={game.playtime_pct} className="h-1.5" /></div>
                  </div>
                  <div className="text-sm font-semibold text-muted-foreground min-w-[60px] text-right">
                    {game.playtime_hours.toLocaleString()}h
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </AnimateIn>
      </div>
    </div>
  );
}
