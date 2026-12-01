"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dice5, Sparkles, Zap, Library, Loader2, Gamepad2, RefreshCw, Filter } from "lucide-react";

interface GameData {
  appid: number;
  name: string;
  playtime_hours: number;
  image: string;
}

type FilterMode = "all" | "unplayed" | "under10h" | "over10h";

const FILTERS: { key: FilterMode; label: string }[] = [
  { key: "all", label: "All Games" },
  { key: "unplayed", label: "Untouched" },
  { key: "under10h", label: "Under 10h" },
  { key: "over10h", label: "Over 10h" },
];

function filterGames(games: GameData[], mode: FilterMode): GameData[] {
  switch (mode) {
    case "unplayed": return games.filter(g => g.playtime_hours === 0);
    case "under10h": return games.filter(g => g.playtime_hours > 0 && g.playtime_hours < 10);
    case "over10h": return games.filter(g => g.playtime_hours >= 10);
    default: return games;
  }
}

export default function PlayNextPage() {
  const [games, setGames] = useState<GameData[]>([]);
  const [selectedGame, setSelectedGame] = useState<GameData | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    fetch("/api/games")
      .then(r => r.json())
      .then(data => { setGames(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filteredGames = filterGames(games, filter);

  const spin = () => {
    if (isSpinning || filteredGames.length === 0) return;
    setIsSpinning(true);
    setSelectedGame(null);
    setShowResult(false);
    const newRotation = rotation + 1440 + Math.random() * 720;
    setRotation(newRotation);
    setTimeout(() => {
      setSelectedGame(filteredGames[Math.floor(Math.random() * filteredGames.length)]);
      setShowResult(true);
      setIsSpinning(false);
    }, 4200);
  };

  const quickPick = () => {
    if (filteredGames.length === 0) return;
    setSelectedGame(filteredGames[Math.floor(Math.random() * filteredGames.length)]);
    setShowResult(true);
  };

  const reroll = () => {
    setShowResult(false);
    setTimeout(() => {
      setSelectedGame(filteredGames[Math.floor(Math.random() * filteredGames.length)]);
      setShowResult(true);
    }, 100);
  };

  if (loading) {
    return (
      <div className="animate-in">
        <div className="mb-8">
          <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
            <Dice5 className="w-7 h-7 text-gaming-purple" /> Play Next
          </h2>
        </div>
        <div className="text-center py-16 text-muted-foreground">
          <Loader2 className="w-10 h-10 mx-auto mb-3 animate-spin text-gaming-purple" />
          <p className="text-sm">Loading your library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div className="mb-6">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <Dice5 className="w-7 h-7 text-gaming-purple" /> Play Next
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Can&apos;t decide? {filteredGames.length} games waiting. Let fate choose.
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => { setFilter(f.key); setSelectedGame(null); setShowResult(false); }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              filter === f.key
                ? "bg-gaming-blue/20 text-gaming-blue border border-gaming-blue/30"
                : "bg-accent/50 text-muted-foreground hover:bg-accent hover:text-foreground border border-transparent"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Wheel */}
        <Card className="border-border bg-card text-center card-glow">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center justify-center gap-2">
              <Dice5 className="w-4 h-4 text-gaming-purple" />
              Spin the Wheel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="wheel-container">
              <div className="wheel" style={{ transform: `rotate(${rotation}deg)` }}>
                <div className="wheel-center">
                  <Gamepad2 className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              <Button
                onClick={spin}
                disabled={isSpinning || filteredGames.length === 0}
                size="lg"
                className="px-10 text-base bg-gradient-to-r from-gaming-blue to-gaming-cyan hover:opacity-90 text-white disabled:opacity-50"
              >
                {isSpinning ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Spinning...</> : <><Dice5 className="w-4 h-4 mr-2" /> SPIN</>}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        <div className="flex flex-col gap-5">
          <Card className="border-border bg-card flex-1 card-glow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gaming-yellow" />
                The Chosen One
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedGame && showResult ? (
                <div className="flip-reveal text-center py-4">
                  <img
                    src={selectedGame.image}
                    alt={selectedGame.name}
                    className="w-full max-w-[300px] mx-auto rounded-md mb-4 shadow-lg"
                  />
                  <div className="text-[22px] font-bold mb-1">{selectedGame.name}</div>
                  <div className="text-muted-foreground text-sm mb-4">
                    {selectedGame.playtime_hours > 0 ? `${selectedGame.playtime_hours}h on record` : "Never played. No excuses now."}
                  </div>
                  <Button variant="outline" onClick={reroll} className="border-border hover:bg-accent">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Nah, reroll
                  </Button>
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground">
                  <Dice5 className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm">Spin the wheel or quick pick below</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border bg-card card-glow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="w-4 h-4 text-gaming-cyan" />
                Quick Pick
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                onClick={quickPick}
                disabled={filteredGames.length === 0}
                className="w-full border-border hover:bg-accent"
              >
                <Zap className="w-4 h-4 mr-2" />
                Pick Random
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Library Quick List */}
      <Card className="border-border bg-card mt-5 card-glow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Library className="w-4 h-4 text-gaming-green" />
            Library ({filteredGames.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredGames.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {filteredGames.slice(0, 20).map(game => (
                <div
                  key={game.appid}
                  className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-all duration-150 hover:bg-accent/50 ${
                    selectedGame?.appid === game.appid ? "border border-gaming-blue bg-gaming-blue/5" : "border border-transparent"
                  }`}
                  onClick={() => { setSelectedGame(game); setShowResult(true); }}
                >
                  <img src={game.image} alt={game.name} className="w-16 h-[30px] object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold truncate">{game.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {game.playtime_hours > 0 ? `${game.playtime_hours}h` : "Unplayed"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground text-sm">
              No games match this filter
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
