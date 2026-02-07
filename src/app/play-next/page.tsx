"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dice5, Sparkles, Zap, Library, Loader2, Gamepad2 } from "lucide-react";

interface GameData {
  appid: number;
  name: string;
  playtime_hours: number;
  image: string;
}

export default function PlayNextPage() {
  const [games, setGames] = useState<GameData[]>([]);
  const [selectedGame, setSelectedGame] = useState<GameData | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/games")
      .then(r => r.json())
      .then(data => { setGames(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const spin = () => {
    if (isSpinning || games.length === 0) return;
    setIsSpinning(true);
    setSelectedGame(null);
    const newRotation = rotation + 1440 + Math.random() * 720;
    setRotation(newRotation);
    setTimeout(() => {
      setSelectedGame(games[Math.floor(Math.random() * games.length)]);
      setIsSpinning(false);
    }, 4200);
  };

  const quickPick = () => {
    if (games.length === 0) return;
    setSelectedGame(games[Math.floor(Math.random() * games.length)]);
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
      <div className="mb-8">
        <h2 className="text-[28px] font-bold tracking-tight flex items-center gap-2">
          <Dice5 className="w-7 h-7 text-gaming-purple" /> Play Next
        </h2>
        <p className="text-muted-foreground text-sm mt-1">Can&apos;t decide? {games.length} games in your library. Let fate decide.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Wheel */}
        <Card className="border-border bg-card text-center">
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
                disabled={isSpinning}
                size="lg"
                className="px-10 text-base bg-gradient-to-r from-gaming-blue to-gaming-cyan hover:opacity-90 text-white disabled:opacity-50"
              >
                {isSpinning ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Spinning...</> : <><Dice5 className="w-4 h-4 mr-2" /> SPIN!</>}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        <div className="flex flex-col gap-5">
          <Card className="border-border bg-card flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gaming-yellow" />
                The Chosen One
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedGame ? (
                <div className="animate-in text-center py-4">
                  <img
                    src={selectedGame.image}
                    alt={selectedGame.name}
                    className="w-full max-w-[300px] mx-auto rounded-md mb-4 shadow-lg"
                  />
                  <div className="text-[22px] font-bold mb-2">{selectedGame.name}</div>
                  <div className="text-muted-foreground text-sm">{selectedGame.playtime_hours}h played</div>
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground">
                  <Dice5 className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm">Spin the wheel or quick pick!</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="w-4 h-4 text-gaming-cyan" />
                Quick Pick
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={quickPick} className="w-full border-border hover:bg-accent">
                <Zap className="w-4 h-4 mr-2" />
                Pick Random Game
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Library Quick List */}
      <Card className="border-border bg-card mt-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Library className="w-4 h-4 text-gaming-green" />
            Your Library ({games.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {games.slice(0, 20).map(game => (
              <div
                key={game.appid}
                className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-all duration-150 hover:bg-accent/50 ${
                  selectedGame?.appid === game.appid ? "border border-gaming-blue bg-gaming-blue/5" : "border border-transparent"
                }`}
                onClick={() => setSelectedGame(game)}
              >
                <img src={game.image} alt={game.name} className="w-16 h-[30px] object-cover rounded" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate">{game.name}</div>
                  <div className="text-[11px] text-muted-foreground">{game.playtime_hours}h</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
