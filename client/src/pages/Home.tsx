import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Award,
  Bell,
  Bike,
  CalendarDays,
  Check,
  ChevronRight,
  Flame,
  Footprints,
  Goal,
  LayoutDashboard,
  Moon,
  MoreHorizontal,
  Play,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Users,
  Watch,
  Waves,
  Zap,
} from "lucide-react";
import { getQuestProgress, getXpProgress } from "@/lib/fitquest";

type NavItem = {
  label: string;
  icon: typeof LayoutDashboard;
  group?: string;
};

const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, group: "Workspace" },
  { label: "My Plan", icon: Goal, group: "Workspace" },
  { label: "Quests", icon: Target, group: "Workspace" },
  { label: "Challenges", icon: Trophy, group: "Community" },
  { label: "Campus Connect", icon: Users, group: "Community" },
  { label: "Leaderboard", icon: Award, group: "Community" },
  { label: "Analytics", icon: Activity, group: "Insights" },
];

const activityBars = [48, 68, 55, 78, 45, 86, 62];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Logo() {
  return (
    <div className="brand-lockup" aria-label="FitQuest">
      <div className="brand-mark"><span /><span /><span /></div>
      <div>
        <div className="brand-name">FITQUEST</div>
        <div className="brand-tagline">Move · Learn · Grow</div>
      </div>
    </div>
  );
}

function ProgressRing({ value, size = 148 }: { value: number; size?: number }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dash = (value / 100) * circumference;
  return (
    <div className="progress-ring" style={{ width: size, height: size }} aria-label={`${value}% complete`}>
      <svg viewBox="0 0 112 112" role="img">
        <circle className="ring-track" cx="56" cy="56" r={radius} />
        <circle className="ring-value" cx="56" cy="56" r={radius} strokeDasharray={`${dash} ${circumference}`} />
      </svg>
      <div className="ring-copy"><strong>{value}%</strong><span>complete</span></div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return <div className="toast"><Check size={16} />{message}</div>;
}

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [dark, setDark] = useState(false);
  const [logged, setLogged] = useState(false);
  const [toast, setToast] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const xp = logged ? 2_620 : 2_480;
  const questProgress = getQuestProgress(logged);
  const progressLabel = logged ? "20 / 20 min" : "14 / 20 min";
  const activeHeading = active === "Dashboard" ? "Your next quest starts now." : `${active} is ready for you.`;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const handleNav = (label: string) => {
    setActive(label);
    if (label !== "Dashboard") showToast(`${label} view selected`);
  };

  const currentDate = useMemo(() => {
    return new Intl.DateTimeFormat("en-IN", { weekday: "long", month: "short", day: "numeric" }).format(new Date(2026, 3, 21));
  }, []);

  return (
    <div className={`app-shell ${dark ? "theme-dark" : ""}`}>
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-scroll">
          {(["Workspace", "Community", "Insights"] as const).map((group) => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>
              {navItems.filter((item) => item.group === group).map(({ label, icon: Icon }) => (
                <button key={label} className={`nav-item ${active === label ? "active" : ""}`} onClick={() => handleNav(label)}>
                  <Icon size={18} strokeWidth={active === label ? 2.4 : 1.8} />
                  <span>{label}</span>
                  {label === "Quests" && <span className="nav-dot" />}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="campus-note"><ShieldCheck size={16} /><div><strong>Campus mode</strong><span>VIT · Computer Science</span></div></div>
          <button className="nav-item" onClick={() => showToast("Settings coming soon")}><Settings2 size={18} /><span>Settings</span></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><Logo /></div>
          <div className="topbar-tools">
            <button className="icon-button search-button" aria-label="Search" onClick={() => showToast("Search coming soon")}><Search size={19} /></button>
            <button className="icon-button" aria-label="Toggle theme" onClick={() => setDark((value) => !value)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => showToast("You have 3 new notifications")}><Bell size={19} /><span>3</span></button>
            <button className="profile-chip" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}>
              <div className="avatar">AS</div><div className="profile-copy"><strong>Arjun Sharma</strong><span>B.Tech CSE · 2nd Year</span></div><ChevronRight size={16} className="profile-chevron" />
            </button>
            {profileOpen && <div className="profile-menu"><strong>Arjun Sharma</strong><button onClick={() => { setDark(false); showToast("Light mode enabled"); }}>Light mode</button><button onClick={() => { setDark(true); showToast("Dark mode enabled"); }}>Dark mode</button><button onClick={() => showToast("Profile view coming soon")}>View profile</button></div>}
          </div>
        </header>

        <div className="content-wrap">
          <section className="page-intro">
            <div>
              <div className="eyebrow"><Sun size={16} /> {currentDate}</div>
              <h1>Good morning, Arjun</h1>
              <p>{activeHeading}</p>
            </div>
            <button className="outline-button" onClick={() => showToast("Your wellness plan is up to date")}><Sparkles size={16} /> Ask FitQuest AI</button>
          </section>

          <section className="stats-grid" aria-label="Fitness summary">
            <article className="card xp-card">
              <div className="xp-illustration"><Zap size={18} fill="currentColor" /></div>
              <div className="card-kicker light-text">LEVEL 12</div>
              <div className="xp-number">{xp.toLocaleString()} <span>/ 3,000 XP</span></div>
              <div className="xp-bar"><span style={{ width: `${getXpProgress(xp)}%` }} /></div>
              <div className="xp-meta"><span>Current level</span><span>{logged ? "380 XP to go" : "520 XP to go"}</span></div>
            </article>
            <article className="card streak-card">
              <div className="card-heading"><div className="icon-tile mint"><Flame size={19} /></div><div><h3>14-day streak</h3><span>Keep it going!</span></div><ChevronRight size={18} className="muted-icon" /></div>
              <div className="streak-days">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <div className={index < 6 ? "streak-day done" : "streak-day"} key={`${day}-${index}`}><span>{index < 6 ? <Check size={12} /> : "14"}</span><small>{day}</small></div>)}</div>
            </article>
            <article className="card quick-card">
              <div className="quick-icon"><Watch size={21} /></div>
              <div><span className="card-kicker">CONNECTED</span><h3>Wearable synced</h3><p>Last updated 8 min ago</p></div>
              <button className="mini-action" onClick={() => showToast("Fitbit data refreshed")}><ArrowUpRight size={16} /></button>
            </article>
          </section>

          <section className="dashboard-grid">
            <article className="card quest-card">
              <div className="section-header"><div><div className="section-title"><Target size={18} /> Daily quest</div><span className="section-subtitle">A small win for a stronger day</span></div><button className="more-button" aria-label="More quest options" onClick={() => showToast("Quest options coming soon")}><MoreHorizontal size={20} /></button></div>
              <div className="quest-body"><div className="quest-copy"><h2>Complete a 20 min walk</h2><p>Get your steps in, boost your mood, and earn extra XP.</p><button className={`primary-button ${logged ? "complete" : ""}`} onClick={() => { setLogged(true); showToast("Quest complete. +140 XP earned"); }}>{logged ? <><Check size={17} /> Quest complete</> : <><Play size={16} fill="currentColor" /> Log activity</>}<ChevronRight size={17} /></button></div><ProgressRing value={questProgress} /></div>
              <div className="quest-foot"><span><Footprints size={16} /> {progressLabel}</span><span><Zap size={15} /> {logged ? "+140" : "+120"} XP reward</span></div>
            </article>

            <article className="card chart-card">
              <div className="section-header"><div><div className="section-title"><Activity size={18} /> Weekly activity</div><span className="section-subtitle">Minutes active · This week</span></div><button className="select-button" onClick={() => showToast("Date range selector coming soon")}>This week <ChevronRight size={14} /></button></div>
              <div className="bar-chart">{activityBars.map((height, index) => <div className="bar-column" key={days[index]}><div className={`bar ${index === 5 ? "highlight" : ""}`} style={{ height: `${height}%` }}><span>{height}</span></div><small>{days[index]}</small></div>)}</div>
              <div className="metric-strip"><div><strong>4,230</strong><span><Footprints size={14} /> steps</span></div><div><strong>320</strong><span><Flame size={14} /> active mins</span></div><div><strong>{logged ? "1,380" : "1,240"}</strong><span><Zap size={14} /> XP earned</span></div></div>
            </article>

            <article className="card ranking-card">
              <div className="section-header"><div><div className="section-title"><Trophy size={18} /> Campus ranking</div><span className="section-subtitle">Your position this week</span></div><button className="more-button" onClick={() => handleNav("Leaderboard")}><ChevronRight size={18} /></button></div>
              <div className="ranking-number">#3 <span>/ 128</span></div><div className="ranking-change"><ArrowUpRight size={17} /> <strong>+2 places</strong> from last week</div>
              <div className="department-title">Department breakdown</div>
              {[['Computer Science', 68, 'violet'], ['Electronics & Comm.', 52, 'coral'], ['Mechanical Engg.', 41, 'mint'], ['Others', 28, 'slate']].map(([name, value, tone]) => <div className="dept-row" key={name as string}><div><span>{name}</span><strong>{value}%</strong></div><div className={`dept-bar ${tone}`}><span style={{ width: `${value}%` }} /></div></div>)}
            </article>

            <article className="card event-card"><div className="event-art"><div className="sun-disc" /><Bike size={46} /></div><div className="event-content"><div className="section-title"><CalendarDays size={18} /> Upcoming event</div><h3>Sunrise Run</h3><p><span><Waves size={14} /> Main Ground</span><span><CalendarDays size={14} /> Tomorrow, 6:30 AM</span></p></div><button className="outline-button small" onClick={() => showToast("Event details opened")}>View details <ChevronRight size={15} /></button></article>

            <article className="card badges-card"><div className="section-header"><div><div className="section-title"><Award size={18} /> Your badges</div><span className="section-subtitle">5 of 12 unlocked</span></div><button className="link-button" onClick={() => handleNav("Challenges")}>View all</button></div><div className="badges-row">{[[Footprints, "Step Master", "5K steps in a day", "violet"], [Flame, "Consistent", "14-day streak", "coral"], [Sparkles, "Wellness Pro", "3 quests done", "mint"], [Users, "Campus Connect", "Join a community", "blue"]].map(([Icon, title, detail, tone]) => { const BadgeIcon = Icon as typeof Footprints; return <div className="badge-item" key={title as string}><div className={`badge-icon ${tone}`}><BadgeIcon size={20} /></div><strong>{title as string}</strong><span>{detail as string}</span></div> })}<div className="badge-item"><div className="badge-icon more-badge">+7</div><strong>More</strong><span>to discover</span></div></div></article>
          </section>
        </div>
      </main>

      <nav className="bottom-nav" aria-label="Mobile navigation">{navItems.slice(0, 5).map(({ label, icon: Icon }) => <button className={active === label ? "active" : ""} key={label} onClick={() => handleNav(label)}><Icon size={20} /><span>{label === "Campus Connect" ? "Connect" : label === "Dashboard" ? "Home" : label}</span></button>)}</nav>
      <button className="floating-ai" onClick={() => showToast("AI coach: Try a 10-minute stretch after class") }><Sparkles size={17} /><span>Ask FitQuest AI</span></button>
      {toast && <Toast message={toast} />}
    </div>
  );
}
