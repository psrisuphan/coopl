# coopl

[![Site](https://github.com/psrisuphan/coopl/actions/workflows/site.yml/badge.svg)](https://github.com/psrisuphan/coopl/actions/workflows/site.yml)

A web app for filling in a department's internship documents and keeping a daily internship log. It runs entirely in the browser, and the interface is in Thai.

**Live site:** https://psrisuphan.github.io/coopl/

![Home page of coopl](docs/images/home.png)

## Features

- **Internship documents:** fill in forms CPE-PT-01 and CPE-PT-03 to 09 with a live preview, then download a PDF. No account is needed, and what you type into a form never leaves your device.
- **Calendar** — Open today’s entry from the homepage during your internship. The weekly view includes 14 extra days for possible extensions. Entries on those days stay outside official totals and the default PT-02 range until you extend the end date.
- **Daily log (CPE-PT-02):** turn saved calendar entries into a filled PDF for a selected date range. You can add work hours, problems and solutions, and supervisor details without changing your notes. CSV, Excel and monthly reports are also available. Requires signing in with Google.
- **Getting started** — Enter your internship dates and accept the privacy notice. You can log work immediately. Monday through Friday is the default, excluding Thai public holidays.
- **Profile** — Change your usual workdays at any time or add optional student, company and supervisor details for document autofill. The calendar ring tracks elapsed time. The workdays remaining count excludes today and uses the same schedule across the entire internship.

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

- [Improvement plan](docs/IMPROVEMENTS.md) covers product goals, proposed changes, estimates, and how to resume work.
- [Architecture](docs/ARCHITECTURE.md): layers, where each rule lives, and how to change a form
- [Setup](docs/SETUP.md): configuring Supabase, Google sign-in and GitHub
- [Database](docs/database/README.md): tables, access rules and migrations
- [API](docs/api/README.md): every request the site makes

## Disclaimer

This is a personal project. It is not an official system of any institution.
