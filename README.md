# coopl

**English** | [ไทย](README.th.md)

[![Site](https://github.com/psrisuphan/coopl/actions/workflows/site.yml/badge.svg)](https://github.com/psrisuphan/coopl/actions/workflows/site.yml)

A web app for filling in a department's internship documents and keeping a daily internship log. It runs entirely in the browser, and the interface is available in Thai and English.

**Live site:** https://psrisuphan.github.io/coopl/

![Welcome page of coopl](docs/images/en/welcome.png)

## Features

- **Home dashboard:** signed-in students see the internship progress ring, current week, scheduled workdays and recorded days, plus the next action for today. Missing workdays link straight to their editors, upcoming document deadlines appear near the top, and a dismissible prompt offers to add company details for autofill.
- **Daily log (CPE-PT-02):** monthly and weekly calendars show recorded, missing, leave, holiday and reserve days. The weekly view includes 14 reserve days for possible extensions. Open any day to record notes, hours, problems and solutions, reuse the previous work note or copy one note to several empty workdays. Build a filled CPE-PT-02 PDF for a selected date range, along with CSV, Excel and monthly reports. Sign in with Google to use the log.
- **Internship documents:** fill in forms CPE-PT-01 and CPE-PT-03 to 09 with a live preview, then download a PDF. PT-04 and PT-06 fill company address parts from the profile, PT-05 work plan rows can be reordered by dragging, and a collapsible checklist highlights missing details before download. No account is needed, and what you type into a form never leaves your device unless you enable account sync.
- **Document tracker:** track submission status and optional deadlines for all nine forms, grouped by internship stage. Signed-in students sync tracker changes with their account, and upcoming or overdue deadlines appear on the home page.
- **Drafts:** edits autosave in the current tab. You can keep a draft on this device, or opt in per form to sync it with your account. Cloud drafts use revisions so a stale device reloads or asks before replacing newer work, and failed saves can be retried.
- **Getting started:** first sign-in asks only for internship dates and the privacy notice, so you can start logging immediately. Optional profile sections cover student, company, contacts (supervisors, coordinators and other people on documents) and working details. Monday through Friday is the default schedule, excluding Thai public holidays, and can be changed at any time.

## Screens

| Home dashboard | Daily log calendar |
| --- | --- |
| ![Home dashboard with progress, missing-day reminder and document deadlines](docs/images/en/home.png) | ![Daily log calendar with status counts and recorded entries](docs/images/en/calendar.png) |

| Document tracker | Document editor |
| --- | --- |
| ![Document tracker grouped by internship stage with statuses and deadlines](docs/images/en/documents.png) | ![CPE-PT-04 editor with live preview and review checklist](docs/images/en/editor.png) |

## Tech stack

- [React](https://react.dev), [TypeScript](https://www.typescriptlang.org) and [Vite](https://vite.dev)
- [pdf-lib](https://pdf-lib.js.org) for making PDFs in the browser
- [Supabase](https://supabase.com) for Google sign-in and the database
- [Vitest](https://vitest.dev) for tests
- GitHub Actions and GitHub Pages for deployment

## Getting started

### Prerequisites

- Node.js 24 or later
- A Supabase project and a Google OAuth client, only if you need sign-in and the daily log

### Installation

```bash
git clone https://github.com/psrisuphan/coopl.git
cd coopl
npm install
npm run dev
```

Open http://localhost:5173. The documents work right away.

### Configuration

To enable sign-in and the daily log, copy `.env.example` to `.env.local` and fill in these values. [docs/SETUP.md](docs/SETUP.md) explains how to get them.

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run all tests |
| `npm run typecheck` | Check types only |
| `npm run build` | Check types, then build the site into `dist/` |
| `npm run preview` | Serve the built site locally |

## Project structure

```text
src/
├─ app/           Page frame, routes and navigation
├─ features/      Pages of each feature: account, dailyLog, documents and portal
├─ controllers/   State of each page
├─ handlers/      What happens when the user does something
├─ services/      Tasks, using repositories through their interfaces
├─ containers/    Which repository each service uses
├─ repositories/  Reading and writing data
├─ interfaces/    What a repository must be able to do
├─ rules/         Business rules, as pure functions
├─ models/        The shape of the data
├─ data/          Plain data: forms, holidays and texts
└─ shared/        Components, hooks and styles used by several features
docs/             Technical documentation
migrations/       Database structure and access rules
scripts/          Tools that regenerate data files
tests/            Automated tests
```

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) describes the layers. Each of them has one folder per feature.

## Deployment

Every push to `main` is tested, built and published to GitHub Pages by [site.yml](.github/workflows/site.yml). Pull requests are tested but not published.

## Documentation

- [Architecture](docs/ARCHITECTURE.md): layers, where each rule lives, and how to change a form
- [Setup](docs/SETUP.md): configuring Supabase, Google sign-in and GitHub
- [Database](docs/database/README.md): tables, access rules and migrations
- [API](docs/api/README.md): every request the site makes

## Disclaimer

This is a personal project. It is not an official system of any institution.
