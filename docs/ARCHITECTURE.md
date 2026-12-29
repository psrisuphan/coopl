# Architecture

coopl is a static single-page app built with React, TypeScript and Vite. There is no application server: the browser makes PDFs itself and talks to Supabase directly for accounts, the daily log, profile contacts, synced document drafts and the document tracker.

```text
Browser
 ├─ Documents ─────────── live preview (SVG), PDF (pdf-lib), draft and tracker sync
 └─ Daily log, profile ── Supabase Auth and PostgreSQL
```

Maintainability comes first: simple code that a person can read, with one responsibility per file.

## Layers

Each layer has its own folder in `src/`, with one subfolder per feature: `account`, `dailyLog`, `documents` and, where needed, `portal`. Pages are in `src/features/`. Each file has one job, even when that leaves it only a few lines long.

```text
src/
├─ models/dailyLog/Entry.ts
├─ services/dailyLog/entryService.ts
├─ controllers/dailyLog/useDayEditorController.ts
└─ features/dailyLog/editor/DayEditor.tsx
```

```text
features → controllers → handlers → services → interfaces ← repositories
                    (all of them use models and rules)
```

| Folder | Job | File names |
|---|---|---|
| `models/` | The shape of the data; no behaviour | `Entry.ts` |
| `interfaces/` | What a repository must be able to do | `EntryRepository.ts` |
| `rules/` | Business rules, as pure functions | `workdays.ts` |
| `repositories/` | Read and write data, following an interface | `supabaseEntryRepository.ts` |
| `services/` | Carry out one task, using repositories through their interfaces | `entryService.ts` |
| `containers/` | Decide which repository each service uses; one file per feature | `dailyLog.ts` |
| `handlers/` | What happens when the user does something | `dayEditorHandlers.ts` |
| `controllers/` | Hold a page's state, and prepare everything the view shows | `useDayEditorController.ts` |
| `features/<feature>/<page>/` | Markup, styles and constants for display | `DayEditor.tsx`, `DayEditor.module.css`, `statusOptions.ts` |
| `data/` | Plain data | `holidays.json` |
| `features/<feature>/assets/` | Illustrations | `hero-export.svg` |

**Views and logic are separate.** A `.tsx` file contains markup only: it calls a controller and shows the result. State, effects and event handling are in `.ts` files.

For example, saving a day passes through:

1. `features/dailyLog/editor/DayEditor.tsx` shows the button and calls `editor.save`.
2. `controllers/dailyLog/useDayEditorController.ts` holds what was typed.
3. `handlers/dailyLog/dayEditorHandlers.ts` saves, then closes the editor or shows an error.
4. `services/dailyLog/entryService.ts` tidies the note and asks the repository to store it.
5. `repositories/dailyLog/supabaseEntryRepository.ts` sends the request.

`tests/architecture.test.ts` checks which layers may import each other, that features stay apart, that only repositories use the Supabase client, and that views have no state or effects.

## Folders

| Folder | Contents |
|---|---|
| `src/app/layout/` | Sidebar, footer and the page frame |
| `src/app/routes/` | Route components; the only code that connects features |
| `src/models/` to `src/controllers/` | The layers above |
| `src/features/` | Pages of `account`, `dailyLog`, `documents` and `portal` |
| `src/shared/components/` | Reusable parts of the interface, one folder each |
| `src/shared/hooks/`, `lib/`, `models/` | Code used by several features |
| `src/shared/i18n/` | Thai and English interface messages and language state |
| `src/shared/theme/` | Light, dark and system theme state |
| `src/shared/styles/` | Design tokens and base styles |
| `migrations/` | Database structure and access rules |
| `scripts/` | Tools that regenerate data files |
| `tests/` | Tests, and golden files with expected results |

Features do not import each other, in any layer. When one needs data from another, `src/app/routes/` passes it on. For example, `DocumentRoute` gives the student profile details, including contacts, to the document form.

Routes use the hash part of the address (`/#/documents/pt01`), because GitHub Pages cannot rewrite URLs.

## Interface

The interface can be switched between Thai and English and between light, dark and system themes from the preference toggles in the sidebar and on the welcome page. The look follows the original Streamlit app: a light sidebar that changes with the part of the site, illustrated page headings, rounded panels and Material Symbols icons.

Colours come from the nearest `data-tone`: blue by default and green for documents. Components use design tokens such as `--color-accent` and never name a colour.

## Where each rule lives

Declare a rule, constant or style once and reuse it.

| Rule | Location |
|---|---|
| Font sizes, shrinking and line breaking | `rules/documents/textFitting.ts` |
| Position of everything on a page | `rules/documents/formLayout.ts` |
| Pen colours | `rules/documents/inks.ts` |
| Document file names | `rules/documents/fileName.ts` |
| Filled-in count and missing fields | `rules/documents/formProgress.ts` |
| Forms that can be filled in | `FORM_IDS` in `models/documents/FormId.ts` |
| Form fields and coordinates | `data/documents/forms/<id>/form.json` |
| Workdays, holidays and recorded days | `rules/dailyLog/workdays.ts` |
| Shared daily-log CSV export and import | `rules/dailyLog/entryCsv.ts` |
| Internship progress and its wording | `rules/dailyLog/internship.ts`, `rules/dailyLog/progressSummary.ts` |
| Profile validation and name/address formatting | `rules/account/profileRules.ts` |
| Profile contact limits and cleaning | `shared/models/ProfileContact.ts`, `shared/lib/contacts.ts` |
| Form reminders and download checklists | `rules/documents/completeness.ts` |
| Submission statuses, deadlines and hints | `rules/documents/submissions.ts` |
| Contact pickers and prefilling sections from contacts | `rules/documents/contactFill.ts` |
| Form titles, stage names and field labels | `rules/documents/localize.ts` |
| Interface messages in Thai and English | `shared/i18n/messages/th.ts`, `shared/i18n/messages/en.ts` |
| Theme preference | `shared/theme/Theme.ts`, `shared/theme/storage.ts` |
| Who may read or change data | `migrations/`, never the front end |
| Keyboard shortcuts | `controllers/dailyLog/useCalendarController.ts` |
| Page addresses | `shared/config/routes.ts` |
| Links in the sidebar | `app/layout/navigation.ts` |
| Privacy policy text | `data/account/policy.json` |
| Calendar days and date formatting | `shared/lib/days.ts`, `shared/lib/localDate.ts` (`thaiDate.ts`, `englishDate.ts`) |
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
| `studentKey` | Fills in a value from the profile | `formLayout.ts` |
| `contact` (on a section) | Maps a profile contact’s details to that section’s fields and adds a contact picker | `contactFill.ts` |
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

1. Put the blank PDF and Word files in `data/documents/blank/` and list them in `data/documents/documents.json`.
2. Run `render_form_pages.py` with the new ID. It also prints the page sizes that `form.json` needs.
3. Write `data/documents/forms/<id>/form.json`, and add the ID to `FORM_IDS`.
4. Add the card illustration as `features/documents/assets/<id>.svg`.

If the form font ever changes, regenerate `data/documents/fontAdvances.json`: the width of each character divided by the font size.

## Holidays

`data/dailyLog/holidays.json` lists Thai public holidays. Update it when a test reports that next year is missing, or when the government announces a new holiday:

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
