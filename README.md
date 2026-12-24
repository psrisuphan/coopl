# coopl

A web app for cooperative education students. The interface is in Thai.

Live site: https://psrisuphan.github.io/coopl/

- **Documents:** fill in forms CPE-PT-01 and CPE-PT-03 to 09 with a live preview, then download a PDF. No account is needed. The PDF is made in the browser, and what you type into a form never leaves your device.
- **Daily log (CPE-PT-02):** record each day on a calendar, export it to CSV or Excel, and print monthly reports. This requires signing in with Google.
- **Profile:** the internship dates used by the daily log, and the name and student ID that fill in the forms.

This is a personal project, not an official university system.

## Getting started

Requires Node.js 24 or later.

```bash
npm install
npm run dev
```

Documents work right away. To enable sign-in and the daily log, follow [docs/SETUP.md](docs/SETUP.md).

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Test the rules, PDF output, database access and layer boundaries |
| `npm run build` | Type-check, then build the site into `dist/` |

## Deployment

Every push to `main` is tested and published to GitHub Pages by `.github/workflows/site.yml`. Pull requests are tested but not published.

## Documentation

| Document | Contents |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Layers, where each rule lives, and how to change forms |
| [Setup](docs/SETUP.md) | Configuring Supabase, Google sign-in and GitHub |
| [Database](docs/database/README.md) | Tables, access rules and migrations |
| [API](docs/api/README.md) | Every request the site makes |
