# CareerRadar AI

<p align="center">
  <img src="https://img.shields.io/badge/CareerRadar-AI-2563EB?style=for-the-badge" alt="CareerRadar AI" />
  <img src="https://img.shields.io/badge/React-Vite-646CFF?style=for-the-badge&logo=react" alt="React and Vite" />
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Status-Active_Development-orange?style=for-the-badge" alt="Development Status" />
</p>

<p align="center">
  <strong>An automated internship and job opportunity discovery platform.</strong>
  <br />
  Discover relevant opportunities, evaluate eligibility, track applications, and receive notifications from one dashboard.
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#features">Features</a> •
  <a href="#technology-stack">Tech Stack</a> •
  <a href="#getting-started">Installation</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#project-status">Project Status</a>
</p>

---

## Overview

CareerRadar AI is a job and internship monitoring platform designed to simplify opportunity discovery and application tracking.

It collects job listings from supported career platforms, evaluates opportunities against user-defined preferences, and generates explainable eligibility and match scores.

The platform combines automated scanning, a personalized dashboard, application management, and Telegram notifications to help users keep track of relevant opportunities.

## Features

| Feature | Description |
|---|---|
| Opportunity Discovery | Collects listings through Greenhouse and Lever adapters. |
| Automated Scanning | Runs scheduled scans using GitHub Actions. |
| Eligibility Evaluation | Applies rule-based eligibility checks independently of match scores. |
| Match Scoring | Evaluates skills, role relevance, location, and eligibility confidence. |
| Explainable Results | Displays individual scoring components and explanations. |
| Personalized Profile | Stores user profile and opportunity preferences. |
| Saved Opportunities | Keeps track of shortlisted opportunities. |
| Application Tracker | Organizes application progress. |
| Telegram Alerts | Sends notifications for eligible opportunities. |
| Dashboard | Provides an authenticated React-based interface. |
| PWA Support | Includes a web app manifest and offline application shell. |

## Eligibility & Match Scoring

CareerRadar evaluates eligibility separately from the overall match score.

A high match score cannot override a mandatory eligibility failure. Missing graduation-batch or branch information is treated as requiring verification rather than automatic disqualification.

### Scoring Model

| Component | Weight |
|---|---:|
| Skills Match | 40 |
| Role Relevance | 25 |
| Location Match | 20 |
| Eligibility Confidence | 15 |
| **Total** | **100** |

Each scan result includes component-level explanations to make opportunity evaluation more transparent.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite |
| Language | JavaScript |
| Backend & Database | Supabase, PostgreSQL |
| Authentication | Supabase Auth |
| Database Security | Row Level Security (RLS) |
| Job Sources | Greenhouse, Lever |
| Automation | GitHub Actions |
| Notifications | Telegram Bot API |
| Testing | Unit Tests |
| Deployment | Vercel |

## Architecture Overview

```mermaid
flowchart TD
    A[CareerRadar Scanner] --> B[Job Source Adapters]
    B --> C[Greenhouse / Lever]
    C --> D[Opportunity Normalization]
    D --> E[Deduplication]
    E --> F[Eligibility Evaluation]
    F --> G[Match Scoring]
    G --> H[Supabase Database]
    G --> I[Telegram Notifications]
    H --> J[React Dashboard]
    J --> K[Saved Opportunities]
    J --> L[Application Tracker]
    J --> M[User Profile & Preferences]
```

## Getting Started

### Prerequisites

- Node.js 22 LTS
- Git
- VS Code
- A Supabase project for backend functionality

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/careerradar.git
cd careerradar
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and configure:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

The scanner's Supabase secret key is optional for local dry runs and must only be configured in trusted server-side environments.

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 5. Run Tests

```bash
npm test
```

Unit tests can run without Supabase credentials or live external services.

### 6. Run the Scanner

```bash
npm run scan
```

Without scanner credentials, the scanner supports a credential-free dry run.

## Supabase Configuration

CareerRadar uses Supabase for authentication, persistent storage, and database access.

1. Create a project at [Supabase](https://supabase.com/).
2. Open the SQL Editor.
3. Execute `supabase/schema.sql`.
4. Execute `supabase/migrations/20261216_career_profiles.sql`.
5. Enable email/password authentication.
6. Configure the project URL and publishable key in your environment.

**Important:** Apply the schema and migration before signup. The current configuration is designed for a single owner account. Keep public access restricted until the owner account has been created.

The scanner also requires server-side configuration:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Never expose `SUPABASE_SECRET_KEY` in frontend environment variables or commit it to GitHub.

## Telegram Notifications

CareerRadar supports Telegram alerts for eligible opportunities.

### Setup

1. Open Telegram and message [@BotFather](https://t.me/BotFather).
2. Create a bot using `/newbot`.
3. Copy the generated bot token.
4. Send a message to your bot.
5. Retrieve your Telegram `chat.id` using the Telegram Bot API.
6. Configure the following variables:

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

Enable Telegram notifications in the dashboard's Notification Settings.

Each scan sends up to 10 eligible alerts. Failed deliveries remain available for retry during a later scan.

## Deployment

### Frontend — Vercel

1. Import your private GitHub repository into [Vercel](https://vercel.com/).
2. Set the project root to `careerradar` if required.
3. Configure:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

4. Deploy using the production build configuration.

Build locally before deployment:

```bash
npm run build
```

The production output directory is `dist`.

**Security:** Do not add the Supabase secret key to Vercel frontend build variables.

### Automated Scanner — GitHub Actions

GitHub Actions can run scheduled scans without keeping your laptop switched on.

Configure these repository secrets:

| Secret | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Scanner database access |
| `TELEGRAM_BOT_TOKEN` | Telegram bot authentication |
| `TELEGRAM_CHAT_ID` | Notification recipient |

Then navigate to:

`GitHub Repository → Actions → CareerRadar scan`

Use **Run workflow** to trigger a manual scan.

Scheduled monitoring is considered active only after a scheduled run succeeds. GitHub scheduled workflows may start later than their configured time.

## Project Structure

```text
careerradar/
│
├── src/                       # React frontend
├── public/                    # Static assets and PWA files
├── supabase/
│   ├── schema.sql             # Database schema
│   └── migrations/            # Database migrations
│
├── src/config.js              # Source configuration
├── .env.example               # Environment template
├── package.json               # Dependencies and scripts
├── vite.config.js             # Vite configuration
└── README.md
```

## Testing & Validation

Run the following commands before deployment:

```bash
npm test
npm run build
npm audit
npm run scan
```

Unit tests cover eligibility evaluation and adapter normalization.

## Project Status & Limitations

### Implemented

- Greenhouse and Lever source adapters.
- Opportunity normalization and basic deduplication.
- Rule-based eligibility evaluation and match scoring.
- Supabase scan storage integration.
- Telegram notification integration.
- Scheduled GitHub Actions scanner.
- Authenticated React/Vite dashboard implementation.
- User profile and preferences.
- Saved opportunities and application tracker.
- PWA manifest, service worker, and offline application shell.

### Pending Verification

The application has not yet been connected to a live Supabase project for end-to-end validation. The following require live testing:

- Signup and login flows.
- Profile persistence and RLS isolation.
- Saved opportunity and application tracker writes.
- Telegram notification delivery.
- PWA installation and mobile responsiveness.

### Not Implemented

- Deadline reminders and reports.
- Email and web push notifications.
- AI provider integration and AI-powered analysis.
- Account-based end-to-end acceptance tests.

The AI Assistant page currently reports that its provider is not configured. The existing eligibility and scoring system is rule-based, not an AI-generated assessment.

## Security Notes

- Keep `.env` out of version control.
- Never expose Supabase secret keys in frontend code.
- Use GitHub Actions secrets for automated scanner credentials.
- Restrict public access until the owner account has been initialized.
- Review Supabase RLS policies before enabling a public deployment.

## Future Roadmap

- [ ] Add more verified job and internship sources.
- [ ] Implement deadline reminders and reporting.
- [ ] Add email and web push notifications.
- [ ] Integrate an AI provider for opportunity analysis.
- [ ] Complete live Supabase authentication and RLS testing.
- [ ] Validate PWA installation and mobile responsiveness.
- [ ] Expand automated testing and monitoring.

## License

This project is currently under development. Add a license file before distributing it under an open-source license.

---

<p align="center">
  <strong>CareerRadar AI</strong>
  <br />
  Discover opportunities. Evaluate eligibility. Track your career progress.
  <br /><br />
  Built by <a href="https://github.com/mkumar2177">MK Umar</a>
</p>