// Thin API client — all requests go through Vite's proxy to Express

const BASE = '/api';

async function req(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

const get  = (path)        => req('GET',    path);
const post = (path, body)  => req('POST',   path, body);
const patch= (path, body)  => req('PATCH',  path, body);
const del  = (path)        => req('DELETE', path);

export const api = {
  // User / XP
  getUser:      ()          => get('/user'),
  awardXP:      (amount, reason) => patch('/user/xp', { amount, reason }),
  updateFocus:  (focus)     => patch('/user/focus', { focus }),

  // Todos
  getTodos:     ()          => get('/todos'),
  createTodo:   (data)      => post('/todos', data),
  updateTodo:   (id, data)  => patch(`/todos/${id}`, data),
  deleteTodo:   (id)        => del(`/todos/${id}`),

  // Habits
  getHabits:    ()          => get('/habits'),
  createHabit:  (data)      => post('/habits', data),
  logHabit:     (id, date)  => post(`/habits/${id}/log`, { date }),
  deleteHabit:  (id)        => del(`/habits/${id}`),

  // Goals
  getGoals:     ()          => get('/goals'),
  createGoal:   (data)      => post('/goals', data),
  updateGoal:   (id, data)  => patch(`/goals/${id}`, data),
  deleteGoal:   (id)        => del(`/goals/${id}`),

  // Applications
  getApps:      ()          => get('/applications'),
  createApp:    (data)      => post('/applications', data),
  updateApp:    (id, data)  => patch(`/applications/${id}`, data),
  deleteApp:    (id)        => del(`/applications/${id}`),

  // Health
  getWorkouts:  ()          => get('/health/workouts'),
  logWorkout:   (data)      => post('/health/workouts', data),
  deleteWorkout:(id)        => del(`/health/workouts/${id}`),

  // Money
  getMoney:     ()          => get('/money'),
  addTransaction:(data)     => post('/money', data),
  deleteTransaction:(id)    => del(`/money/${id}`),

  // News
  getWorldNews: ()          => get('/news/world'),
  getAINews:    ()          => get('/news/ai'),

  // Internships
  getJobs:      ()          => get('/internships'),
  searchJobs:   (query)     => post('/internships/search', { query }),
  addJobTodo:   (id)        => post(`/internships/${id}/add-todo`),
};
