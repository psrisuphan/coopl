# Architecture

coopl is a static single-page app built with React, TypeScript and Vite. There is no application server: the browser makes PDFs itself and talks to Supabase directly for accounts and the daily log.

```text
Browser
 ├─ Documents ─────────── live preview (SVG) and PDF (pdf-lib)
 └─ Daily log, profile ── Supabase Auth and PostgreSQL
```

Maintainability comes first: simple code that a person can read, with one responsibility per file.

## Layers

Every feature in `src/features/` has the same folders. Each file has one job, even when that leaves it only a few lines long.

```text
views → controllers → handlers → services → interfaces ← repositories
                 (all of them use models and rules)
```

| Folder | Job | File names |
|---|---|---|
| `models/` | The shape of the data; no behaviour | `Entry.ts` |
| `interfaces/` | What a repository must be able to do | `EntryRepository.ts` |
| `rules/` | Business rules, as pure functions | `workdays.ts` |
| `repositories/` | Read and write data, following an interface | `supabaseEntryRepository.ts` |
| `services/` | Carry out one task, using repositories through their interfaces | `entryService.ts` |
| `container.ts` | Decide which repository each service uses | |
| `handlers/` | What happens when the user does something | `dayEditorHandlers.ts` |
| `controllers/` | Hold a page's state, and prepare everything the view shows | `useDayEditorController.ts` |
| `views/<page>/` | Markup and styles | `DayEditor.tsx`, `DayEditor.module.css` |
| `data/`, `assets/` | Plain data and illustrations | |

**Views and logic are separate.** A `.tsx` file contains markup only: it calls a controller and shows the result. State, effects and event handling are in `.ts` files.

For example, saving a day passes through:

1. `views/editor/DayEditor.tsx` shows the button and calls `editor.save`.
2. `controllers/useDayEditorController.ts` holds what was typed.
3. `handlers/dayEditorHandlers.ts` saves, then closes the editor or shows an error.
4. `services/entryService.ts` tidies the note and asks the repository to store it.
5. `repositories/supabaseEntryRepository.ts` sends the request.

`tests/architecture.test.ts` checks which folders may import each other, that only repositories use the Supabase client, and that views have no state or effects.

## Folders

| Folder | Contents |
|---|---|
| `src/app/layout/` | Sidebar, footer and the page frame |
| `src/app/routes/` | Route components; the only code that connects features |
| `src/features/` | `account`, `dailyLog`, `documents` and `portal` |
| `src/shared/components/` | Reusable parts of the interface, one folder each |
| `src/shared/hooks/`, `lib/`, `models/` | Code used by several features |
| `src/shared/styles/` | Design tokens and base styles |
| `migrations/` | Database structure and access rules |
| `scripts/` | Tools that regenerate data files |
| `tests/` | Tests, and golden files with expected results |

Features do not import each other. When one needs data from another, `src/app/routes/` passes it on. For example, `DocumentRoute` gives the student's name from the profile to the document form.

Routes use the hash part of the address (`/#/documents/pt01`), because GitHub Pages cannot rewrite URLs.

## Interface

The look follows the original Streamlit app: a dark sidebar that changes with the part of the site, illustrated page headings, frosted panels and Material Symbols icons.

Colours come from the nearest `data-tone`: blue by default, green for documents and sky blue for signing in. Components use `--color-accent` and never name a colour.

## Where each rule lives

Declare a rule, constant or style once and reuse it.

| Rule | Location |
|---|---|
| Font sizes, shrinking and line breaking | `documents/rules/textFitting.ts` |
| Position of everything on a page | `documents/rules/formLayout.ts` |
| Pen colours | `documents/rules/inks.ts` |
| Document file names | `documents/rules/fileName.ts` |
| Filled-in count and missing fields | `documents/rules/formProgress.ts` |
| Forms that can be filled in | `FORM_IDS` in `documents/models/FormId.ts` |
| Form fields and coordinates | `documents/data/forms/<id>/form.json` |
| Workdays, holidays and recorded days | `dailyLog/rules/workdays.ts` |
| Internship progress | `dailyLog/rules/internship.ts` |
| Profile validation | `account/rules/profileRules.ts` |
| Who may read or change data | `migrations/`, never the front end |
| Keyboard shortcuts | `dailyLog/controllers/useCalendarController.ts` |
| Page addresses | `shared/config/routes.ts` |
| Links in the sidebar | `app/layout/navigation.ts` |
| Privacy policy text | `account/data/policy.json` |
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
- Give each model, interface, service, handler and controller its own file.
- Keep logic out of `.tsx` files.
- Do not add an abstraction until something needs it.
- Every new table needs row level security, access tests in `tests/database/`, and a page in `docs/database/`.
