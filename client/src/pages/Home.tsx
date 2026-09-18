import { useEffect, useMemo, useRef, useState } from "react";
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
  Trash2,
  Target,
  Timer,
  Trophy,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Watch,
  Waves,
  Zap,
} from "lucide-react";
import { getQuestProgress, getXpProgress } from "@/lib/fitquest";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import "../friend-styles.css";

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
      <img className="brand-mark brand-logo-image" src="/fitquest-logo.svg" alt="" />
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
  const [newQuest, setNewQuest] = useState("");
  const [range, setRange] = useState<"This week" | "Last week">("This week");
  const [now, setNow] = useState(() => new Date());
  const [levelUpLevel, setLevelUpLevel] = useState<number | null>(null);
  const previousLevel = useRef<number | null>(null);
  const isAdult = mode === "adult";
  const visibleNavItems = isAdult ? navItems.filter((item) => !["Challenges", "Campus Connect", "Leaderboard"].includes(item.label)) : navItems;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const utils = trpc.useUtils();
  const { data: dashboardProgress } = trpc.dashboard.progress.useQuery();
  const { data: notifications = [] } = trpc.engagement.notifications.useQuery(undefined, { enabled: notificationsOpen });
  const { data: wellnessIndex } = trpc.engagement.wellnessIndex.useQuery(undefined, { enabled: !isAdult });
  const markNotificationsReadMutation = trpc.engagement.markNotificationsRead.useMutation({ onSuccess: () => void utils.engagement.notifications.invalidate() });
  const { data: dailyQuestRows = [] } = trpc.quests.list.useQuery();
  const dailyQuests = dailyQuestRows.map((quest) => quest.title);
  const dailyDone = dailyQuestRows.map((quest) => Boolean(quest.completed));
  const completeDailyQuestMutation = trpc.quests.complete.useMutation({
    onSuccess: (result) => { void utils.quests.list.invalidate(); void utils.dashboard.progress.invalidate(); showToast(`+${result.xpAwarded} XP · Level ${result.level}`); },
    onError: (error) => showToast(error.message),
  });
  const addDailyQuestMutation = trpc.quests.add.useMutation({
    onSuccess: () => { setNewQuest(""); void utils.quests.list.invalidate(); showToast("Daily quest added"); },
    onError: (error) => showToast(error.message),
  });
  const removeDailyQuestMutation = trpc.quests.remove.useMutation({
    onSuccess: () => { void utils.quests.list.invalidate(); void utils.dashboard.progress.invalidate(); showToast("Daily quest removed"); },
    onError: (error) => showToast(error.message),
  });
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
  const level = dashboardProgress?.level ?? 1;
  const levelProgress = dashboardProgress?.levelProgress;
  const levelXp = levelProgress?.earned ?? xp;
  const xpToNextLevel = levelProgress?.remaining ?? 330;
  const levelSpan = levelProgress ? levelProgress.nextThreshold - levelProgress.currentThreshold : 330;
  const rank = getRank(level);
  const campusRank = Math.max(1, 128 - level * 4);
  const unlockedBadges = dashboardProgress?.badges ?? [];
  const dailyPercent = dailyQuests.length ? Math.round((dailyDone.filter(Boolean).length / dailyQuests.length) * 100) : 0;
  const questProgress = dashboardProgress?.questProgress ?? getQuestProgress(logged);
  const progressLabel = questProgress >= 100 ? "20 / 20 min" : "14 / 20 min";
  const activeHeading = active === "Dashboard" ? "Your next quest starts now." : `${active} is ready for you.`;

  useEffect(() => {
    if (!dashboardProgress) return;
    if (previousLevel.current === null) {
      previousLevel.current = level;
      return;
    }
    if (level > previousLevel.current && dashboardProgress?.levelUpCelebration) {
      setLevelUpLevel(level);
      const timer = window.setTimeout(() => setLevelUpLevel(null), 2000);
      previousLevel.current = level;
      return () => window.clearTimeout(timer);
    }
    previousLevel.current = level;
  }, [dashboardProgress?.levelUpCelebration, level]);

  const runSimulation = (type: "STEPS" | "RUN" | "HEART_RATE_SPIKE", value?: number) => {
    if (simulatorMutation.isPending) return;
    simulatorMutation.mutate({ type, value });
  };

  const toggleDailyQuest = (index: number) => {
    const quest = dailyQuestRows[index];
    if (!quest || quest.completed || completeDailyQuestMutation.isPending) return;
    completeDailyQuestMutation.mutate({ id: quest.id });
  };

  const addDailyQuest = () => {
    const title = newQuest.trim();
    if (!title || addDailyQuestMutation.isPending) return;
    addDailyQuestMutation.mutate({ title });
  };

  const removeDailyQuest = (id: number) => {
    if (removeDailyQuestMutation.isPending) return;
    removeDailyQuestMutation.mutate({ id });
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
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => { setNotificationsOpen((value) => !value); if (!notificationsOpen) markNotificationsReadMutation.mutate(); }}><Bell size={19} /><span>{notifications.filter((item) => !item.read).length || 0}</span></button>
            <button className="profile-chip" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}>
              <div className="avatar">{dashboardProgress?.photoUrl ? <img src={dashboardProgress.photoUrl} alt="Profile" /> : (user.name ?? "F").slice(0, 2).toUpperCase()}</div><div className="profile-copy"><strong>{user.name ?? "FitQuest user"}</strong><span>{user.email ?? "Account profile"}</span></div><ChevronRight size={16} className="profile-chevron" />
            </button>
            {notificationsOpen && <div className="popover-panel notifications-panel"><strong>Notifications</strong>{notifications.length ? notifications.slice(0, 5).map((item) => <button key={item.id} onClick={() => setDetails(`${item.title}: ${item.body}`)}><span>{item.title}</span><small>{item.body}</small></button>) : <small>No new notifications yet.</small>}</div>}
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
              <div className="xp-number">{levelXp.toLocaleString()} <span>/ {levelSpan.toLocaleString()} XP</span></div>
              <div className="xp-bar"><span style={{ width: `${levelProgress?.percent ?? getXpProgress(levelXp)}%` }} /></div>
              <div className="xp-meta"><span>Level {level} progress</span><span>{xpToNextLevel.toLocaleString()} XP to go</span></div>
            </article>
            <article className="card rank-badge-card" onClick={() => setActive("Rank Progress")}><RankEmblem asset={rank.asset} fallback={rank.icon} /><div className="rank-card-copy"><span className="card-kicker">CURRENT RANK</span><h3>{rank.name}</h3><p>Level {level} · View rank path</p></div><ChevronRight size={18} /></article>
            <article className="card streak-card" onClick={() => setStreakOpen((value) => !value)}>
              <div className="card-heading"><div className="icon-tile mint"><Flame size={19} /></div><div><h3>{dashboardProgress?.streak ?? 0}-day streak</h3><span>Keep it going!</span></div><ChevronRight size={18} className="muted-icon" /></div>
              <div className="streak-days">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => { const done = index < Math.min(7, dashboardProgress?.streak ?? 0); return <div className={done ? "streak-day done" : "streak-day"} key={`${day}-${index}`}><span>{done ? <Check size={12} /> : "·"}</span><small>{day}</small></div>; })}</div>
            </article>
            <article className="card quick-card">
              <div className="quick-icon"><Watch size={21} /></div>
              <div><span className="card-kicker">CONNECTED</span><h3>Wearable synced</h3><p>Last updated 8 min ago</p></div>
              <button className="mini-action" onClick={() => showToast("Fitbit data refreshed")}><ArrowUpRight size={16} /></button>
            </article>
          </section>

          <section className="dashboard-grid">
            <article className="card quest-card">
              <div className="section-header"><div><div className="section-title"><Target size={18} /> Daily quest</div><span className="section-subtitle">Tap the check to manage today's checklist</span></div><button className={`checklist-trigger ${questMenuOpen ? "active" : ""}`} aria-label="Manage daily checklist" aria-expanded={questMenuOpen} onClick={() => setQuestMenuOpen((value) => !value)}><Check size={20} /></button>{questMenuOpen && <div className="mini-popover checklist-popover"><div className="checklist-popover-head"><strong>Manage daily quests</strong><span>{dailyQuests.length} active</span></div><div className="checklist-manager-list">{dailyQuestRows.map((quest, index) => <div className="checklist-manager-row" key={quest.id}><button className={dailyDone[index] ? "checked quest-toggle" : "quest-toggle"} onClick={() => toggleDailyQuest(index)}>{dailyDone[index] ? <Check size={13} /> : <span />}</button><span className={dailyDone[index] ? "quest-manager-title completed" : "quest-manager-title"}>{quest.title}</span><button className="quest-remove-button" aria-label={`Remove ${quest.title}`} disabled={removeDailyQuestMutation.isPending} onClick={() => removeDailyQuest(quest.id)}><Trash2 size={14} /></button></div>)}</div><div className="checklist-add-label">Add another quest</div><div className="checklist-add"><input value={newQuest} onChange={(event) => setNewQuest(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") addDailyQuest(); }} placeholder="e.g. 10 min stretch" /><button aria-label="Add another daily quest" disabled={addDailyQuestMutation.isPending} onClick={addDailyQuest}>+</button></div><small className="checklist-manager-hint">Remove old quests anytime. Completed quests still keep their XP.</small></div>}</div>
              <div className="quest-body checklist-body"><div className="quest-copy"><h2>Daily checklist</h2><div className="inline-checklist">{dailyQuests.map((quest, index) => <button className={dailyDone[index] ? "checked" : ""} key={`${quest}-inline`} onClick={() => toggleDailyQuest(index)}><span>{dailyDone[index] ? <Check size={14} /> : <span className="empty-check" />}</span>{quest}</button>)}<div className="inline-add"><input value={newQuest} onChange={(event) => setNewQuest(event.target.value)} placeholder="Add daily quest" /><button onClick={addDailyQuest} aria-label="Add daily quest">+</button></div></div></div><ProgressRing value={dailyPercent} size={190} /></div>
              <div className="quest-foot"><span><Check size={16} /> {dailyDone.filter(Boolean).length} / {dailyQuests.length} complete</span><span><Zap size={15} /> {dailyPercent === 100 ? "Daily goal complete" : "Keep going"}</span></div>
            </article>

            <article className="card chart-card">
              <div className="section-header"><div><div className="section-title"><Activity size={18} /> Weekly activity</div><span className="section-subtitle">Minutes active · {range}</span></div><button className="select-button" onClick={() => setRange(range === "This week" ? "Last week" : "This week")}>{range} <ChevronRight size={14} /></button></div>
              <div className="bar-chart">{activityBars.map((height, index) => <div className="bar-column" key={days[index]}><div className={`bar ${index === 5 ? "highlight" : ""}`} style={{ height: `${height}%` }}><span>{height}</span></div><small>{days[index]}</small></div>)}</div>
              <div className="metric-strip"><div><strong>{(dashboardProgress?.stepsTotal ?? 0).toLocaleString()}</strong><span><Footprints size={14} /> steps</span></div><div><strong>{dashboardProgress?.activeMinutes ?? 0}</strong><span><Flame size={14} /> active mins</span></div><div><strong>{xp.toLocaleString()}</strong><span><Zap size={14} /> XP earned</span></div></div>
            </article>

            <article className="card wellness-card"><div className="wellness-head"><div className="wellness-title"><div className="icon-tile mint"><HeartPulse size={18} /></div><div><div className="section-title">Campus Wellness Index</div><span className="section-subtitle">Rolling 7-day snapshot</span></div></div><button className="more-button" onClick={() => handleNav("Analytics")} aria-label="Open wellness analytics"><ChevronRight size={18} /></button></div><div className="wellness-hero"><div className="wellness-ring" style={{ background: `conic-gradient(var(--violet) ${(wellnessIndex?.score ?? 0) * 3.6}deg, var(--surface-2) 0)` }}><div><strong>{wellnessIndex?.score ?? 0}</strong><span>/100</span></div></div><div className="wellness-copy"><strong>{wellnessIndex?.label ?? "Building momentum"}</strong><p>Keep showing up. Your verified movement is shaping this score.</p><button className="link-button" onClick={() => handleNav("Analytics")}>See breakdown <ChevronRight size={14} /></button></div></div><div className="wellness-chips"><span><Activity size={13} /> Active {wellnessIndex?.breakdown.activeRatio ?? 0}%</span><span><Target size={13} /> Goals {wellnessIndex?.breakdown.goalCompletion ?? 0}%</span><span><Flame size={13} /> Streak {wellnessIndex?.breakdown.consistency ?? 0}%</span></div></article>

            <article className="card ranking-card">
              <div className="section-header"><div><div className="section-title"><Trophy size={18} /> Campus ranking</div><span className="section-subtitle">Your position this week</span></div><button className="more-button" onClick={() => handleNav("Leaderboard")}><ChevronRight size={18} /></button></div>
              <div className="ranking-number">#{campusRank} <span>/ 128</span></div><div className="ranking-change"><ArrowUpRight size={17} /> <strong>Level {level} impact</strong> on campus rank</div>
              <div className="department-title">Department breakdown</div>
              {[['Computer Science', 68, 'violet'], ['Electronics & Comm.', 52, 'coral'], ['Mechanical Engg.', 41, 'mint'], ['Others', 28, 'slate']].map(([name, value, tone]) => <div className="dept-row" key={name as string}><div><span>{name}</span><strong>{value}%</strong></div><div className={`dept-bar ${tone}`}><span style={{ width: `${value}%` }} /></div></div>)}
            </article>

            <article className="card event-card"><div className="event-art"><div className="sun-disc" /><Bike size={46} /></div><div className="event-content"><div className="section-title"><CalendarDays size={18} /> Upcoming event</div><h3>Sunrise Run</h3><p><span><Waves size={14} /> Main Ground</span><span><CalendarDays size={14} /> Tomorrow, 6:30 AM</span></p></div><button className="outline-button small" onClick={() => setDetails("Sunrise Run · 5 km community run at Main Ground. Check-in opens at 6:00 AM. Participants earn 80 XP and the Sunrise badge.")}>View details <ChevronRight size={15} /></button></article>

            <article className="card badges-card"><div className="section-header"><div><div className="section-title"><Award size={18} /> Your badges</div><span className="section-subtitle">{unlockedBadges.length} of 12 unlocked</span></div><button className="link-button" onClick={() => handleNav("Challenges")}>View all</button></div><div className="badges-row">{[[Footprints, "First Quest", "Complete your first quest", "violet"], [Flame, "Consistent", "3-day streak", "coral"], [Sparkles, "Quest Master", "10 quests done", "mint"], [Users, "Week Warrior", "7-day streak", "blue"]].map(([Icon, title, detail, tone]) => { const BadgeIcon = Icon as typeof Footprints; const unlocked = unlockedBadges.includes(title as string); return <div className={`badge-item ${unlocked ? "" : "badge-locked"}`} key={title as string}><div className={`badge-icon ${tone}`}><BadgeIcon size={20} /></div><strong>{title as string}</strong><span>{unlocked ? "Unlocked" : detail as string}</span></div> })}<div className="badge-item"><div className="badge-icon more-badge">+{Math.max(0, 12 - unlockedBadges.length)}</div><strong>More</strong><span>to discover</span></div></div></article>
            <article className="card simulator-card"><div><div className="section-title"><Watch size={18} /> Wearable simulator <span className="demo-label">DEMO SIMULATION</span></div><span className="section-subtitle">Validated server-side. Same activity service as real integrations.</span></div><div className="simulator-actions"><button disabled={simulatorMutation.isPending} onClick={() => runSimulation("STEPS", 1000)}>+1,000 Steps</button><button disabled={simulatorMutation.isPending} onClick={() => runSimulation("RUN", 30)}>+30 Min Run</button><button disabled={simulatorMutation.isPending} onClick={() => runSimulation("HEART_RATE_SPIKE", 165)}>Heart Rate Spike</button></div><div className="simulator-metrics"><span><Footprints size={15} /> {simulatedSteps.toLocaleString()} synced steps</span><span><Timer size={15} /> {simulatedMinutes} synced min</span><span><HeartPulse size={15} /> {simulatorMutation.isPending ? "Syncing…" : "Server verified"}</span></div></article>
          </section>
          </>) : <FeatureView active={active} onToast={showToast} onDetails={setDetails} onOpenProfile={() => setActive("Profile")} onLogout={onLogout} onRunSimulation={runSimulation} level={level} rank={rank} userName={user.name ?? "FitQuest user"} status={dashboardProgress?.status ?? ""} username={dashboardProgress?.username ?? ""} institution={dashboardProgress?.institution ?? ""} photoUrl={dashboardProgress?.photoUrl ?? ""} visibility={dashboardProgress?.visibility ?? "public"} levelUpCelebration={dashboardProgress?.levelUpCelebration ?? true} onProfileSaved={() => { void utils.auth.me.invalidate(); void utils.dashboard.progress.invalidate(); }} />}
        </div>
      </main>

      <nav className="bottom-nav" aria-label="Mobile navigation">{(isAdult ? navItems.slice(0, 3).filter((item) => item.label !== "Quests") : navItems.slice(0, 5)).map(({ label, icon: Icon }) => <button className={active === label ? "active" : ""} key={label} onClick={() => handleNav(label)}><Icon size={20} /><span>{label === "Campus Connect" ? "Connect" : label === "Dashboard" ? "Home" : label}</span></button>)}</nav>
      <button className="floating-ai" onClick={() => setAiOpen(true)}><Sparkles size={17} /><span>Ask FitQuest AI</span></button>
      {aiOpen && <div className="ai-drawer" role="dialog" aria-label="FitQuest AI"><div className="ai-drawer-header"><div><div className="section-title"><Sparkles size={18} /> FitQuest AI</div><span>Server-connected fitness guidance</span></div><button className="more-button" onClick={() => setAiOpen(false)} aria-label="Close AI">×</button></div><div className="ai-message">{aiReply || "Ask about a workout, recovery idea, or a sustainable plan. FitQuest AI does not diagnose medical conditions."}</div><div className="ai-input-row"><input value={aiInput} onChange={(event) => setAiInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") askAi(); }} placeholder="e.g. Give me a 20 min plan" maxLength={1000} /><button className="primary-button" onClick={askAi} disabled={aiMutation.isPending}>{aiMutation.isPending ? "Thinking…" : "Ask"}</button></div></div>}
      {details && <div className="detail-overlay" role="dialog" aria-modal="true"><div className="detail-dialog card"><button className="more-button detail-close" onClick={() => setDetails(null)} aria-label="Close details">×</button><div className="eyebrow"><Sparkles size={15} /> FitQuest details</div><h2>Here’s what you need to know</h2><p>{details}</p><button className="primary-button" onClick={() => { setDetails(null); showToast("Action saved to your activity"); }}>Got it <Check size={16} /></button></div></div>}
      {streakOpen && <div className="detail-overlay streak-overlay" role="dialog" aria-modal="true"><div className="detail-dialog card streak-dialog"><button className="more-button detail-close" onClick={() => setStreakOpen(false)} aria-label="Close streak history">×</button><div className="eyebrow"><Flame size={15} /> 14-day streak</div><h2>Your last two weeks</h2><div className="streak-history-row"><strong>Week 1</strong><span>5 quests completed</span><Check size={17} /></div><div className="streak-history-row"><strong>Week 2</strong><span>7 quests completed</span><Check size={17} /></div><p className="streak-summary">14-day streak maintained. Keep the momentum going.</p></div></div>}
      {levelUpLevel !== null && <div className="level-up-overlay" role="status" aria-live="polite"><div className="level-up-orbit level-up-orbit-one" /><div className="level-up-orbit level-up-orbit-two" /><div className="level-up-burst"><Zap size={38} fill="currentColor" /></div><span className="level-up-kicker">QUEST COMPLETE</span><h2>LEVEL UP!</h2><p>You reached <strong>Level {levelUpLevel}</strong></p><div className="level-up-bar"><span /></div><small>Your momentum is building.</small></div>}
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
  const [activity, setActivity] = useState("walking");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [duration, setDuration] = useState(20);
  const [days, setDays] = useState(3);
  const [equipment, setEquipment] = useState("Bodyweight");
  const [environment, setEnvironment] = useState("Home");
  const utils = trpc.useUtils();
  const { data: savedPlan } = trpc.plan.get.useQuery();
  const saveMutation = trpc.plan.save.useMutation({ onSuccess: () => { void utils.plan.get.invalidate(); setTab("plan"); onToast("Personalized plan saved"); }, onError: (error) => onToast(error.message) });
  const generate = () => saveMutation.mutate({ goal, preferredActivities: [activity], fitnessLevel: difficulty, minutesPerSession: duration, daysPerWeek: days, preferredDays: ["Monday", "Wednesday", "Friday", "Saturday"].slice(0, days), equipment, environment });
  const sessions = (savedPlan as { sessions?: Array<{ day: string; title: string; duration: number; focus: string }> } | null)?.sessions ?? [];
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Goal size={15} /> My plan</div><h2>{sessions.length ? "Your personalized plan is ready." : "Build a plan that fits your life."}</h2><p>Answer a short onboarding quiz. Your plan is saved to your account.</p></div><button className="primary-button" onClick={() => setTab(tab === "plan" ? "quiz" : "plan")}>{tab === "plan" ? "Personalize plan" : "View weekly plan"}<ChevronRight size={16} /></button></div>{tab === "quiz" ? <div className="feature-form card"><label>Primary goal<select value={goal} onChange={(event) => setGoal(event.target.value)}><option>Build consistency</option><option>Improve endurance</option><option>Get stronger</option><option>Reduce stress</option></select></label><label>Preferred activity<input value={activity} onChange={(event) => setActivity(event.target.value)} placeholder="walking, running, yoga" /></label><label>Fitness level<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label>Minutes per session<select value={duration} onChange={(event) => setDuration(Number(event.target.value))}><option value={20}>20 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option></select></label><label>Days per week<select value={days} onChange={(event) => setDays(Number(event.target.value))}><option value={2}>2 days</option><option value={3}>3 days</option><option value={4}>4 days</option><option value={5}>5 days</option></select></label><label>Equipment<input value={equipment} onChange={(event) => setEquipment(event.target.value)} placeholder="Bodyweight" /></label><label>Environment<input value={environment} onChange={(event) => setEnvironment(event.target.value)} placeholder="Home, gym, campus" /></label><button className="primary-button" onClick={generate} disabled={saveMutation.isPending}>{saveMutation.isPending ? "Generating…" : "Generate fitness plan"} <Sparkles size={16} /></button></div> : <div className="feature-grid">{(sessions.length ? sessions : [{ day: "Start", title: "Personalize your plan", duration: 20, focus: "Your goal" }]).map((session) => <article className="card feature-card" key={`${session.day}-${session.title}`}><div className="icon-tile violet-tile"><Goal size={20} /></div><h3>{session.day} · {session.title}</h3><p>{session.duration} min · {session.focus}</p><button className="link-button" onClick={() => onDetails(`${session.title}: warm-up, main workout, cooldown, and recovery guidance.`)}>View details <ChevronRight size={14} /></button></article>)}</div>}</section>;
}
function ConnectView({ onToast, onDetails }: { onToast: (message: string) => void; onDetails: (message: string) => void }) {
  const [tab, setTab] = useState("Campus Events");
  const [friendQuery, setFriendQuery] = useState("");
  const utils = trpc.useUtils();
  const { data: events = [] } = trpc.community.events.useQuery();
  const { data: clubs = [] } = trpc.community.clubs.useQuery();
  const { data: leaderboard = [] } = trpc.community.leaderboard.useQuery();
  const { data: friendData } = trpc.community.friends.useQuery(undefined, { enabled: tab === "Friends" });
  const { data: friendSearch = [] } = trpc.community.searchUsers.useQuery({ query: friendQuery }, { enabled: tab === "Friends" && friendQuery.trim().length >= 2 });
  const joinEventMutation = trpc.community.joinEvent.useMutation({ onSuccess: () => { void utils.community.events.invalidate(); onToast("Event joined"); }, onError: (error) => onToast(error.message) });
  const joinClubMutation = trpc.community.joinClub.useMutation({ onSuccess: () => { void utils.community.clubs.invalidate(); onToast("Club joined"); }, onError: (error) => onToast(error.message) });
  const sendRequestMutation = trpc.community.sendFriendRequest.useMutation({ onSuccess: (result) => { void utils.community.friends.invalidate(); void utils.community.searchUsers.invalidate(); onToast(result.message); }, onError: (error) => onToast(error.message) });
  const acceptRequestMutation = trpc.community.acceptFriendRequest.useMutation({ onSuccess: () => { void utils.community.friends.invalidate(); onToast("Friend request accepted"); }, onError: (error) => onToast(error.message) });
  const removeFriendMutation = trpc.community.removeFriend.useMutation({ onSuccess: () => { void utils.community.friends.invalidate(); onToast("Friend removed"); }, onError: (error) => onToast(error.message) });
  const tabs = ["Campus Events", "Friends", "World Ranking", "Clubs"];
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Users size={15} /> Campus connect</div><h2>Find your people and your pace.</h2><p>Search by username, send requests, and grow your trusted movement circle.</p></div></div><div className="feature-tabs">{tabs.map((item) => <button className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)}>{item}</button>)}</div>{tab === "Friends" ? <div className="friend-layout"><div className="card friend-search-card"><div className="section-title"><Search size={18} /> Find friends</div><p className="section-subtitle">Search a saved username, name, or account email.</p><div className="friend-search-input"><Search size={16} /><input value={friendQuery} onChange={(event) => setFriendQuery(event.target.value)} placeholder="Search @username or name" /></div><div className="friend-results">{friendQuery.trim().length < 2 ? <p className="empty-state">Type at least two characters to search.</p> : friendSearch.length ? friendSearch.map((person) => <div className="friend-row" key={person.id}><div className="friend-avatar">{person.photoUrl ? <img src={person.photoUrl} alt="" /> : (person.name[0] ?? "F").toUpperCase()}</div><div className="friend-copy"><strong>{person.name}</strong><span>{person.username ? `@${person.username}` : person.email} · Level {person.level} · {person.streak}-day streak</span><small>{person.institution ?? "Campus not added"}</small></div><button className="icon-button" title={person.relationship === "none" ? "Send friend request" : person.relationship === "incoming" ? "Accept friend request" : person.relationship === "friends" ? "Already friends" : "Request sent"} disabled={person.relationship === "friends" || person.relationship === "outgoing" || sendRequestMutation.isPending || acceptRequestMutation.isPending} onClick={() => person.relationship === "incoming" ? acceptRequestMutation.mutate({ requesterId: person.id }) : sendRequestMutation.mutate({ targetUserId: person.id })}>{person.relationship === "friends" ? <UserCheck size={17} /> : person.relationship === "incoming" ? <UserCheck size={17} /> : person.relationship === "outgoing" ? <Check size={17} /> : <UserPlus size={17} />}</button></div>) : <p className="empty-state">No matching users yet. Ask your friend to add a username in Profile.</p>}</div></div><div className="friend-columns"><div className="card friend-list-card"><div className="section-title"><UserCheck size={18} /> Friends <span className="count-pill">{friendData?.friends.length ?? 0}</span></div>{friendData?.friends.length ? friendData.friends.map((person) => person && <div className="friend-row" key={person.id}><div className="friend-avatar">{person.photoUrl ? <img src={person.photoUrl} alt="" /> : person.name[0].toUpperCase()}</div><div className="friend-copy"><strong>{person.name}</strong><span>{person.username ? `@${person.username}` : "FitQuest athlete"} · Level {person.level}</span></div><button className="icon-button danger" title="Remove friend" onClick={() => removeFriendMutation.mutate({ otherUserId: person.id })}><UserX size={17} /></button></div>) : <p className="empty-state">Your accepted friends will appear here.</p>}</div><div className="card friend-list-card"><div className="section-title"><Bell size={18} /> Requests <span className="count-pill">{friendData?.incoming.length ?? 0}</span></div>{friendData?.incoming.length ? friendData.incoming.map((request) => request.person && <div className="friend-row" key={request.requesterId}><div className="friend-avatar">{request.person.photoUrl ? <img src={request.person.photoUrl} alt="" /> : request.person.name[0].toUpperCase()}</div><div className="friend-copy"><strong>{request.person.name}</strong><span>Wants to connect</span></div><button className="primary-button small" onClick={() => acceptRequestMutation.mutate({ requesterId: request.requesterId })}>Accept</button></div>) : <p className="empty-state">No pending requests.</p>}</div></div></div> : tab === "Campus Events" ? <div className="feature-grid">{events.map((event) => <article className="card feature-card" key={event.id}><div className="icon-tile mint"><CalendarDays size={20} /></div><h3>{event.title}</h3><p>{event.description}</p><small>{event.location} · {new Date(event.startsAt).toLocaleString()}</small><button className="primary-button small" onClick={() => event.joined ? onDetails(`${event.title}: you are already registered. Check in at ${event.location}.`) : joinEventMutation.mutate({ eventId: event.id })}>{event.joined ? "Registered" : `Join · +${event.xpReward} XP`}</button></article>)}</div> : tab === "Clubs" ? <div className="feature-grid">{clubs.map((club) => <article className="card feature-card" key={club.id}><div className="icon-tile violet-tile"><Users size={20} /></div><h3>{club.name}</h3><p>{club.description}</p><button className="primary-button small" onClick={() => club.joined ? onToast("Already a member") : joinClubMutation.mutate({ clubId: club.id })}>{club.joined ? "Member" : "Join club"}</button></article>)}</div> : <div className="feature-grid">{leaderboard.slice(0, 8).map((row) => <article className="card feature-card" key={row.userId}><div className="icon-tile mint"><Globe2 size={20} /></div><h3>#{row.rank} · {row.name}</h3><p>Level {row.level} · {row.streak}-day streak · score {row.score}</p><button className="link-button" onClick={() => onDetails(`${row.name}: level ${row.level}, rank #${row.rank}, score ${row.score}.`)}>View profile</button></article>)}</div>}</section>;
}
function QuestView({ onToast }: { onToast: (message: string) => void }) {
  const utils = trpc.useUtils();
  const { data: quests = [] } = trpc.quests.list.useQuery();
  const addMutation = trpc.quests.add.useMutation({ onSuccess: () => { void utils.quests.list.invalidate(); onToast("A new daily quest was generated"); }, onError: (error) => onToast(error.message) });
  const completeMutation = trpc.quests.complete.useMutation({ onSuccess: (result) => { void utils.quests.list.invalidate(); void utils.dashboard.progress.invalidate(); onToast(`Quest complete · +${result.xpAwarded} XP · Level ${result.level}`); }, onError: (error) => onToast(error.message) });
  const generateQuest = () => {
    const pool = ["Try a 10 min stretch", "Walk 2,000 steps", "Log a mindful cooldown"];
    addMutation.mutate({ title: pool[Math.floor(Math.random() * pool.length)] });
  };
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Target size={15} /> Quests</div><h2>Small wins compound.</h2><p>Complete daily actions to earn 20 XP and unlock achievement badges.</p></div><button className="primary-button" onClick={generateQuest} disabled={addMutation.isPending}>Random quest <Sparkles size={16} /></button></div><div className="feature-grid">{quests.map((quest) => <article className={`card feature-card ${quest.completed ? "completed-card" : ""}`} key={quest.id}><div className="icon-tile violet-tile">{quest.completed ? <Award size={20} /> : <Target size={20} />}</div><h3>{quest.title}</h3><p>{quest.completed ? "Completed · Achievement badge earned." : "Complete this daily quest to earn +20 XP."}</p><button className="primary-button small" disabled={Boolean(quest.completed) || completeMutation.isPending} onClick={() => completeMutation.mutate({ id: quest.id })}>{quest.completed ? "Badge earned" : "Log progress"}<Check size={15} /></button></article>)}</div></section>;
}
function ChallengeView({ onToast, onDetails }: { onToast: (message: string) => void; onDetails: (message: string) => void }) {
  const [tab, setTab] = useState("Campus Challenges");
  const [proofFor, setProofFor] = useState<number | null>(null);
  const [proofUrl, setProofUrl] = useState("");
  const { data: challenges = [] } = trpc.community.challenges.useQuery();
  const utils = trpc.useUtils();
  const joinMutation = trpc.community.joinChallenge.useMutation({ onSuccess: () => { void utils.community.challenges.invalidate(); onToast("Challenge added to your progress"); }, onError: (error) => onToast(error.message) });
  const proofMutation = trpc.community.submitProof.useMutation({ onSuccess: (result) => { void utils.community.challenges.invalidate(); setProofFor(null); setProofUrl(""); onToast(result.message); }, onError: (error) => onToast(error.message) });
  const tabs = ["Campus Challenges", "Personal Challenges", "Challenges Completed"];
  const visible = tab === "Challenges Completed" ? challenges.filter(item => item.completed) : challenges;
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Trophy size={15} /> Challenges</div><h2>Collect proof of progress.</h2><p>Join a campus team challenge, track progress, and submit a proof link when you finish.</p></div></div><div className="feature-tabs">{tabs.map((item) => <button className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)}>{item}</button>)}</div><div className="feature-grid">{visible.map((item) => <article className="card feature-card" key={item.id}><div className={`icon-tile ${item.completed ? "mint" : "violet-tile"}`}>{item.completed ? <Award size={20} /> : <Trophy size={20} />}</div><h3>{item.title}</h3><p>{item.description}</p><small>{item.progress} / {item.target} {item.unit} · Campus team {item.teamProgress} / {item.target} ({item.teamParticipants} joined){item.proofStatus === "submitted" ? " · Proof under review" : ""}</small>{item.joined && !item.completed && proofFor === item.id && <div className="proof-form"><input value={proofUrl} onChange={(event) => setProofUrl(event.target.value)} placeholder="https://proof-link.example" /><button className="primary-button small" disabled={proofMutation.isPending || !proofUrl.trim()} onClick={() => proofMutation.mutate({ challengeId: item.id, proofUrl })}>Submit proof</button></div>}<div className="feature-actions"><button className="primary-button small" disabled={item.completed || joinMutation.isPending} onClick={() => item.completed ? onDetails(`${item.title}: completed and added to your proof of progress.`) : joinMutation.mutate({ challengeId: item.id })}>{item.completed ? "Completed" : item.joined ? "Continue" : `Join · +${item.xpReward} XP`}</button>{item.joined && !item.completed && item.proofStatus !== "submitted" && <button className="outline-button small" onClick={() => setProofFor(proofFor === item.id ? null : item.id)}>Add proof</button>}</div></article>)}</div></section>;
}
function AnalyticsView({ onDetails }: { onDetails: (message: string) => void }) {
  const weekly = [32, 58, 44, 76, 51, 84, 63];
  const { data: wellness } = trpc.engagement.wellnessIndex.useQuery();
  const { data: achievements = [] } = trpc.engagement.achievements.useQuery();
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Activity size={15} /> Analytics</div><h2>Your progress, in motion.</h2><p>Review verified activity, wellness factors, and achievements.</p></div></div><div className="analytics-grid"><article className="card analytics-card wellness-analytics-card"><div className="section-title"><HeartPulse size={18} /> Campus Wellness Index</div><div className="wellness-hero-score"><strong>{wellness?.score ?? 0}</strong><span>{wellness?.label ?? "Calculating…"}</span></div>{Object.entries(wellness?.breakdown ?? { activeRatio: 0, goalCompletion: 0, consistency: 0, participation: 0 }).map(([key, value]) => <div className="wellness-factor" key={key}><span>{key.replace(/([A-Z])/g, " $1")}</span><strong>{value}%</strong><i><b style={{ width: `${value}%` }} /></i></div>)}</article><article className="card analytics-card"><div className="section-title"><Activity size={18} /> Weekly activity</div><div className="bar-chart">{weekly.map((height, index) => <div className="bar-column" key={days[index]}><div className="bar" style={{ height: `${height}%` }} /><small>{days[index]}</small></div>)}</div><button className="link-button" onClick={() => onDetails("Weekly activity uses verified steps, runs, and workout minutes from the last seven days.")}>How this is calculated <ChevronRight size={14} /></button></article><article className="card analytics-card achievements-card"><div className="section-title"><Award size={18} /> Achievements</div><p className="section-subtitle">{achievements.filter(item => item.unlocked).length} of {achievements.length} unlocked</p><div className="achievement-list">{achievements.map((item) => <div className={`achievement-row ${item.unlocked ? "unlocked" : "locked"}`} key={item.id}><div className="badge-icon violet"><Award size={17} /></div><div><strong>{item.title}</strong><span>{item.unlocked ? "Unlocked" : item.description}</span></div><small>{item.unlocked ? "✓" : "Locked"}</small></div>)}</div></article><article className="card analytics-card monthly-card"><div className="section-title"><Zap size={18} /> Monthly progress</div><svg viewBox="0 0 600 170" preserveAspectRatio="none" role="img" aria-label="Thirty day progress trend"><path d="M0 142 C50 134 70 120 105 130 S165 104 200 112 S255 76 300 95 S355 60 402 70 S470 42 510 55 S565 26 600 32" fill="none" stroke="var(--violet)" strokeWidth="5" strokeLinecap="round" /></svg><div className="metric-strip"><div><strong>30</strong><span>days tracked</span></div><div><strong>{wellness?.score ?? 0}%</strong><span>wellness score</span></div><div><strong>{wellness?.verifiedActivities ?? 0}</strong><span>verified sessions</span></div></div></article></div></section>;
}
function LeaderboardView({ level, onDetails }: { level: number; onDetails: (message: string) => void }) {
  const { data: rows = [] } = trpc.community.leaderboard.useQuery();
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Award size={15} /> Leaderboard</div><h2>Your level moves your ranking.</h2><p>7-day score: 35% active ratio · 35% goal completion · 15% streak · 15% events.</p></div></div><div className="feature-grid">{rows.slice(0, 12).map((row) => <article className="card feature-card" key={row.userId}><div className="icon-tile violet-tile"><Trophy size={20} /></div><h3>#{row.rank} · {row.name}</h3><p>Level {row.level} · {row.streak}-day streak · score {row.score}</p><button className="link-button" onClick={() => onDetails(`${row.name}: campus rank #${row.rank}, level ${row.level}, rolling score ${row.score}.`)}>View details <ChevronRight size={14} /></button></article>)}</div></section>;
}
function FeatureView({ active, onToast, onDetails, onOpenProfile, onLogout, onRunSimulation, level, rank, userName, status, username: savedUsername, institution: savedInstitution, photoUrl: savedPhotoUrl, visibility: savedVisibility, levelUpCelebration: savedLevelUpCelebration, onProfileSaved }: { active: string; onToast: (message: string) => void; onDetails: (message: string) => void; onOpenProfile: () => void; onLogout: () => void; onRunSimulation: (type: "STEPS" | "RUN" | "HEART_RATE_SPIKE", value?: number) => void; level: number; rank: { name: string; icon: string; asset: string }; userName: string; status: string; username: string; institution: string; photoUrl: string; visibility: "public" | "friends" | "private"; levelUpCelebration: boolean; onProfileSaved: () => void }) {
  const [name, setName] = useState(userName);
  const [profileStatus, setProfileStatus] = useState(status);
  const [username, setUsername] = useState(savedUsername);
  const [institution, setInstitution] = useState(savedInstitution);
  const [photoUrl, setPhotoUrl] = useState(savedPhotoUrl);
  const [visibility, setVisibility] = useState<"public" | "friends" | "private">(savedVisibility);
  const [levelUpCelebration, setLevelUpCelebration] = useState(savedLevelUpCelebration);
  const profileMutation = trpc.auth.updateProfile.useMutation({ onSuccess: () => { onProfileSaved(); onToast("Profile saved"); }, onError: (error) => onToast(error.message) });
  if (active === "My Plan") return <PlanView onToast={onToast} onDetails={onDetails} />;
  if (active === "Campus Connect") return <ConnectView onToast={onToast} onDetails={onDetails} />;
  if (active === "Quests") return <QuestView onToast={onToast} />;
  if (active === "Challenges") return <ChallengeView onToast={onToast} onDetails={onDetails} />;
  if (active === "Analytics") return <AnalyticsView onDetails={onDetails} />;
  if (active === "Leaderboard") return <LeaderboardView level={level} onDetails={onDetails} />;
  if (active === "Rank Progress") return <RankProgressView level={level} rank={rank} />;
  if (active === "Settings") return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Settings2 size={15} /> Settings</div><h2>Control your FitQuest account.</h2><p>Choose what appears and how FitQuest celebrates your progress.</p></div></div><div className="feature-grid"><article className="card feature-card settings-preference-card"><div className="icon-tile violet-tile"><Sparkles size={20} /></div><h3>Level-up celebration</h3><p>Show a two-second full-screen animation whenever you reach a new level.</p><label className="setting-switch-row"><span><strong>{levelUpCelebration ? "Celebrations are on" : "Celebrations are off"}</strong><small>{levelUpCelebration ? "You’ll see the blue and light-green level-up moment." : "You’ll continue leveling up quietly."}</small></span><input type="checkbox" checked={levelUpCelebration} onChange={(event) => { const enabled = event.target.checked; setLevelUpCelebration(enabled); profileMutation.mutate({ name, status: profileStatus.trim() || null, username: username.trim() || null, institution: institution.trim() || null, photoUrl: photoUrl.trim() || null, visibility, levelUpCelebration: enabled }); }} /></label><span className="setting-save-note">Changes save instantly to your account.</span></article><article className="card feature-card"><div className="icon-tile violet-tile"><Settings2 size={20} /></div><h3>Profile changes</h3><p>Update name, username, institution, photo, status, and detailed preferences.</p><button className="primary-button small" onClick={onOpenProfile}>Open profile</button></article><article className="card feature-card"><div className="icon-tile mint"><Users size={20} /></div><h3>Remove friends</h3><p>Manage who can see your shared progress.</p><button className="outline-button small" onClick={() => onToast("Friend removal mode opened")}>Manage friends</button></article><article className="card feature-card"><div className="icon-tile coral"><ShieldCheck size={20} /></div><h3 className="danger-text">Logout</h3><p>End your current FitQuest session securely.</p><button className="danger-button" onClick={onLogout}>Log out</button></article></div></section>;
  const items = active === "My Plan" ? ["Mon · Low-impact strength", "Wed · 20 min run", "Fri · Mobility reset"] : active === "Quests" ? ["20 min walk · 70% complete", "1,000 steps · Active", "Recovery check-in · Today"] : active === "Challenges" ? ["Step Master · 5K steps", "Consistent · 14-day streak", "Wellness Pro · 3 quests"] : active === "Campus Connect" ? ["Sunrise Run · Main Ground", "Mindful Monday · Student Center", "Weekend Wellness · Sports Hall"] : active === "Leaderboard" ? ["Computer Science · #3", "Electronics & Comm. · #8", "Mechanical Engg. · #12"] : ["Weekly active minutes", "Verified activity", "XP earned from activity"];
  if (active === "Profile") return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Settings2 size={15} /> Profile & settings</div><h2>Keep your FitQuest profile current.</h2><p>Changes save to your account and remain after refresh and login.</p></div></div><div className="feature-form card"><label>Name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} /></label><label>Username<input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="soham_moves" maxLength={60} /></label><label>College / institution<input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="Your college or institution" maxLength={180} /></label><label>Profile photo URL<input value={photoUrl} onChange={(event) => setPhotoUrl(event.target.value)} placeholder="https://…" maxLength={500} /></label><label>Status<input value={profileStatus} onChange={(event) => setProfileStatus(event.target.value)} placeholder="e.g. Building consistency" maxLength={140} /></label><label>Progress visibility<select value={visibility} onChange={(event) => setVisibility(event.target.value as "public" | "friends" | "private")}><option value="public">Public · campus and friends</option><option value="friends">Friends only</option><option value="private">Private · only me</option></select></label><label className="setting-switch-row"><span><strong>Level-up celebration</strong><small>Show the two-second full-screen animation when you level up.</small></span><input type="checkbox" checked={levelUpCelebration} onChange={(event) => setLevelUpCelebration(event.target.checked)} /></label><div className="feature-actions"><button className="primary-button" disabled={profileMutation.isPending} onClick={() => profileMutation.mutate({ name, status: profileStatus.trim() || null, username: username.trim() || null, institution: institution.trim() || null, photoUrl: photoUrl.trim() || null, visibility, levelUpCelebration })}>{profileMutation.isPending ? "Saving…" : "Save profile"}</button><button className="outline-button" onClick={onOpenProfile}>Back to settings</button></div></div></section>;
  return <section className="feature-view"><div className="feature-header"><div><div className="eyebrow"><Sparkles size={15} /> {active}</div><h2>{active === "My Plan" ? "Your week, made achievable." : active === "Quests" ? "Small wins compound." : active === "Challenges" ? "Collect proof of progress." : active === "Campus Connect" ? "Move together on campus." : active === "Leaderboard" ? "See how your activity stacks up." : "Your progress, from verified activity."}</h2><p>Every action below is connected to your FitQuest activity flow.</p></div><button className="primary-button" onClick={() => active === "Campus Connect" ? onToast("Joined Sunrise Run") : active === "Quests" ? onRunSimulation("RUN", 20) : onToast(`${active} action saved`)}>{active === "Campus Connect" ? "Join event" : active === "Quests" ? "Log progress" : "Save update"}<ChevronRight size={16} /></button></div><div className="feature-grid">{items.map((item, index) => <article className="card feature-card" key={item}><div className={`icon-tile ${index % 2 ? "mint" : "violet-tile"}`}>{active === "My Plan" ? <Goal size={20} /> : active === "Campus Connect" ? <Users size={20} /> : active === "Leaderboard" ? <Trophy size={20} /> : <Check size={20} />}</div><h3>{item}</h3><p>{active === "My Plan" ? "Open session details and start when ready." : active === "Campus Connect" ? "View details, participation, and rewards." : "Validated by your account activity."}</p><button className="link-button" onClick={() => onToast(`${item.split(" · ")[0]} opened`)}>View details <ChevronRight size={14} /></button></article>)}</div></section>;
}
