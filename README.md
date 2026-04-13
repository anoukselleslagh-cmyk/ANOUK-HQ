# Anouk's Life HQ

A personal life dashboard — habits, goals, to-dos, job applications, health tracking, money, news, and an internship radar, all in one bright pastel app.

## Quick start

### 1. Install dependencies

```bash
npm install            # root (concurrently)
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Add your API keys

Copy the `.env` file and fill in your keys:

```
NEWS_API_KEY=xxxxxxxxxxxx
ADZUNA_APP_ID=xxxxxxxxxxxx
ADZUNA_APP_KEY=xxxxxxxxxxxx
```

**Where to get them:**

| Key | How to get it |
|-----|--------------|
| `NEWS_API_KEY` | Sign up free at [newsapi.org/register](https://newsapi.org/register) — takes 2 minutes. Free tier gives 100 req/day. |
| `ADZUNA_APP_ID` + `ADZUNA_APP_KEY` | Sign up free at [developer.adzuna.com/signup](https://developer.adzuna.com/signup). You'll get both values immediately after registration. |

The app works without these keys — news sections will show a friendly error and the internship radar will return no results, but everything else is fully functional.

### 3. Run the app

```bash
npm run dev
```

This starts:
- **Backend** on `http://localhost:3001` (Express + SQLite)
- **Frontend** on `http://localhost:5173` (React + Vite)

Open `http://localhost:5173` in your browser.

---

## Features

| Section | What it does |
|---------|-------------|
| **Today** | Daily focus, stat cards, urgent to-dos, today's habits |
| **Habits** | 7-day grid, add custom habits with category + XP |
| **Goals** | Drag a progress slider 0–100%, colour-coded bars, 50 XP bonus at 100% |
| **To-do list** | Urgent/normal/done split, XP per task, category + priority |
| **Applications** | Track job apps with status (applied → interview → offer), XP on milestones |
| **Health & sport** | Log workouts, weekly count vs target of 4 |
| **Money** | Income/expense log, running balance |
| **News & AI** | World news via NewsAPI · AI/tech from Hacker News (no key needed for HN) |
| **Internship radar** | Scans Adzuna + HN every 6h, auto-creates to-dos, manual search |

## Gamification

- XP bar at the top of every page
- Level up every 100 XP
- Daily streak counter (open the app each day to maintain it)
- Toast notifications when you earn XP
- +30 XP for an interview, +100 XP for an offer
- +50 XP bonus when a goal reaches 100%

## Tech stack

```
root/
├── client/          React 19 + Vite 8
│   └── src/
│       ├── pages/   One file per section
│       ├── components/
│       └── api.js   Thin fetch wrapper
└── server/          Express 4 + better-sqlite3
    ├── routes/      One file per resource
    ├── db.js        Schema + seeding
    └── index.js     App entry + cron
```

- **Database**: SQLite file at `server/anouk.db` (auto-created on first run)
- **Internship polling**: node-cron runs every 6 hours
- **News refresh**: auto-refreshes in the browser every 30 minutes

## Data persistence

All data is stored in `server/anouk.db`. To back it up, just copy that file. To reset everything, delete it and restart the server.
