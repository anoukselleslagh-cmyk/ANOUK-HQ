import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'anouk.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Schema ─────────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS user_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    xp INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    streak INTEGER NOT NULL DEFAULT 0,
    last_active TEXT,
    daily_focus TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    priority TEXT NOT NULL DEFAULT 'normal',
    xp INTEGER NOT NULL DEFAULT 10,
    done INTEGER NOT NULL DEFAULT 0,
    url TEXT DEFAULT '',
    detail TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    xp INTEGER NOT NULL DEFAULT 10,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS habit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    UNIQUE(habit_id, date)
  );

  CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    progress INTEGER NOT NULL DEFAULT 0,
    bonus_awarded INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'applied',
    notes TEXT DEFAULT '',
    applied_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    duration INTEGER DEFAULT NULL,
    notes TEXT DEFAULT '',
    xp INTEGER NOT NULL DEFAULT 20,
    logged_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    category TEXT DEFAULT 'general',
    logged_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS seen_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    url TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'adzuna',
    posted_at TEXT,
    added_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS xp_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount INTEGER NOT NULL,
    reason TEXT NOT NULL,
    earned_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// ── Seed initial user state ─────────────────────────────────────────────────
const userExists = db.prepare('SELECT id FROM user_state WHERE id = 1').get();
if (!userExists) {
  db.prepare(`INSERT INTO user_state (id, xp, level, streak, last_active, daily_focus)
              VALUES (1, 0, 1, 0, ?, '')`).run(new Date().toISOString().slice(0, 10));
}

// ── Seed starter todos ──────────────────────────────────────────────────────
const todoCount = db.prepare('SELECT COUNT(*) as c FROM todos').get().c;
if (todoCount === 0) {
  const insertTodo = db.prepare(
    'INSERT INTO todos (text, category, priority, xp) VALUES (?, ?, ?, ?)'
  );
  const seedTodos = [
    ['Send email to Belgian Chamber Barcelona', 'career', 'urgent', 15],
    ['Cold email to Abacum', 'career', 'urgent', 15],
    ['Finish Malt profile', 'career', 'urgent', 20],
    ['Follow up on UL Solutions application', 'career', 'normal', 10],
    ['Sort out Cl@ve digital identity', 'admin', 'normal', 10],
  ];
  for (const t of seedTodos) insertTodo.run(...t);
}

// ── Seed starter habits ─────────────────────────────────────────────────────
const habitCount = db.prepare('SELECT COUNT(*) as c FROM habits').get().c;
if (habitCount === 0) {
  const insertHabit = db.prepare(
    'INSERT INTO habits (name, category, xp) VALUES (?, ?, ?)'
  );
  const seedHabits = [
    ['Morning walk or run 🏃‍♀️', 'health', 15],
    ['No phone first 30 min ☀️', 'personal', 15],
    ['Apply or send 1 email 📨', 'career', 20],
    ['Read 20 min 📖', 'learning', 10],
    ['Drink 2L water 💧', 'health', 10],
  ];
  for (const h of seedHabits) insertHabit.run(...h);
}

// ── Seed starter goals ──────────────────────────────────────────────────────
const goalCount = db.prepare('SELECT COUNT(*) as c FROM goals').get().c;
if (goalCount === 0) {
  const insertGoal = db.prepare(
    'INSERT INTO goals (title, category, progress) VALUES (?, ?, ?)'
  );
  const seedGoals = [
    ['Land a summer internship in Barcelona', 'career', 20],
    ['Get first freelance client on Malt', 'finance', 10],
    ['Run 5km without stopping', 'health', 30],
    ['Finish MiM first year strong', 'learning', 60],
    ['Feel settled and happy in Barcelona', 'personal', 50],
  ];
  for (const g of seedGoals) insertGoal.run(...g);
}

export default db;
