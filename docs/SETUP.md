# Setup

Sign-in and the daily log need a Supabase project and a Google OAuth client. Without them the site still runs, but hides the sign-in button.

Use separate Supabase projects for testing and production. The free plan allows two active projects.

Never put these in the site, the repository or a chat: the Google client secret, the database password, or a Supabase secret key (`sb_secret_…`).

## 1. Database

In Supabase, open **SQL Editor** and run every file in `migrations/` in numerical order.

For later migrations, run the new file on the test project first. Back up production before running it there.

## 2. Google Cloud

Open **APIs & Services → Credentials**, select the OAuth client, and add this to **Authorized redirect URIs**. Replace `<project-ref>` with the ID in your Supabase project URL.

```text
https://<project-ref>.supabase.co/auth/v1/callback
```

Use the same OAuth client for both projects, and keep the URIs of projects that are still in use.

## 3. Supabase Auth

1. Under **Authentication → Sign In / Providers**, enable **Google** and enter the client ID and secret.
2. Disable the **Email** provider. Only Google accounts are supported.
3. Under **Authentication → URL Configuration**, set:

| Setting | Production | Test |
|---|---|---|
| Site URL | `https://psrisuphan.github.io/coopl/` | `http://localhost:5173/` |
| Redirect URLs | `https://psrisuphan.github.io/coopl/` | `http://localhost:5173/` |

Keep the trailing slash; the addresses must match exactly.

## 4. Connect the site

Copy the project URL and the publishable key (`sb_publishable_…`) from the Supabase dashboard. Both are public by design. The URL must not include a path such as `/rest/v1/`.

**Local development:** copy `.env.example` to `.env.local` and fill in the values of the test project. Open the site at `http://localhost:5173`, not `127.0.0.1`.

**Production:** in GitHub, open **Settings → Secrets and variables → Actions → Variables**, add the variables below, then run the **Site** workflow again.

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key |

For a new repository, also set **Settings → Pages → Source** to **GitHub Actions**.

## 5. Check the result

- Sign in, save a profile, sign out and sign in again. The profile is still there.
- Open PT-03. The name and student ID are filled in.
- Record a day, reload the page, then delete the record.
- Cancel on Google's page. You return to the home page.
- Sign in with a second Google account. Nothing from the first account is visible.

## Troubleshooting

| Problem | Likely cause |
|---|---|
| Google shows `redirect_uri_mismatch` | The callback URI is missing in Google Cloud, or the change has not taken effect yet |
| The site shows “เข้าสู่ระบบไม่สำเร็จ” / “Could not sign in” | See `Sign-in failed` in the browser console; often a wrong client secret |
| The site shows “โหลดข้อมูลบัญชีไม่สำเร็จ” / “Could not load the account” | Migrations are missing, or the Supabase project is paused |
| There is no sign-in button | The two values from step 4 are empty |

Supabase pauses free projects after about a week with little activity. Resume the project from the dashboard. Documents keep working in the meantime.

## Session security

Sessions are kept in the browser's local storage, which every site under `psrisuphan.github.io` shares. Before publishing another repository with GitHub Pages, make sure its code can be trusted.
