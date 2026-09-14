import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Award,
  Bell,
  Bike,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronRight,
  Flame,
  Footprints,
  Globe2,
  Goal,
  HeartPulse,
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
  Timer,
  Trophy,
  Users,
  Watch,
  Waves,
  Zap,
} from "lucide-react";
import { getQuestProgress, getXpProgress } from "@/lib/fitquest";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";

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

function getRank(level: number) {
  if (level <= 5) return { name: "Rookie", icon: "♙", asset: "" };
  if (level <= 10) return { name: "Beginner", icon: "✦", asset: "/manus-storage/beginner_4d246630.png" };
  if (level <= 15) return { name: "Gold", icon: "★", asset: "/manus-storage/gold_f2742423.png" };
  if (level <= 20) return { name: "Diamond", icon: "◆", asset: "/manus-storage/diamond_3cdf4df3.png" };
  if (level <= 25) return { name: "Disciplined", icon: "⚔", asset: "/manus-storage/disciplined_128ac959.png" };
  if (level <= 35) return { name: "King", icon: "♛", asset: "/manus-storage/king_b6e62b1d.png" };
  return { name: "Emperor", icon: "♕", asset: "/manus-storage/emperor_c5310e87.png" };
}

const rankTiers = [
  { name: "Rookie", levels: "1–5", icon: "♙", asset: "", achieved: 92 },
  { name: "Beginner", levels: "6–10", icon: "✦", asset: "/manus-storage/beginner_4d246630.png", achieved: 71 },
  { name: "Gold", levels: "11–15", icon: "★", asset: "/manus-storage/gold_f2742423.png", achieved: 45 },
  { name: "Diamond", levels: "16–20", icon: "◆", asset: "/manus-storage/diamond_3cdf4df3.png", achieved: 28 },
  { name: "Disciplined", levels: "21–25", icon: "⚔", asset: "/manus-storage/disciplined_128ac959.png", achieved: 16 },
  { name: "King", levels: "30–35", icon: "♛", asset: "/manus-storage/king_b6e62b1d.png", achieved: 7 },
  { name: "Emperor", levels: "35–40", icon: "♕", asset: "/manus-storage/emperor_c5310e87.png", achieved: 2 },
];

function RankEmblem({ asset, fallback, large = false }: { asset: string; fallback: string; large?: boolean }) {
  return asset ? <img className={`rank-emblem ${large ? "large" : ""}`} src={asset} alt="Rank emblem" /> : <span className={`rank-symbol ${large ? "large" : ""}`}>{fallback}</span>;
}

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

function RankProgressView({ level, rank }: { level: number; rank: { name: string; icon: string; asset: string } }) {
  return <section className="feature-view rank-page"><div className="feature-header"><div><div className="eyebrow"><Award size={15} /> Rank progress</div><h2>{rank.name} · Level {level}</h2><p>Track every promotion, requirement, and community achievement.</p></div></div><div className="rank-progress-hero card"><RankEmblem asset={rank.asset} fallback={rank.icon} large /><div><span className="card-kicker">CURRENT RANK</span><h3>{rank.name}</h3><p>Keep earning verified XP to unlock the next emblem.</p></div><div className="rank-hero-progress"><strong>{Math.min(100, (level / 40) * 100).toFixed(0)}%</strong><span>overall journey</span></div></div><div className="rank-list">{rankTiers.map((tier) => { const achieved = level >= Number(tier.levels.split("–")[0]); return <article className={`card rank-row ${achieved ? "achieved" : "locked"}`} key={tier.name}><RankEmblem asset={tier.asset} fallback={tier.icon} /><div className="rank-row-copy"><h3>{tier.name} {achieved && <Check size={15} />}</h3><p>Levels {tier.levels} · Achieved by {tier.achieved}% of users</p><div className="rank-mini-bar"><span style={{ width: `${tier.achieved}%` }} /></div></div><span className="rank-state">{achieved ? "Achieved" : "Locked"}</span></article>; })}</div></section>;
}

function AdultDashboard({ onToast, onDetails }: { onToast: (message: string) => void; onDetails: (message: string) => void }) {
  return <>
    <section className="adult-summary-grid">
      <article className="card adult-goal-card"><div className="section-title"><Goal size={18} /> Weekly goal</div><div className="adult-goal-body"><ProgressRing value={68} size={142} /><div><h2>136 / 200 min</h2><p>64 minutes left this week. You are building a sustainable rhythm.</p><button className="primary-button" onClick={() => onToast("Workout plan opened")}><Play size={15} fill="currentColor" /> Start a workout <ChevronRight size={16} /></button></div></div></article>
      <article className="card adult-stat-card"><div className="icon-tile mint"><HeartPulse size={20} /></div><span className="card-kicker">ACTIVE MINUTES</span><strong>136</strong><p>+18% vs last week</p><div className="mini-line"><span style={{ width: "72%" }} /></div></article>
      <article className="card adult-stat-card"><div className="icon-tile violet-tile"><Timer size={20} /></div><span className="card-kicker">WORKOUTS</span><strong>4</strong><p>2 sessions remaining</p><div className="mini-line coral-line"><span style={{ width: "58%" }} /></div></article>
    </section>
    <section className="adult-grid">
      <article className="card adult-chart-card"><div className="section-header"><div><div className="section-title"><Activity size={18} /> Progress trend</div><span className="section-subtitle">Active minutes · Last 7 days</span></div><button className="select-button" onClick={() => onToast("Showing this week's active minutes")}>This week <ChevronRight size={14} /></button></div><div className="adult-chart"><div className="chart-grid-lines"><i /><i /><i /><i /></div><svg viewBox="0 0 520 150" preserveAspectRatio="none" role="img" aria-label="Weekly active minutes trend"><path d="M0 117 C45 104 64 112 105 82 S161 68 198 86 S249 106 286 64 S341 75 374 46 S432 70 462 32 S499 51 520 22" fill="none" stroke="var(--violet)" strokeWidth="4" strokeLinecap="round" /><path d="M0 117 C45 104 64 112 105 82 S161 68 198 86 S249 106 286 64 S341 75 374 46 S432 70 462 32 S499 51 520 22 L520 150 L0 150 Z" fill="url(#adultGradient)" opacity=".16" /><defs><linearGradient id="adultGradient" x1="0" x2="0" y1="0" y2="1"><stop stopColor="var(--violet)" /><stop offset="1" stopColor="var(--violet)" stopOpacity="0" /></linearGradient></defs></svg></div><div className="chart-axis"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></article>
      <article className="card recommendation-card"><div className="section-title"><Sparkles size={18} /> Adaptive recommendation</div><div className="recommendation-icon"><HeartPulse size={22} /></div><h3>Low-impact strength</h3><p>20 min · Beginner friendly · No equipment</p><button className="outline-button small" onClick={() => onDetails("Low-impact strength: 20 minutes of squats, wall push-ups, and mobility. Rest 60 seconds between rounds.")}>View workout <ChevronRight size={14} /></button></article>
      <article className="card adult-calendar-card"><div className="section-header"><div><div className="section-title"><CalendarCheck2 size={18} /> Activity calendar</div><span className="section-subtitle">April 2026</span></div><button className="link-button" onClick={() => onDetails("April activity calendar: active days are verified workouts and movement sessions.")}>View all</button></div><div className="calendar-grid">{["M","T","W","T","F","S","S"].map((day, i) => <span className="calendar-day-label" key={`${day}-${i}`}>{day}</span>)}{Array.from({ length: 28 }, (_, i) => <span key={i} className={`calendar-day ${[1, 2, 5, 7, 8, 10, 14, 15, 18, 22, 24].includes(i) ? "active" : ""}`}>{i + 1}</span>)}</div></article>
      <article className="card reminder-card"><div className="section-title"><Bell size={18} /> Reminders</div><div className="reminder-row"><div><strong>Evening mobility</strong><span>Today · 7:30 PM</span></div><button className="toggle-on" onClick={() => onToast("Reminder updated")}>On</button></div><div className="reminder-row"><div><strong>Weekly progress review</strong><span>Sunday · 10:00 AM</span></div><button className="toggle-on" onClick={() => onToast("Reminder updated")}>On</button></div></article>
    </section>
  </>;
}

function AuthScreen({ loading }: { loading: boolean }) {
  return <main className="animated-auth"><div className="auth-aurora auth-aurora-one" /><div className="auth-aurora auth-aurora-two" /><div className="auth-aurora auth-aurora-three" /><div className="auth-orbit auth-orbit-one" /><div className="auth-orbit auth-orbit-two" /><div className="auth-particles" /> <div className="animated-auth-content"><header><Logo /></header><div className="animated-auth-main"><section className="animated-auth-copy"><span className="auth-badge"><span /> Campus Wellness Platform</span><h1>Move.<br /><em>Track.</em><br />Grow.</h1><p>Turn your everyday movement into your next quest.</p><div className="auth-stats"><div><strong>12K+</strong><span>Active Students</span></div><div><strong>340+</strong><span>Daily Quests</span></div><div><strong>98%</strong><span>Completion Rate</span></div></div></section><section className="animated-auth-card"><div className="auth-card-logo"><Logo /></div><span className="auth-card-kicker"><Sparkles size={13} /> Campus Wellness Platform</span><h2>Turn fitness into your next quest.</h2><p>Move, complete challenges, earn XP, and connect with your campus.</p><button className="auth-continue" onClick={() => startLogin()} disabled={loading}>{loading ? "Checking session…" : "Continue to FitQuest"}<ChevronRight size={18} /></button><div className="auth-note"><ShieldCheck size={14} /> Secure sign-in. Your activity stays private.</div></section></div><footer>App &amp; website is still in progress</footer></div></main>;
}

function AuthenticatedHome({ user, onLogout }: { user: { name?: string | null; email?: string | null }; onLogout: () => void }) {
  const [active, setActive] = useState("Dashboard");
  const [mode, setMode] = useState<"campus" | "adult">("campus");
  const [dark, setDark] = useState(false);
  const [logged, setLogged] = useState(false);
  const [simulatedSteps, setSimulatedSteps] = useState(0);
  const [simulatedMinutes, setSimulatedMinutes] = useState(0);
  const [toast, setToast] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [details, setDetails] = useState<string | null>(null);
  const [streakOpen, setStreakOpen] = useState(false);
  const [questMenuOpen, setQuestMenuOpen] = useState(false);
  const [dailyQuests, setDailyQuests] = useState(["10 min warm-up", "Complete your walk", "Drink a recovery glass", "Log how you feel"]);
  const [dailyDone, setDailyDone] = useState<boolean[]>([false, false, false, false]);
  const [newQuest, setNewQuest] = useState("");
  const [range, setRange] = useState<"This week" | "Last week">("This week");
  const [now, setNow] = useState(() => new Date());
  const isAdult = mode === "adult";
  const visibleNavItems = isAdult ? navItems.filter((item) => !["Challenges", "Campus Connect", "Leaderboard"].includes(item.label)) : navItems;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const utils = trpc.useUtils();
  const { data: dashboardProgress } = trpc.dashboard.progress.useQuery();
  const simulatorMutation = trpc.activities.simulate.useMutation({
    onSuccess: (result, input) => {
      if (input.type === "STEPS") setSimulatedSteps((value) => value + (input.value ?? 1000));
      if (input.type === "RUN") setSimulatedMinutes((value) => value + (input.value ?? 30));
      if (input.type === "RUN") setLogged(true);
      void utils.activities.list.invalidate();
      void utils.dashboard.progress.invalidate();
      showToast(`${input.type === "STEPS" ? "+1,000 steps" : input.type === "RUN" ? (input.value === 12.5 ? "+50 XP log progress" : `+${input.value ?? 30} min run`) : "+10 XP checklist task"} · Level ${result.level}`);
    },
    onError: (error) => showToast(error.message),
  });
  const aiMutation = trpc.ai.chat.useMutation({
    onSuccess: (result) => setAiReply(result.reply),
    onError: (error) => setAiReply(error.message),
  });

  const xp = dashboardProgress?.xpTotal ?? 0;
  const level = dashboardProgress?.level ?? Math.max(1, Math.floor(xp / 3000) + 1);
  const levelXp = xp % 3000;
  const xpToNextLevel = 3000 - levelXp;
  const rank = getRank(level);
  const campusRank = Math.max(1, 128 - level * 4);
  const dailyPercent = dailyQuests.length ? Math.round((dailyDone.filter(Boolean).length / dailyQuests.length) * 100) : 0;
  const questProgress = dashboardProgress?.questProgress ?? getQuestProgress(logged);
  const progressLabel = questProgress >= 100 ? "20 / 20 min" : "14 / 20 min";
  const activeHeading = active === "Dashboard" ? "Your next quest starts now." : `${active} is ready for you.`;

  const runSimulation = (type: "STEPS" | "RUN" | "HEART_RATE_SPIKE", value?: number) => {
    if (simulatorMutation.isPending) return;
    simulatorMutation.mutate({ type, value });
  };

  const askAi = () => {
    const message = aiInput.trim();
    if (!message || aiMutation.isPending) return;
    setAiReply("");
    aiMutation.mutate({ message });
  };

  const handleNav = (label: string) => {
    setActive(label);
    if (label !== "Dashboard") showToast(`${label} view selected`);
  };

  const switchMode = (nextMode: "campus" | "adult") => {
    setMode(nextMode);
    setActive("Dashboard");
    setProfileOpen(false);
    showToast(nextMode === "adult" ? "Adult Fitness mode enabled" : "Campus FitQuest mode enabled");
  };

  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 30_000); return () => window.clearInterval(timer); }, []);
  const currentDate = useMemo(() => new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(now), [now]);
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";
  const quote = now.getDate() % 2 ? "Small steps today become strength tomorrow." : "Consistency beats intensity when you keep showing up.";

    return (
    <div className={`app-shell ${dark ? "theme-dark" : ""}`}>
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-scroll">
          {(["Workspace", "Community", "Insights"] as const).map((group) => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>
              {visibleNavItems.filter((item) => item.group === group).map(({ label, icon: Icon }) => (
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
          <div className="campus-note"><ShieldCheck size={16} /><div><strong>Campus mode</strong><span>{dashboardProgress?.institution || "Add your institution in Profile"}</span></div></div>
          <button className="nav-item" onClick={() => handleNav("Settings")}><Settings2 size={18} /><span>Settings</span></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><Logo /></div>
          <div className="topbar-tools">
            <button className="icon-button search-button" aria-label="Search" onClick={() => setSearchOpen((value) => !value)}><Search size={19} /></button>
            <button className="icon-button" aria-label="Toggle theme" onClick={() => setDark((value) => !value)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotificationsOpen((value) => !value)}><Bell size={19} /><span>3</span></button>
            <button className="profile-chip" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}>
              <div className="avatar">{dashboardProgress?.photoUrl ? <img src={dashboardProgress.photoUrl} alt="Profile" /> : (user.name ?? "F").slice(0, 2).toUpperCase()}</div><div className="profile-copy"><strong>{user.name ?? "FitQuest user"}</strong><span>{user.email ?? "Account profile"}</span></div><ChevronRight size={16} className="profile-chevron" />
            </button>
            {notificationsOpen && <div className="popover-panel notifications-panel"><strong>Notifications</strong><button onClick={() => setDetails("New campus quest: Sunrise Run is open for registration.")}>New campus quest <small>now</small></button><button onClick={() => setDetails(`Rank promotion: you are ${rank.name}.`)}>Rank promotion <small>1h</small></button><button onClick={() => setDetails("Marathon weekend starts Saturday at Main Ground.")}>Marathon weekend <small>3h</small></button><button onClick={() => setDetails("Arjun Mehta reached Gold rank.")}>Friend promotion <small>5h</small></button></div>}
            {searchOpen && <div className="popover-panel search-panel"><input autoFocus value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search friends by username" /><button onClick={() => setDetails("Arjun Mehta · Gold rank · Level 14 · VIT")}>@arjun_mehta <small>Gold · L14</small></button><button onClick={() => setDetails("Sana Patel · Diamond rank · Level 18 · VIT")}>@sana_moves <small>Diamond · L18</small></button></div>}
            {profileOpen && <div className="profile-menu"><strong>{user.name ?? "FitQuest user"}</strong><div className="mode-switch"><span>Experience</span><button className={mode === "campus" ? "selected" : ""} onClick={() => switchMode("campus")}>Campus FitQuest</button><button className={mode === "adult" ? "selected" : ""} onClick={() => switchMode("adult")}>Adult Fitness</button></div><button onClick={() => { setDark(false); showToast("Light mode enabled"); }}>Light mode</button><button onClick={() => { setDark(true); showToast("Dark mode enabled"); }}>Dark mode</button><button onClick={() => { setProfileOpen(false); setActive("Profile"); }}>View profile</button><button onClick={onLogout}>Log out</button></div>}
          </div>
        </header>

        <div className="content-wrap">
          <section className="page-intro">
            <div>
              <div className="eyebrow"><Sun size={16} /> {currentDate}</div>
              <h1>{isAdult ? `A stronger day, ${user.name ?? "there"}` : `${greeting}, ${user.name ?? "there"}`}</h1>
              <p>{activeHeading}</p><p className="motivation-quote">“{quote}”</p>
            </div>
            <div className="intro-actions"><span className={`mode-pill ${isAdult ? "adult" : "campus"}`}>{isAdult ? "Adult Fitness" : "Campus FitQuest"}</span><button className="outline-button" onClick={() => setAiOpen(true)}><Sparkles size={16} /> Ask FitQuest AI</button></div>
          </section>

          {active === "Dashboard" ? (isAdult ? <AdultDashboard onToast={showToast} onDetails={setDetails} /> : <>
          <section className="stats-grid" aria-label="Fitness summary">
            <article className="card xp-card">
              <div className="xp-illustration"><Zap size={18} fill="currentColor" /></div>
              <div className="card-kicker light-text">LEVEL {level}</div>
              <div className="xp-number">{levelXp.toLocaleString()} <span>/ 3,000 XP</span></div>
              <div className="xp-bar"><span style={{ width: `${getXpProgress(levelXp)}%` }} /></div>
              <div className="xp-meta"><span>Level {level} progress</span><span>{xpToNextLevel.toLocaleString()} XP to go</span></div>
            </article>
            <article className="card rank-badge-card" onClick={() => setActive("Rank Progress")}><RankEmblem asset={rank.asset} fallback={rank.icon} /><div className="rank-card-copy"><span className="card-kicker">CURRENT RANK</span><h3>{rank.name}</h3><p>Level {level} · View rank path</p></div><ChevronRight size={18} /></article>
            <article className="card streak-card" onClick={() => setStreakOpen((value) => !value)}>
              <div className="card-heading"><div className="icon-tile mint"><Flame size={19} /></div><div><h3>{dashboardProgress?.streak ?? 0}-day streak</h3><span>Keep it going!</span></div><ChevronRight size={18} className="muted-icon" /></div>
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
              <div className="section-header"><div><div className="section-title"><Target size={18} /> Daily quest</div><span className="section-subtitle">Tap the check to manage today's checklist</span></div><button className="checklist-trigger" aria-label="Open daily checklist" onClick={() => setQuestMenuOpen((value) => !value)}><Check size={20} /></button>{questMenuOpen && <div className="mini-popover checklist-popover"><strong>Daily checklist</strong>{dailyQuests.map((quest, index) => <button className={dailyDone[index] ? "checked" : ""} key={`${quest}-${index}`} onClick={() => setDailyDone((items) => items.map((done, itemIndex) => itemIndex === index ? !done : done))}>{dailyDone[index] ? "✓" : "○"} {quest}</button>)}<div className="checklist-add"><input value={newQuest} onChange={(event) => setNewQuest(event.target.value)} placeholder="Add a daily quest" /><button aria-label="Add daily quest" onClick={() => { if (!newQuest.trim()) return; setDailyQuests((items) => [...items, newQuest.trim()]); setDailyDone((items) => [...items, false]); setNewQuest(""); }}>+</button></div><div className="completion-pie" style={{ background: `conic-gradient(var(--violet) ${dailyPercent}%, var(--surface-2) 0)` }}><span>{dailyPercent}%</span></div><small>{dailyDone.filter(Boolean).length} of {dailyQuests.length} complete</small></div>}</div>
              <div className="quest-body checklist-body"><div className="quest-copy"><h2>Daily checklist</h2><div className="inline-checklist">{dailyQuests.map((quest, index) => <button className={dailyDone[index] ? "checked" : ""} key={`${quest}-inline`} onClick={() => setDailyDone((items) => items.map((done, itemIndex) => itemIndex === index ? !done : done))}><span>{dailyDone[index] ? <Check size={14} /> : <span className="empty-check" />}</span>{quest}</button>)}<div className="inline-add"><input value={newQuest} onChange={(event) => setNewQuest(event.target.value)} placeholder="Add daily quest" /><button onClick={() => { if (!newQuest.trim()) return; setDailyQuests((items) => [...items, newQuest.trim()]); setDailyDone((items) => [...items, false]); setNewQuest(""); }} aria-label="Add daily quest">+</button></div></div></div><ProgressRing value={dailyPercent} size={190} /></div>
              <div className="quest-foot"><span><Check size={16} /> {dailyDone.filter(Boolean).length} / {dailyQuests.length} complete</span><span><Zap size={15} /> {dailyPercent === 100 ? "Daily goal complete" : "Keep going"}</span></div>
            </article>

            <article className="card chart-card">
              <div className="section-header"><div><div className="section-title"><Activity size={18} /> Weekly activity</div><span className="section-subtitle">Minutes active · {range}</span></div><button className="select-button" onClick={() => setRange(range === "This week" ? "Last week" : "This week")}>{range} <ChevronRight size={14} /></button></div>
              <div className="bar-chart">{activityBars.map((height, index) => <div className="bar-column" key={days[index]}><div className={`bar ${index === 5 ? "highlight" : ""}`} style={{ height: `${height}%` }}><span>{height}</span></div><small>{days[index]}</small></div>)}</div>
              <div className="metric-strip"><div><strong>{(dashboardProgress?.stepsTotal ?? 0).toLocaleString()}</strong><span><Footprints size={14} /> steps</span></div><div><strong>{dashboardProgress?.activeMinutes ?? 0}</strong><span><Flame size={14} /> active mins</span></div><div><strong>{xp.toLocaleString()}</strong><span><Zap size={14} /> XP earned</span></div></div>
            </article>

            <article className="card ranking-card">
              <div className="section-header"><div><div className="section-title"><Trophy size={18} /> Campus ranking</div><span className="section-subtitle">Your position this week</span></div><button className="more-button" onClick={() => handleNav("Leaderboard")}><ChevronRight size={18} /></button></div>
              <div className="ranking-number">#{campusRank} <span>/ 128</span></div><div className="ranking-change"><ArrowUpRight size={17} /> <strong>Level {level} impact</strong> on campus rank</div>
              <div className="department-title">Department breakdown</div>
              {[['Computer Science', 68, 'violet'], ['Electronics & Comm.', 52, 'coral'], ['Mechanical Engg.', 41, 'mint'], ['Others', 28, 'slate']].map(([name, value, tone]) => <div className="dept-row" key={name as string}><div><span>{name}</span><strong>{value}%</strong></div><div className={`dept-bar ${tone}`}><span style={{ width: `${value}%` }} /></div></div>)}
            </article>

            <article className="card event-card"><div className="event-art"><div className="sun-disc" /><Bike size={46} /></div><div className="event-content"><div className="section-title"><CalendarDays size={18} /> Upcoming event</div><h3>Sunrise Run</h3><p><span><Waves size={14} /> Main Ground</span><span><CalendarDays size={14} /> Tomorrow, 6:30 AM</span></p></div><button className="outline-button small" onClick={() => setDetails("Sunrise Run · 5 km community run at Main Ground. Check-in opens at 6:00 AM. Participants earn 80 XP and the Sunrise badge.")}>View details <ChevronRight size={15} /></button></article>

            <article className="card badges-card"><div className="section-header"><div><div className="section-title"><Award size={18} /> Your badges</div><span className="section-subtitle">5 of 12 unlocked</span></div><button className="link-button" onClick={() => handleNav("Challenges")}>View all</button></div><div className="badges-row">{[[Footprints, "Step Master", "5K steps in a day", "violet"], [Flame, "Consistent", "14-day streak", "coral"], [Sparkles, "Wellness Pro", "3 quests done", "mint"], [Users, "Campus Connect", "Join a community", "blue"]].map(([Icon, title, detail, tone]) => { const BadgeIcon = Icon as typeof Footprints; return <div className="badge-item" key={title as string}><div className={`badge-icon ${tone}`}><BadgeIcon size={20} /></div><strong>{title as string}</strong><span>{detail as string}</span></div> })}<div className="badge-item"><div className="badge-icon more-badge">+7</div><strong>More</strong><span>to discover</span></div></div></article>
            <article className="card simulator-card"><div><div className="section-title"><Watch size={18} /> Wearable simulator <span className="demo-label">DEMO SIMULATION</span></div><span className="section-subtitle">Validated server-side. Same activity service as real integrations.</span></div><div className="simulator-actions"><button disabled={simulatorMutation.isPending} onClick={() => runSimulation("STEPS", 1000)}>+1,000 Steps</button><button disabled={simulatorMutation.isPending} onClick={() => runSimulation("RUN", 30)}>+30 Min Run</button><button disabled={simulatorMutation.isPending} onClick={() => runSimulation("HEART_RATE_SPIKE", 165)}>Heart Rate Spike</button></div><div className="simulator-metrics"><span><Footprints size={15} /> {simulatedSteps.toLocaleString()} synced steps</span><span><Timer size={15} /> {simulatedMinutes} synced min</span><span><HeartPulse size={15} /> {simulatorMutation.isPending ? "Syncing…" : "Server verified"}</span></div></article>
          </section>
          </>) : <FeatureView active={active} onToast={showToast} onDetails={setDetails} onOpenProfile={() => setActive("Profile")} onLogout={onLogout} onRunSimulation={runSimulation} level={level} rank={rank} userName={user.name ?? "FitQuest user"} status={dashboardProgress?.status ?? ""} username={dashboardProgress?.username ?? ""} institution={dashboardProgress?.institution ?? ""} photoUrl={dashboardProgress?.photoUrl ?? ""} onProfileSaved={() => void utils.auth.me.invalidate()} />}
        </div>
      </main>

      <nav className="bottom-nav" aria-label="Mobile navigation">{(isAdult ? navItems.slice(0, 3).filter((item) => item.label !== "Quests") : navItems.slice(0, 5)).map(({ label, icon: Icon }) => <button className={active === label ? "active" : ""} key={label} onClick={() => handleNav(label)}><Icon size={20} /><span>{label === "Campus Connect" ? "Connect" : label === "Dashboard" ? "Home" : label}</span></button>)}</nav>
      <button className="floating-ai" onClick={() => setAiOpen(true)}><Sparkles size={17} /><span>Ask FitQuest AI</span></button>
      {aiOpen && <div className="ai-drawer" role="dialog" aria-label="FitQuest AI"><div className="ai-drawer-header"><div><div className="section-title"><Sparkles size={18} /> FitQuest AI</div><span>Server-connected fitness guidance</span></div><button className="more-button" onClick={() => setAiOpen(false)} aria-label="Close AI">×</button></div><div className="ai-message">{aiReply || "Ask about a workout, recovery idea, or a sustainable plan. FitQuest AI does not diagnose medical conditions."}</div><div className="ai-input-row"><input value={aiInput} onChange={(event) => setAiInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") askAi(); }} placeholder="e.g. Give me a 20 min plan" maxLength={1000} /><button className="primary-button" onClick={askAi} disabled={aiMutation.isPending}>{aiMutation.isPending ? "Thinking…" : "Ask"}</button></div></div>}
      {details && <div className="detail-overlay" role="dialog" aria-modal="true"><div className="detail-dialog card"><button className="more-button detail-close" onClick={() => setDetails(null)} aria-label="Close details">×</button><div className="eyebrow"><Sparkles size={15} /> FitQuest details</div><h2>Here’s what you need to know</h2><p>{details}</p><button className="primary-button" onClick={() => { setDetails(null); showToast("Action saved to your activity"); }}>Got it <Check size={16} /></button></div></div>}
      {streakOpen && <div className="detail-overlay streak-overlay" role="dialog" aria-modal="true"><div className="detail-dialog card streak-dialog"><button className="more-button detail-close" onClick={() => setStreakOpen(false)} aria-label="Close streak history">×</button><div className="eyebrow"><Flame size={15} /> 14-day streak</div><h2>Your last two weeks</h2><div className="streak-history-row"><strong>Week 1</strong><span>5 quests completed</span><Check size={17} /></div><div className="streak-history-row"><strong>Week 2</strong><span>7 quests completed</span><Check size={17} /></div><p className="streak-summary">14-day streak maintained. Keep the momentum going.</p></div></div>}
      {toast && <Toast message={toast} />}
    </div>
  );
}

export default function Home() {
  const { user, loading, logout } = useAuth();
  if (loading) return <AuthScreen loading />;
  if (!user) return <AuthScreen loading={false} />;
  return <AuthenticatedHome user={user} onLogout={() => void logout()} />;
}

function PlanView({ onToast, onDetails }: { onToast: (message: string) => void; onDetails: (message: string) => void }) {
  const [tab, setTab] = useState<"plan" | "quiz">("plan");
  const [goal, setGoal] = useState("Build consistency");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [duration, setDuration] = useState("20 minutes");
  const [generated, setGenerated] = useState(false);
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Goal size={15} /> My plan</div><h2>{generated ? "Your personalized plan is ready." : "Build a plan that fits your life."}</h2><p>Answer three quick questions to shape your weekly workouts.</p></div><button className="primary-button" onClick={() => setTab(tab === "plan" ? "quiz" : "plan")}>{tab === "plan" ? "Personalize plan" : "View weekly plan"}<ChevronRight size={16} /></button></div>{tab === "quiz" ? <div className="feature-form card"><label>Primary goal<select value={goal} onChange={(event) => setGoal(event.target.value)}><option>Build consistency</option><option>Improve endurance</option><option>Get stronger</option><option>Reduce stress</option></select></label><label>Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label>Session duration<select value={duration} onChange={(event) => setDuration(event.target.value)}><option>20 minutes</option><option>30 minutes</option><option>45 minutes</option></select></label><button className="primary-button" onClick={() => { setGenerated(true); setTab("plan"); onToast(`Plan generated for ${goal.toLowerCase()}`); }}>Generate fitness plan <Sparkles size={16} /></button></div> : <div className="feature-grid">{["Mon · Mobility reset", `Wed · ${duration} ${goal}`, `Fri · ${difficulty} strength`].map((session) => <article className="card feature-card" key={session}><div className="icon-tile violet-tile"><Goal size={20} /></div><h3>{session}</h3><p>{generated ? "Personalized from your quiz answers." : "Default starter session. Personalize to make it yours."}</p><button className="link-button" onClick={() => onDetails(`${session}: warm-up, main workout, cooldown, and recovery guidance.`)}>View details <ChevronRight size={14} /></button></article>)}</div>}</section>;
}

function ConnectView({ onToast, onDetails }: { onToast: (message: string) => void; onDetails: (message: string) => void }) {
  const [tab, setTab] = useState("Campus Events");
  const [friendLink, setFriendLink] = useState("");
  const tabs = ["Campus Events", "Friends", "World Ranking"];
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Users size={15} /> Campus connect</div><h2>Find your people and your pace.</h2><p>Join events, invite friends, and compare progress responsibly.</p></div></div><div className="feature-tabs">{tabs.map((item) => <button className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)}>{item}</button>)}</div>{tab === "Friends" ? <div className="feature-form card"><label>Invite a friend by link<input value={friendLink} onChange={(event) => setFriendLink(event.target.value)} placeholder="friend@example.com" /></label><button className="primary-button" onClick={() => { if (!friendLink.trim()) return onToast("Enter an email or invite link"); onToast(`Invite sent to ${friendLink}`); setFriendLink(""); }}>Send invite <Users size={16} /></button><div className="feature-grid compact-grid"><article className="card feature-card"><h3>Arjun Mehta</h3><p>14-day streak · 2 mutual quests</p><button className="link-button" onClick={() => onDetails("Arjun Mehta · @arjun_mehta · Gold rank · Level 14 · VIT · 5 badges")}>View profile</button></article><article className="card feature-card"><h3>Share your invite</h3><p>Copy a link to invite your campus friends.</p><button className="link-button" onClick={() => onToast("Invite link copied")}>Copy invite link</button></article></div></div> : <div className="feature-grid">{(tab === "Campus Events" ? ["Sunrise Run · Main Ground", "Mindful Monday · Student Center", "Weekend Wellness · Sports Hall"] : ["Global Movers · #128", "Daily Steps League · #42", "Wellness Streaks · #19"]).map((item) => <article className="card feature-card" key={item}><div className="icon-tile mint">{tab === "Campus Events" ? <CalendarDays size={20} /> : <Globe2 size={20} />}</div><h3>{item}</h3><p>{tab === "Campus Events" ? "Tomorrow · Join other FitQuest members and earn event XP." : "Updated from verified activity this week."}</p><button className="primary-button small" onClick={() => tab === "Campus Events" ? onDetails(`${item}: hosted by FitQuest Campus Wellness. Join to receive event instructions and 80 XP.`) : onDetails(`${item}: ranking based on verified activity, updated weekly.`)}>{tab === "Campus Events" ? "View details" : "View ranking"}</button></article>)}</div>}</section>;
}

function QuestView({ onToast, onRunSimulation }: { onToast: (message: string) => void; onRunSimulation: (type: "STEPS" | "RUN" | "HEART_RATE_SPIKE", value?: number) => void }) {
  const [quests, setQuests] = useState(["Complete a 20 min walk", "Sync 1,000 steps", "Take a recovery break"]);
  const [completed, setCompleted] = useState<string[]>([]);
  const completeQuest = (quest: string) => { if (completed.includes(quest)) return; setCompleted((items) => [...items, quest]); if (quest.includes("20 min")) onRunSimulation("RUN", 20); else if (quest.includes("1,000")) onRunSimulation("STEPS", 1000); onToast(`Quest complete: ${quest} · badge unlocked`); };
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Target size={15} /> Quests</div><h2>Small wins compound.</h2><p>Complete verified actions to earn XP and unlock achievement badges.</p></div><button className="primary-button" onClick={() => { const pool = ["Try a 10 min stretch", "Walk 2,000 steps", "Log a mindful cooldown"]; const next = pool[Math.floor(Math.random() * pool.length)]; setQuests((items) => [...items, next]); onToast("A new random quest was generated"); }}>Random quest <Sparkles size={16} /></button></div><div className="feature-grid">{quests.map((quest) => <article className={`card feature-card ${completed.includes(quest) ? "completed-card" : ""}`} key={quest}><div className="icon-tile violet-tile">{completed.includes(quest) ? <Award size={20} /> : <Target size={20} />}</div><h3>{quest}</h3><p>{completed.includes(quest) ? "Completed · Achievement badge earned." : "Validated activity earns XP and progress."}</p><button className="primary-button small" disabled={completed.includes(quest)} onClick={() => completeQuest(quest)}>{completed.includes(quest) ? "Badge earned" : "Log progress"}<Check size={15} /></button></article>)}</div></section>;
}

function ChallengeView({ onToast, onDetails }: { onToast: (message: string) => void; onDetails: (message: string) => void }) {
  const [tab, setTab] = useState("Campus Challenges");
  const tabs = ["Campus Challenges", "Personal Challenges", "Challenges Completed"];
  const items = tab === "Campus Challenges" ? ["Department step-off", "Sunrise Run", "Mindful Monday"] : tab === "Personal Challenges" ? ["7-day consistency", "3 strength sessions", "10K step day"] : ["First quest completed", "14-day streak", "Campus Connect member"];
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Trophy size={15} /> Challenges</div><h2>Collect proof of progress.</h2><p>Turn verified activity into visible achievements.</p></div></div><div className="feature-tabs">{tabs.map((item) => <button className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)}>{item}</button>)}</div><div className="feature-grid">{items.map((item, index) => <article className="card feature-card" key={item}><div className={`icon-tile ${tab === "Challenges Completed" ? "mint" : "violet-tile"}`}>{tab === "Challenges Completed" ? <Award size={20} /> : <Trophy size={20} />}</div><h3>{item}</h3><p>{tab === "Challenges Completed" ? "Proof saved to your achievement history." : `${index + 1} milestone · Track your progress`}</p><button className="link-button" onClick={() => onDetails(`${item}: completion requires validated activity. ${tab === "Challenges Completed" ? "Badge earned and visible in your achievement history." : "Track your next milestone from this card."}`)}>{tab === "Challenges Completed" ? "View badge" : "View details"} <ChevronRight size={14} /></button></article>)}</div></section>;
}

function AnalyticsView({ onDetails }: { onDetails: (message: string) => void }) {
  const weekly = [32, 58, 44, 76, 51, 84, 63];
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Activity size={15} /> Analytics</div><h2>Your progress, in motion.</h2><p>Review activity, daily quest completion, and your 30-day trend.</p></div></div><div className="analytics-grid"><article className="card analytics-card"><div className="section-title"><Activity size={18} /> Weekly activity</div><div className="bar-chart">{weekly.map((height, index) => <div className="bar-column" key={days[index]}><div className="bar" style={{ height: `${height}%` }} /><small>{days[index]}</small></div>)}</div><button className="link-button" onClick={() => onDetails("Weekly activity is calculated from verified steps, runs, and workout minutes.")}>How this is calculated <ChevronRight size={14} /></button></article><article className="card analytics-card"><div className="section-title"><Target size={18} /> Daily quests</div><div className="quest-bars">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => <div key={day}><span>{day}</span><i style={{ width: `${[72, 100, 40, 88, 65, 100, 52][index]}%` }} /></div>)}</div><button className="link-button" onClick={() => onDetails("Daily quest completion counts only quests completed by validated activity.")}>Quest methodology <ChevronRight size={14} /></button></article><article className="card analytics-card monthly-card"><div className="section-title"><Zap size={18} /> Monthly progress</div><svg viewBox="0 0 600 170" preserveAspectRatio="none" role="img" aria-label="Thirty day progress trend"><path d="M0 142 C50 134 70 120 105 130 S165 104 200 112 S255 76 300 95 S355 60 402 70 S470 42 510 55 S565 26 600 32" fill="none" stroke="var(--violet)" strokeWidth="5" strokeLinecap="round" /></svg><div className="metric-strip"><div><strong>30</strong><span>days tracked</span></div><div><strong>82%</strong><span>goal progress</span></div><div><strong>+18%</strong><span>vs last month</span></div></div></article></div></section>;
}

function LeaderboardView({ level, onDetails }: { level: number; onDetails: (message: string) => void }) {
  const campusRank = Math.max(1, 128 - level * 4);
  const globalRank = Math.max(1, 1000 - level * 21);
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Award size={15} /> Leaderboard</div><h2>Your level moves your ranking.</h2><p>Rankings update from verified XP and activity.</p></div></div><div className="feature-grid"><article className="card feature-card"><div className="icon-tile violet-tile"><Trophy size={20} /></div><h3>Campus ranking · #{campusRank}</h3><p>Position among 128 campus athletes at level {level}.</p><button className="link-button" onClick={() => onDetails(`Campus ranking is calculated from level ${level}, verified XP, and recent activity. Current position: #${campusRank} of 128.`)}>View details <ChevronRight size={14} /></button></article><article className="card feature-card"><div className="icon-tile mint"><Globe2 size={20} /></div><h3>Global ranking · #{globalRank}</h3><p>Worldwide position based on your current level.</p><button className="link-button" onClick={() => onDetails(`Global ranking uses your current level ${level} and verified XP. Current position: #${globalRank}.`)}>View details <ChevronRight size={14} /></button></article><article className="card feature-card"><div className="icon-tile coral"><Zap size={20} /></div><h3>Next promotion</h3><p>{level < 10 ? `${10 - level} levels to Gold path` : "Keep building your rank"}.</p><button className="link-button" onClick={() => onDetails("Complete verified activity to increase XP, level, and ranking position.")}>View requirements <ChevronRight size={14} /></button></article></div></section>;
}

function FeatureView({ active, onToast, onDetails, onOpenProfile, onLogout, onRunSimulation, level, rank, userName, status, username: savedUsername, institution: savedInstitution, photoUrl: savedPhotoUrl, onProfileSaved }: { active: string; onToast: (message: string) => void; onDetails: (message: string) => void; onOpenProfile: () => void; onLogout: () => void; onRunSimulation: (type: "STEPS" | "RUN" | "HEART_RATE_SPIKE", value?: number) => void; level: number; rank: { name: string; icon: string; asset: string }; userName: string; status: string; username: string; institution: string; photoUrl: string; onProfileSaved: () => void }) {
  const [name, setName] = useState(userName);
  const [profileStatus, setProfileStatus] = useState(status);
  const [username, setUsername] = useState(savedUsername);
  const [institution, setInstitution] = useState(savedInstitution);
  const [photoUrl, setPhotoUrl] = useState(savedPhotoUrl);
  const profileMutation = trpc.auth.updateProfile.useMutation({ onSuccess: () => { onProfileSaved(); onToast("Profile saved"); }, onError: (error) => onToast(error.message) });
  if (active === "My Plan") return <PlanView onToast={onToast} onDetails={onDetails} />;
  if (active === "Campus Connect") return <ConnectView onToast={onToast} onDetails={onDetails} />;
  if (active === "Quests") return <QuestView onToast={onToast} onRunSimulation={onRunSimulation} />;
  if (active === "Challenges") return <ChallengeView onToast={onToast} onDetails={onDetails} />;
  if (active === "Analytics") return <AnalyticsView onDetails={onDetails} />;
  if (active === "Leaderboard") return <LeaderboardView level={level} onDetails={onDetails} />;
  if (active === "Rank Progress") return <RankProgressView level={level} rank={rank} />;
  if (active === "Settings") return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Settings2 size={15} /> Settings</div><h2>Control your FitQuest account.</h2><p>Choose a settings area to manage your profile and connections.</p></div></div><div className="feature-grid"><article className="card feature-card"><div className="icon-tile violet-tile"><Settings2 size={20} /></div><h3>Profile changes</h3><p>Update name, username, institution, photo, and status.</p><button className="primary-button small" onClick={onOpenProfile}>Open profile</button></article><article className="card feature-card"><div className="icon-tile mint"><Users size={20} /></div><h3>Remove friends</h3><p>Manage who can see your shared progress.</p><button className="outline-button small" onClick={() => onToast("Friend removal mode opened")}>Manage friends</button></article><article className="card feature-card"><div className="icon-tile coral"><ShieldCheck size={20} /></div><h3 className="danger-text">Logout</h3><p>End your current FitQuest session securely.</p><button className="danger-button" onClick={onLogout}>Log out</button></article></div></section>;
  const items = active === "My Plan" ? ["Mon · Low-impact strength", "Wed · 20 min run", "Fri · Mobility reset"] : active === "Quests" ? ["20 min walk · 70% complete", "1,000 steps · Active", "Recovery check-in · Today"] : active === "Challenges" ? ["Step Master · 5K steps", "Consistent · 14-day streak", "Wellness Pro · 3 quests"] : active === "Campus Connect" ? ["Sunrise Run · Main Ground", "Mindful Monday · Student Center", "Weekend Wellness · Sports Hall"] : active === "Leaderboard" ? ["Computer Science · #3", "Electronics & Comm. · #8", "Mechanical Engg. · #12"] : ["Weekly active minutes", "Verified activity", "XP earned from activity"];
  if (active === "Profile") return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Settings2 size={15} /> Profile & settings</div><h2>Keep your FitQuest profile current.</h2><p>Changes save to your account and remain after refresh and login.</p></div></div><div className="feature-form card"><label>Name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} /></label><label>Username<input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="soham_moves" maxLength={60} /></label><label>College / institution<input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="Your college or institution" maxLength={180} /></label><label>Profile photo URL<input value={photoUrl} onChange={(event) => setPhotoUrl(event.target.value)} placeholder="https://…" maxLength={500} /></label><label>Status<input value={profileStatus} onChange={(event) => setProfileStatus(event.target.value)} placeholder="e.g. Building consistency" maxLength={140} /></label><div className="feature-actions"><button className="primary-button" disabled={profileMutation.isPending} onClick={() => profileMutation.mutate({ name, status: profileStatus.trim() || null, username: username.trim() || null, institution: institution.trim() || null, photoUrl: photoUrl.trim() || null })}>{profileMutation.isPending ? "Saving…" : "Save profile"}</button><button className="outline-button" onClick={onOpenProfile}>Back to settings</button></div></div></section>;
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Sparkles size={15} /> {active}</div><h2>{active === "My Plan" ? "Your week, made achievable." : active === "Quests" ? "Small wins compound." : active === "Challenges" ? "Collect proof of progress." : active === "Campus Connect" ? "Move together on campus." : active === "Leaderboard" ? "See how your activity stacks up." : "Your progress, from verified activity."}</h2><p>Every action below is connected to your FitQuest activity flow.</p></div><button className="primary-button" onClick={() => active === "Campus Connect" ? onToast("Joined Sunrise Run") : active === "Quests" ? onRunSimulation("RUN", 20) : onToast(`${active} action saved`)}>{active === "Campus Connect" ? "Join event" : active === "Quests" ? "Log progress" : "Save update"}<ChevronRight size={16} /></button></div><div className="feature-grid">{items.map((item, index) => <article className="card feature-card" key={item}><div className={`icon-tile ${index % 2 ? "mint" : "violet-tile"}`}>{active === "My Plan" ? <Goal size={20} /> : active === "Campus Connect" ? <Users size={20} /> : active === "Leaderboard" ? <Trophy size={20} /> : <Check size={20} />}</div><h3>{item}</h3><p>{active === "My Plan" ? "Open session details and start when ready." : active === "Campus Connect" ? "View details, participation, and rewards." : "Validated by your account activity."}</p><button className="link-button" onClick={() => onToast(`${item.split(" · ")[0]} opened`)}>View details <ChevronRight size={14} /></button></article>)}</div></section>;
}
