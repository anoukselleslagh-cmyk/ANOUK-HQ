const NAV = [
  { id: 'today',        icon: '🌤️', label: 'Today' },
  { id: 'habits',       icon: '✅', label: 'Habits' },
  { id: 'goals',        icon: '🎯', label: 'Goals' },
  { id: 'todos',        icon: '📋', label: 'To-do list' },
  { id: 'applications', icon: '💼', label: 'Applications' },
  { id: 'health',       icon: '🏃‍♀️', label: 'Health & sport' },
  { id: 'money',        icon: '💰', label: 'Money' },
  { id: 'news',         icon: '📰', label: 'News & AI' },
  { id: 'internships',  icon: '🔍', label: 'Internship radar' },
];

export default function Sidebar({ current, onNav }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Anouk's Life HQ</h1>
        <small>your personal dashboard</small>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(item => (
          <button
            key={item.id}
            className={`nav-item ${current === item.id ? 'active' : ''}`}
            onClick={() => onNav(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="text-muted text-sm">made with 💜 for Anouk</div>
      </div>
    </aside>
  );
}
