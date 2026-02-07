"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, Dice5, BarChart3, Trophy, Gamepad2, Settings, Menu, X, Sparkles, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "MAIN", items: [
    { href: "/", icon: Home, name: "Dashboard" },
    { href: "/play-next", icon: Dice5, name: "Play Next" },
    { href: "/deals", icon: TrendingDown, name: "Deals" },
  ]},
  { label: "ANALYTICS", items: [
    { href: "/stats", icon: BarChart3, name: "Stats" },
    { href: "/achievements", icon: Trophy, name: "Achievements" },
    { href: "/wrapped", icon: Sparkles, name: "Wrapped" },
  ]},
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="mobile-menu-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay */}
      <div
        className={cn("sidebar-overlay", mobileOpen && "open")}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className={cn("sidebar", mobileOpen && "open")}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gaming-blue to-gaming-cyan flex items-center justify-center">
            <Gamepad2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-gaming-blue to-gaming-cyan bg-clip-text text-transparent tracking-tight">
            Steam Companion
          </h1>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {NAV_ITEMS.map((section) => (
            <div key={section.label}>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground px-3 pt-3 pb-1.5">
                {section.label}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 relative group",
                      isActive
                        ? "bg-gaming-blue/10 text-gaming-blue"
                        : "text-sidebar-foreground hover:bg-sidebar-hover hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-gaming-blue rounded-r" />
                    )}
                    <Icon className={cn("w-[18px] h-[18px]", isActive ? "text-gaming-blue" : "text-muted-foreground group-hover:text-foreground")} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Settings className="w-3.5 h-3.5" />
            Config: .env.local
          </div>
        </div>
      </aside>
    </>
  );
}
