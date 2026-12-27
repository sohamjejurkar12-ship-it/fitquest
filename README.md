# FitQuest 🏆

### Gamified Fitness & Campus Wellness Platform

**Make fitness a habit. Turn consistency into achievement.**

FitQuest is a gamified fitness and campus wellness platform designed to encourage healthier lifestyles through daily challenges, activity tracking, achievements, social engagement and competitive leaderboards.

The platform combines fitness tracking with game-inspired progression systems, making physical activity more engaging, measurable and community-driven.

Originally developed as a Smart India Hackathon project, FitQuest aims to bridge the gap between personal fitness and campus-wide wellness.

---

## 🌟 Vision

Our vision is to create an interactive fitness ecosystem where individuals build consistent exercise habits, track their progress and participate in a community that encourages healthy competition.

Rather than treating fitness as an isolated activity, FitQuest transforms it into a continuous journey of challenges, achievements and personal improvement.

---

## ✨ Core Features

### 1. Personalised Fitness Experience
- Personalisation quiz during onboarding.
- Fitness preference selection.
- Personalised daily challenges.
- Individual progress tracking.

### 2. Daily Quests
- Daily fitness challenges.
- Customisable quests.
- Task completion checklists.
- XP rewards for completed challenges.
- Daily progress tracking.

### 3. Progress Dashboard
Monitor your fitness journey through:
- Daily step count.
- Active minutes.
- Calories and activity metrics where supported.
- Experience points (XP).
- Daily and weekly progress charts.
- Activity completion indicators.

### 4. Gamification System

FitQuest uses a progression-based reward system to encourage consistency.

**Experience Points (XP)**
- Complete quests to earn XP.
- Earn rewards for consistent participation.
- Track accumulated experience.
- Progress through increasingly challenging levels.

**Ranks and Achievements**

The planned ranking system includes:

| Rank | Description |
|---|---|
| Beginners | Starting the fitness journey |
| Gold | Building consistency |
| Diamond | Demonstrating strong progress |
| Disciplined | Maintaining long-term habits |
| King | Achieving advanced milestones |
| Emperor | Reaching the highest achievement tier |

### 5. Campus FitQuest
A dedicated fitness environment for educational institutions.

Features include:
- Campus-specific challenges.
- Student leaderboards.
- Inter-college fitness competitions.
- Campus wellness events.
- Community participation.

### 6. Campus Connect
A community-oriented module designed to connect users through:
- Fitness events.
- Group challenges.
- Campus activities.
- Social engagement.

### 7. Friends and Social Features
- Manage friends.
- View social progress.
- Participate in friendly competition.
- Remove friends from the friends list.

### 8. Dual-Mode Architecture

FitQuest is designed around two distinct user experiences.

| Mode | Target Audience | Focus |
|---|---|---|
| Campus FitQuest | Students | Campus challenges, leaderboards and student wellness |
| Adult Fitness | Adults and faculty | Individual fitness goals and activity consistency |

---

## 🧠 Technology Stack

The intended technology architecture uses modern web-development tools.

| Category | Technology |
|---|---|
| Framework | Next.js 14+ |
| Language | TypeScript |
| UI Styling | Tailwind CSS |
| Components | Shadcn UI |
| Icons | Lucide Icons |
| Animations | Framer Motion |
| State Management | React Context |
| Data Fetching | TanStack Query v5 |
| Charts | Recharts |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | Auth.js / NextAuth.js |

---

## 🏗️ Project Architecture

The intended architecture separates the frontend, business logic, database and authentication layers.

```text
FitQuest/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── assets/
│
├── src/
│   ├── app/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── quests/
│   │   ├── leaderboard/
│   │   ├── friends/
│   │   └── settings/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── dashboard/
│   │   ├── quests/
│   │   └── gamification/
│   │
│   ├── lib/
│   ├── hooks/
│   ├── context/
│   ├── services/
│   └── types/
│
├── prisma/
│   └── schema.prisma
│
├── server/
│
├── styles/
│
├── package.json
├── tsconfig.json
└── README.md
```

*This is a proposed architectural reference. The actual repository structure may differ.*

---

## 🎮 XP and Level Progression

FitQuest uses a custom XP-based progression system.

Core principles:
- Quest completion awards XP.
- New custom quests have a planned reward of 20 XP upon completion.
- Each quest should award XP only once per completion cycle.
- Level progression uses increasing XP requirements.
- XP resets after a successful level increase.
- Achievements and ranks reflect long-term participation.

The XP system is designed to reward consistency rather than simply the number of activities performed.

---

## 🚀 Getting Started

### Prerequisites

Install the following:

- Node.js (LTS recommended).
- npm.
- Git.
- VS Code or another code editor.

If the repository contains a configured PostgreSQL backend, install PostgreSQL as well.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/FitQuest.git
```

### 2. Navigate to the project

```bash
cd FitQuest
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file if required by your project.

Example configuration:

```env
DATABASE_URL="your_database_connection"
AUTH_SECRET="your_auth_secret"
```

Do not commit actual credentials or secrets.

### 5. Run the development server

```bash
npm run dev
```

### 6. Open the application

Visit:

`http://localhost:3000`

**Note:** These instructions assume the repository uses the planned Next.js architecture. Adjust commands and environment configuration if your current repository uses Vite or a different setup.

---

## 🔮 Future Development Roadmap

### Phase 1 — Core Experience
- [x] Initial UI and dashboard concept
- [x] Daily quest interface concept
- [ ] Complete authentication
- [ ] Persistent user profiles
- [ ] Reliable quest completion and XP tracking

### Phase 2 — Gamification
- [ ] Complete level progression system
- [ ] Rank and badge management
- [ ] Achievement notifications
- [ ] Streak tracking
- [ ] Custom quest creation

### Phase 3 — Social and Campus
- [ ] Friends management
- [ ] Campus leaderboards
- [ ] Campus challenges
- [ ] Events and community participation

### Phase 4 — Fitness Integrations
- [ ] Google Fit / Health Connect integration
- [ ] Apple Health integration
- [ ] Activity synchronisation
- [ ] More detailed fitness analytics

### Phase 5 — Intelligent Personalisation
- [ ] Adaptive fitness challenges
- [ ] Personalised activity recommendations
- [ ] Progress-based difficulty adjustment
- [ ] AI-assisted wellness insights

---

## 🔐 Privacy and Security

FitQuest is intended to handle personal fitness and account information responsibly.

Planned principles include:
- Secure authentication.
- Protected user information.
- Appropriate access controls.
- Secure database operations.
- Minimal collection of personal information.
- Clear consent for external fitness integrations.

---

## 🤝 Contributing

Contributions, suggestions, bug reports and feature improvements are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request with a clear description.

---

## ⚠️ Project Status

FitQuest is an evolving development project.

The interface and product concepts have been explored, while backend functionality, authentication, persistent storage, fitness integrations and production readiness remain subject to implementation and testing.

Not every feature listed in this README should be assumed to be operational in the current build.

---

## 👥 Project Purpose

FitQuest was conceived as a solution to encourage physical activity, healthier habits and social participation among students and adults.

By combining gamification, personalised challenges and community engagement, the project aims to make fitness more accessible, engaging and sustainable.

---

## 💡 Project Motto

**Challenge Yourself. Build Consistency. Level Up Your Life.**

*FitQuest — Every Step Counts.*
