# Architecture

coopl is a static single-page app built with React, TypeScript and Vite. There is no application server: the browser makes PDFs itself and talks to Supabase directly for accounts and the daily log.

```text
Browser
 ├─ Documents ─────────── live preview (SVG) and PDF (pdf-lib)
 └─ Daily log, profile ── Supabase Auth and PostgreSQL
```

Maintainability comes first: simple code that a person can read, with one responsibility per file.

## Layers

```text
ui → controllers → services → repositories → domain → data
```

| Layer | Responsibility | Must not |
|---|---|---|
| `ui` | Render, and pass events on | Contain rules or load data |
| `controllers` | Hold page state and event handlers (React hooks) | Know about files, the database or PDFs |
| `services` | Carry out one task from start to finish | Use React |
| `repositories` | Read and write data | Contain business rules |
| `domain` | Rules and types, as pure functions | Import any layer except `data` |
| `data` | Plain data, such as form coordinates and holidays | Contain code |

A layer imports only from layers below it, and only repositories use the Supabase client. `tests/architecture.test.ts` enforces both.

## Folders

| Folder | Contents |
|---|---|
| `src/app/` | Router, page layout and route components; the only code that knows every feature |
| `src/features/` | `documents`, `dailyLog`, `account` and `portal` |
| `src/shared/` | Code used by several features: `config`, `styles`, `ui`, `lib`, `assets` |
| `migrations/` | Database structure and access rules |
| `scripts/` | Tools that regenerate data files |
| `tests/` | Tests, and golden files with expected results |

Features do not import each other. When one needs data from another, `src/app/` passes it on. For example, `DocumentRoute` gives the student's name from the profile to the document form.

Routes use the hash part of the address (`/#/documents/pt01`), because GitHub Pages cannot rewrite URLs.

## Where each rule lives

Declare a rule, constant or style once and reuse it.

| Rule | Location |
|---|---|
| Font sizes, shrinking and line breaking | `documents/domain/textFitting.ts` |
| Position of everything on a page | `documents/domain/formLayout.ts` |
| Pen colours | `documents/domain/inks.ts` |
| Document file names | `documents/domain/fileName.ts` |
| Forms that can be filled in | `FORM_IDS` in `documents/domain/types.ts` |
| Form fields and coordinates | `documents/data/forms/<id>/form.json` |
| Workdays, holidays and recorded days | `dailyLog/domain/workdays.ts` |
| Internship progress | `dailyLog/domain/internship.ts` |
| Profile validation | `account/domain/profile.ts` |
| Who may read or change data | `migrations/`, never the front end |
| Page addresses | `shared/config/routes.ts` |
| Calendar days and Thai dates | `shared/lib/days.ts`, `shared/lib/thaiDate.ts` |
| Colours, spacing and font sizes of the site | `shared/styles/tokens.css` |

Days are `YYYY-MM-DD` text rather than `Date` objects, so a time zone can never shift them. "Today" always means today in Thailand.

## Documents

The preview and the PDF both draw the result of `layoutForm()`, so a position is never corrected in two places.

There is no code for individual forms. What makes a form different is described in its `form.json`:

| Property | Effect | Rule |
|---|---|---|
| `slots` | Lines the text is written on; long text continues to the next | `textFitting.ts` |
| `centred` | Centres the text in its slot | `placement.ts` |
| `repeatSlot` | Prints the text again, for example under a signature line | `formLayout.ts` |
| `options[].markSlot` | Puts an X beside the chosen option | `formLayout.ts` |
| `inkKey`, `imageArea` | Colours one field; fits a picture in a frame | `formLayout.ts` |
| `defaultValue`, `studentKey` | Fills in a fixed value, or one from the profile | `formLayout.ts` |
| `workPlan` | Marks a range of weeks (PT-05) | `workPlan.ts` |
| `scoreTotals` | Adds up scores (PT-07 and PT-08) | `scoreTotals.ts` |

Coordinates are PDF points measured from the top left corner of the page.

### Changing a form

Edit `form.json` directly. After replacing a blank PDF, also regenerate the preview pictures:

```bash
uv run scripts/render_form_pages.py pt01
```

`tests/golden/` holds results recorded from the first version of this system, a Python app that is now retired. If you change a form on purpose, update the expected values too.

### Adding a form

1. Put the blank PDF and Word files in `data/blank/` and list them in `data/documents.json`.
2. Run `render_form_pages.py` with the new ID. It also prints the page sizes that `form.json` needs.
3. Write `data/forms/<id>/form.json`, and add the ID to `FORM_IDS`.
4. Add the card illustration as `assets/<id>.svg`.

If the form font ever changes, regenerate `data/fontAdvances.json`: the width of each character divided by the font size.

## Holidays

`dailyLog/data/holidays.json` lists Thai public holidays. Update it when a test reports that next year is missing, or when the government announces a new holiday:

```bash
uv run scripts/update_holidays.py
```

## Conventions

- Use design tokens for colours and spacing.
- Name constants that carry meaning instead of repeating bare numbers.
- Comments explain why, not what.
- Do not add an abstraction until something needs it.
- Every new table needs row level security, access tests in `tests/database/`, and a page in `docs/database/`.
