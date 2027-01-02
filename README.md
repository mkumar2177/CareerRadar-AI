# CareerRadar AI

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=venom&height=230&color=0:0F172A,50:1D4ED8,100:38BDF8&text=CareerRadar%20AI&fontColor=FFFFFF&fontSize=58&fontAlignY=45&desc=Discover%20Opportunities.%20Build%20Your%20Future.&descAlignY=65&descSize=17&animation=fadeIn" width="100%" alt="CareerRadar AI Banner" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/GitHub_Actions-Automation-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22+-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Telegram-Notifications-26A5E4?style=flat-square&logo=telegram&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" />
  <img src="https://img.shields.io/badge/Development-In_Progress-orange?style=flat-square" />
</p>

<p align="center">
  <strong>An automated job and internship discovery platform.</strong>
  <br />
  Discover opportunities, evaluate eligibility, monitor job openings, and manage applications from one dashboard.
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-scoring-engine">Scoring Engine</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-deployment">Deployment</a>
</p>

---

## Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Automated Scanning Workflow](#-automated-scanning-workflow)
- [Eligibility & Scoring Engine](#-scoring-engine)
- [Dashboard Modules](#-dashboard-modules)
- [Database & Authentication](#-database--authentication)
- [Installation](#-installation)
- [Telegram Notifications](#-telegram-notifications)
- [Deployment](#-deployment)
- [Project Structure](#-project-structure)
- [Testing](#-testing)
- [Security](#-security)
- [Project Status](#-project-status)
- [Roadmap](#-roadmap)

---

## Overview

CareerRadar AI is an opportunity discovery and career tracking platform designed to simplify the process of finding relevant internships and job openings.

It automates opportunity collection from supported recruitment platforms, evaluates eligibility using configurable rules, calculates explainable match scores, and helps users manage their application journey.

The platform combines a scheduled scanning engine, Supabase-backed data storage, a React dashboard, and Telegram notifications.

### The Problem

- Job opportunities are distributed across multiple recruitment platforms.
- Manually checking career pages takes time.
- Eligibility requirements can be difficult to evaluate consistently.
- Tracking saved opportunities and application progress becomes inconvenient.
- Relevant openings can be missed without regular monitoring.

### The Solution

CareerRadar brings these workflows together through automated discovery, rule-based evaluation, centralized tracking, and notifications....

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=gradient" width="100%" alt="Section divider" />
</p>

## Key Features

<table>
<tr>
<td width="50%" valign="top">

### Opportunity Discovery

- Greenhouse job adapter
- Lever job adapter
- Opportunity normalization
- Basic duplicate detection

</td>
<td width="50%" valign="top">

### Intelligent Evaluation

- Rule-based eligibility checks
- Skills matching
- Role relevance evaluation
- Location matching
- Explainable scoring

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Career Management

- Personalized user profile
- Opportunity preferences
- Saved opportunities
- Application tracking

</td>
<td width="50%" valign="top">

### Automation & Notifications

- Scheduled GitHub Actions scans
- Supabase scan storage
- Telegram alerts
- Retry support for failed deliveries

</td>
</tr>
</table>

### Feature Workflow

```mermaid
flowchart LR
    A["Job Sources"] --> B["Opportunity Collection"]
    B --> C["Normalize & Deduplicate"]
    C --> D["Eligibility Check"]
    D --> E["Match Score"]
    E --> F["Dashboard"]
    E --> G["Telegram Alerts"]
    F --> H["Save Opportunity"]
    F --> I["Track Application"]

    classDef source fill:#1e3a8a,color:#fff,stroke:#60a5fa
    classDef process fill:#172554,color:#fff,stroke:#3b82f6
    classDef output fill:#064e3b,color:#fff,stroke:#34d399

    class A source
    class B,C,D,E process
    class F,G,H,I output
```

---

## Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,js,nodejs,supabase,postgres,github,githubactions,vercel&perline=5" alt="CareerRadar technology stack" />
</p>

| Layer | Technologies |
|---|---|
| Frontend | React, Vite |
| Programming Language | JavaScript |
| Backend Services | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Database Security | Row Level Security |
| Opportunity Sources | Greenhouse, Lever |
| Automation | GitHub Actions |
| Notifications | Telegram Bot API |
| Testing | Unit Tests |
| Frontend Deployment | Vercel |

---

## System Architecture

CareerRadar follows a modular workflow where the scanner collects and evaluates opportunities, Supabase stores application data, and the frontend presents the results.

```mermaid
flowchart TB
    subgraph SOURCES["Opportunity Sources"]
        GH["Greenhouse"]
        LV["Lever"]
    end

    subgraph SCANNER["CareerRadar Scanning Engine"]
        COLLECT["Source Adapters"]
        NORMALIZE["Normalize Opportunities"]
        DEDUPE["Deduplication"]
        ELIGIBILITY["Eligibility Evaluation"]
        SCORE["Match Scoring"]
    end

    subgraph BACKEND["Supabase Backend"]
        AUTH["Supabase Auth"]
        DB[("PostgreSQL Database")]
        RLS["Row Level Security"]
    end

    subgraph FRONTEND["React Dashboard"]
        PROFILE["Profile & Preferences"]
        OPPS["Opportunity Dashboard"]
        SAVED["Saved Opportunities"]
        TRACKER["Application Tracker"]
    end

    subgraph ALERTS["Notifications"]
        TELEGRAM["Telegram Bot"]
    end

    GH --> COLLECT
    LV --> COLLECT
    COLLECT --> NORMALIZE
    NORMALIZE --> DEDUPE
    DEDUPE --> ELIGIBILITY
    ELIGIBILITY --> SCORE
    SCORE --> DB

    AUTH --> RLS
    RLS --> DB

    DB --> OPPS
    DB --> SAVED
    DB --> TRACKER
    PROFILE --> DB

    SCORE --> TELEGRAM

    classDef source fill:#1d4ed8,color:#fff,stroke:#60a5fa
    classDef process fill:#172554,color:#fff,stroke:#3b82f6
    classDef storage fill:#064e3b,color:#fff,stroke:#34d399
    classDef ui fill:#4c1d95,color:#fff,stroke:#a78bfa

    class GH,LV source
    class COLLECT,NORMALIZE,DEDUPE,ELIGIBILITY,SCORE process
    class AUTH,DB,RLS storage
    class PROFILE,OPPS,SAVED,TRACKER,TELEGRAM ui
```

### Core Components

| Component | Responsibility |
|---|---|
| Source Adapters | Retrieve opportunities from supported platforms |
| Normalization | Convert listings into a consistent format |
| Deduplication | Reduce duplicate opportunity records |
| Eligibility Engine | Evaluate mandatory requirements |
| Scoring Engine | Calculate match scores |
| Supabase | Persist profiles, scans, and application data |
| React Dashboard | Display and manage opportunities |
| GitHub Actions | Execute scheduled scanning |
| Telegram | Deliver opportunity notifications |

---

## Automated Scanning Workflow

The scanner is designed to execute independently through GitHub Actions.

```mermaid
flowchart TD
    START(["Scheduled Workflow Starts"])
    SOURCE["Fetch Supported Job Sources"]
    VALIDATE{"Valid Response?"}
    NORMALIZE["Normalize Job Data"]
    DUPLICATE{"Already Exists?"}
    CHECK["Evaluate Eligibility"]
    SCORE["Calculate Match Score"]
    STORE["Store Scan Results"]
    ALERT{"Eligible & Alert Enabled?"}
    SEND["Send Telegram Alert"]
    END(["Scan Completed"])

    START --> SOURCE
    SOURCE --> VALIDATE
    VALIDATE -->|Yes| NORMALIZE
    VALIDATE -->|No| END
    NORMALIZE --> DUPLICATE
    DUPLICATE -->|Yes| END
    DUPLICATE -->|No| CHECK
    CHECK --> SCORE
    SCORE --> STORE
    STORE --> ALERT
    ALERT -->|Yes| SEND
    ALERT -->|No| END
    SEND --> END

    classDef start fill:#064e3b,color:#fff,stroke:#34d399
    classDef action fill:#172554,color:#fff,stroke:#60a5fa
    classDef decision fill:#78350f,color:#fff,stroke:#fbbf24

    class START,END start
    class SOURCE,NORMALIZE,CHECK,SCORE,STORE,SEND action
    class VALIDATE,DUPLICATE,ALERT decision
```

### Scanning Capabilities

- Automated source collection.
- Normalized opportunity records.
- Basic duplicate handling.
- Eligibility and match score calculation.
- Supabase scan storage.
- Telegram notification delivery.

---

## Eligibility & Scoring Engine

CareerRadar evaluates eligibility separately from the overall match score.

**Important:** A high match score cannot override a mandatory eligibility failure. Missing graduation-batch or branch evidence is treated as requiring verification rather than automatic disqualification.

### Match Score Distribution

| Component | Weight |
|---|---:|
| Skills Match | 40 |
| Role Relevance | 25 |
| Location Match | 20 |
| Eligibility Confidence | 15 |
| **Total** | **100** |

```mermaid
flowchart TD
    A["Opportunity Received"] --> B["Check Mandatory Eligibility"]
    B --> C{"Mandatory Requirement Failed?"}
    C -->|Yes| D["Mark Ineligible"]
    C -->|No| E{"Information Missing?"}
    E -->|Yes| F["Mark Requires Verification"]
    E -->|No| G["Continue Evaluation"]
    F --> G
    G --> H["Calculate Skills Score"]
    H --> I["Calculate Role Relevance"]
    I --> J["Calculate Location Score"]
    J --> K["Calculate Eligibility Confidence"]
    K --> L["Generate Match Score"]
    L --> M["Return Explained Result"]

    classDef decision fill:#78350f,color:#fff,stroke:#fbbf24
    classDef process fill:#172554,color:#fff,stroke:#60a5fa
    classDef output fill:#064e3b,color:#fff,stroke:#34d399

    class C,E decision
    class A,B,G,H,I,J,K,L process
    class D,F,M output
```

### Scoring Visualization

<p align="center">
  <img src="https://quickchart.io/chart?width=650&height=300&backgroundColor=white&c=%7B%22type%22%3A%22doughnut%22%2C%22data%22%3A%7B%22labels%22%3A%5B%22Skills%20%2840%29%22%2C%22Role%20%2825%29%22%2C%22Location%20%2820%29%22%2C%22Eligibility%20%2815%29%22%5D%2C%22datasets%22%3A%5B%7B%22data%22%3A%5B40%2C25%2C20%2C15%5D%2C%22backgroundColor%22%3A%5B%22%232563EB%22%2C%22%230D9488%22%2C%22%23F59E0B%22%2C%22%237C3AED%22%5D%7D%5D%7D%2C%22options%22%3A%7B%22plugins%22%3A%7B%22legend%22%3A%7B%22position%22%3A%22bottom%22%7D%7D%7D%7D" width="80%" alt="CareerRadar scoring distribution chart" />
</p>

Each scan result includes component-level explanations rather than only returning a final score.

---

## Dashboard Modules

The authenticated React dashboard is organized around the following modules:

| Module | Purpose |
|---|---|
| Dashboard | View discovered opportunities |
| Profile | Manage user information |
| Preferences | Configure opportunity preferences |
| Saved Opportunities | Manage shortlisted jobs |
| Application Tracker | Track application progress |
| Notification Settings | Configure Telegram alerts |
| AI Assistant | Displays provider configuration status |

> **Screenshots:** Actual dashboard screenshots can be added here after capturing the deployed interface. No placeholder screenshots are presented as real application functionality.

---

## Database & Authentication

CareerRadar uses Supabase for authentication and persistent data storage.

```mermaid
flowchart TD
    USER["User"] --> LOGIN["Supabase Authentication"]
    LOGIN --> PROFILE["Owner Profile"]
    PROFILE --> POLICY["RLS Policies"]
    POLICY --> DB[("PostgreSQL")]
    DB --> SCANS["Opportunity Scans"]
    DB --> SAVED["Saved Opportunities"]
    DB --> APPLICATIONS["Application Records"]
    DB --> PREFERENCES["User Preferences"]

    classDef auth fill:#1d4ed8,color:#fff,stroke:#60a5fa
    classDef database fill:#064e3b,color:#fff,stroke:#34d399

    class USER,LOGIN,PROFILE,POLICY auth
    class DB,SCANS,SAVED,APPLICATIONS,PREFERENCES database
```

### Database Setup

1. Create a project at [Supabase](https://supabase.com/).
2. Open the SQL Editor.
3. Execute `supabase/schema.sql`.
4. Execute `supabase/migrations/20261216_career_profiles.sql`.
5. Enable email/password authentication.
6. Configure the project URL and publishable key.

**Account configuration:** The current setup is designed for a single owner account. Apply the schema and migration before signup, and restrict public access until the owner has claimed the first signup.

---

## Installation

### Prerequisites

- Node.js 22 LTS
- Git
- VS Code
- Supabase project for hosted backend functionality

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

Copy `.env.example` to `.env`.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

The scanner's secret key is optional for local dry runs. It must only be configured in trusted server-side environments.

### 4. Run the Development Server

```bash
npm run dev
```

Open the local Vite URL displayed in the terminal.

### 5. Run Unit Tests

```bash
npm test
```

### 6. Run the Scanner

```bash
npm run scan
```

A credential-free dry run is supported when scanner credentials are not configured.

---

## Telegram Notifications

CareerRadar integrates with the Telegram Bot API to deliver eligible opportunity alerts.

### Configuration

1. Open [@BotFather](https://t.me/BotFather).
2. Create a new bot using `/newbot`.
3. Copy the generated bot token.
4. Send a message to your bot.
5. Retrieve your `chat.id` using the Telegram Bot API.
6. Configure the environment variables:

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

Enable Telegram notifications in Notification Settings.

**Notification behavior:**
- Maximum 10 eligible alerts per scan.
- Failed deliveries remain unmarked.
- Failed alerts can be retried during a later scan.

---

## Deployment

### Frontend Deployment — Vercel

<p align="center">
  <img src="https://skillicons.dev/icons?i=vercel,react,vite,supabase" alt="Deployment technologies" />
</p>

1. Import the private GitHub repository into [Vercel](https://vercel.com/).
2. Set the project root to `careerradar` if required.
3. Configure the frontend environment variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

4. Deploy using the configured Vite build.

Build locally:

```bash
npm run build
```

Production output directory: `dist`

**Never add `SUPABASE_SECRET_KEY` to frontend build variables.**

### Scanner Deployment — GitHub Actions

<p align="center">
  <img src="https://skillicons.dev/icons?i=github,githubactions" alt="GitHub Actions" />
</p>

GitHub Actions enables scheduled scanning without requiring your local machine to remain online.

Add the following repository secrets:

| Secret | Description |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Scanner database access |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token |
| `TELEGRAM_CHAT_ID` | Telegram recipient ID |

Then navigate to:

`Repository → Actions → CareerRadar scan → Run workflow`

Scheduled monitoring is considered active only after a scheduled run succeeds. GitHub scheduled workflows can start later than their configured time.

### Deployment Workflow

```mermaid
flowchart TD
    A["Local Development"] --> B["Git Commit & Push"]
    B --> C["Private GitHub Repository"]
    C --> D["Vercel Frontend Deployment"]
    C --> E["GitHub Actions Scanner"]
    D --> F["Hosted React Dashboard"]
    E --> G["Scheduled Opportunity Scans"]
    G --> H["Supabase Storage"]
    G --> I["Telegram Alerts"]
    H --> F

    classDef source fill:#172554,color:#fff,stroke:#60a5fa
    classDef deploy fill:#1d4ed8,color:#fff,stroke:#93c5fd
    classDef output fill:#064e3b,color:#fff,stroke:#34d399

    class A,B,C source
    class D,E deploy
    class F,G,H,I output
```

---

## Project Structure

```text
careerradar/
│
├── src/
│   ├── config.js
│   └── ...                    # React application modules
│
├── public/
│   └── ...                    # Static assets and PWA files
│
├── supabase/
│   ├── schema.sql
│   ├── migrations/
│   │   └── 20261216_career_profiles.sql
│   └── ...                    # Supabase configuration
│
├── .env.example
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## Testing & Validation

Run these commands before deployment:

```bash
npm test
npm run build
npm audit
npm run scan
```

Current unit tests cover eligibility evaluation and adapter normalization.

---

## Security

Security practices followed by the project:

- Keep `.env` out of version control.
- Never expose Supabase secret keys in frontend code.
- Use GitHub Actions secrets for scanner credentials.
- Apply database RLS policies before public deployment.
- Restrict public access until the owner account is initialized.

---

## Project Status

| Area | Status |
|---|---|
| Greenhouse & Lever adapters | Implemented |
| Opportunity normalization | Implemented |
| Basic deduplication | Implemented |
| Rule-based eligibility | Implemented |
| Match scoring | Implemented |
| Supabase scan storage | Implemented |
| Telegram integration | Implemented |
| GitHub Actions scanning | Implemented |
| React dashboard | Implemented |
| Profile and preferences | Implemented |
| Saved opportunities | Implemented |
| Application tracker | Implemented |
| Supabase live authentication | Not yet verified |
| RLS isolation | Not yet verified |
| Telegram live delivery | Not yet verified |
| AI provider integration | Not implemented |
| Deadline reminders | Not implemented |
| Email and web push | Not implemented |

### Important Limitations

- Supabase signup, login, profile persistence, and RLS isolation have not been verified against a live project.
- Saved opportunity writes and application tracking require live backend testing.
- Telegram delivery has not been verified end-to-end.
- The AI Assistant page currently reports that its provider is not configured.
- Eligibility and match scoring are currently rule-based, not AI-generated.
- The PWA installation and mobile responsive behavior have not been browser-tested....
- Offline support covers the application shell, not live opportunity or API data.

---

## Roadmap

- [ ] Add more verified job and internship sources.
- [ ] Implement deadline reminders and reports.
- [ ] Add email and web push notifications.
- [ ] Integrate an AI provider for opportunity analysis.
- [ ] Complete live Supabase authentication and RLS testing.
- [ ] Validate PWA installation and mobile responsiveness.
- [ ] Expand automated testing and monitoring.

---

## License

This project is currently under development. Add a license file before distributing it under an open-source license.

---

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,50:1D4ED8,100:38BDF8&height=120&section=footer" width="100%" alt="Footer banner" />
  <strong>CareerRadar AI</strong>
  <br />
  Discover Opportunities. Evaluate Eligibility. Track Your Career.
  <br /><br />
  Developed by <a href="https://github.com/mkumar2177">MK Umar .... umar</a>
  <br />
  <a href="https://github.com/mkumar2177">GitHub</a> •
  <a href="https://mkumar2177-portfolio.vercel.app/">Portfolio</a>
</p>
