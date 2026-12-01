# Steam Companion (`my-steam-dashboard`)

A personal gaming dashboard built with Next.js that connects to the Steam Web API and CheapShark API to visualize your Steam library, stats, achievements, and live deals.

## Features

- **Dashboard (`/`)**: Profile overview, live currently-playing indicator, total games/hours, recently played games, and top 5 most played titles.
- **Play Next (`/play-next`)**: Spin-the-wheel & quick-pick randomizer with filters (All, Untouched, Under 10h, Over 10h) to help clear your backlog.
- **Steam Deals (`/deals`)**: Live Steam deals fetched from the CheapShark API, automatically tagged with whether you already own the game.
- **Gaming Stats (`/stats`)**: Playtime distribution chart, backlog rate, estimated library value, and top 15 most played games table.
- **Achievement Hunter (`/achievements`)**: Completion breakdown across your top 20 most played games, highlighting 100% Perfect Games and near-complete titles.
- **Gaming Wrapped (`/wrapped`)**: Real-time recap of your last 2 weeks, gamer tier, library exploration score, and loyalty insights.

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router) & React 19
- TypeScript
- Tailwind CSS v4 & shadcn/ui (Radix UI)
- Lucide Icons
- [Steam Web API](https://steamcommunity.com/dev) & [CheapShark API](https://apidocs.cheapshark.com/)

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/Dabeztt/my-steam-dashboard.git
cd my-steam-dashboard
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Then fill in your credentials in `.env.local`:

```env
STEAM_API_KEY=your_steam_api_key_here
STEAM_ID=your_steam_id64_here
```

- **Steam Web API Key**: Generate one at [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey).
- **SteamID64**: Find your 17-digit Steam ID (e.g. via [steamid.io](https://steamid.io/)).
- Make sure your Steam profile's **Game details** privacy setting is set to **Public**, otherwise the Steam API will return empty game/achievement data.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
