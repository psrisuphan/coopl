# Coopl improvement plan

Coopl helps Thai cooperative education students record work during an internship and prepare CPE-PT-01 through CPE-PT-09. The goal is to **enter information once, know which workdays still need a log, and produce accurate documents without retyping or losing work**. Students should be able to start even if their employer, schedule, or end date may change.

## Resume here

**Planning baseline** — `bffb473` on `main`. At this baseline, all 11 steps were pending. See the [session handoff](#session-handoff) for later updates. The signed-in home chart and the CPE-PT-02 PDF export already exist. This document describes future work. Check the current branch, working tree, and recent commits before assuming anything is still pending.

**Implemented** — Steps 1–18 are implemented. See the [session handoff](#session-handoff) for verification and limitations.

**What the owner requested**

- Keep initial setup short. Require only internship dates, then offer a dismissible way to finish the profile later.
- Remember the internship company and reuse its details across relevant documents.
- Support working weeks other than Monday–Friday. Calculate progress and actual scheduled days left consistently.
- Show two reserve weeks in the weekly log for possible extensions. Use a clear, labeled boundary so students can tell where the official period ends.
- Let students continue a task by reusing the last workday’s note in the daily log.
- Reorder PT-05 work plan rows without copying and pasting tasks or reselecting weeks.

**Proposed scope** — Richer notes, persistent drafts, and submission tracking are suggested improvements. The build order, estimates, field choices, and defaults below are recommendations. Keep optional work independent so the owner can prioritize a requested feature directly.

### A student journey to test end to end

A student signs in with only dates, skips the profile prompt, and records a note. Later they enter a company and choose Tuesday–Saturday. The homepage reflects that schedule, and the student can open a missed Saturday directly. They record an extra shift after the official end date while waiting for an extension. The shift stays outside official totals until they update the dates. They then export PT-02 with the company and shift included, correct a sentence for the PDF, and find the original log unchanged.

### Existing behavior to preserve

- The interface is in Thai. Keep labels short, use the existing illustrated style, and avoid unnecessary counts, persistent banners, or more setup screens. Keep mobile navigation usable and the footer desktop-only.
- Google sign-in and Supabase support profiles and daily logs. The eight general forms work without an account. Keep their manual fields and local PDF generation available to guests.
- PT-02 uses signed-in entries, an editable date range, per-date overrides, a live preview, and multi-page PDFs. Keep the original blank downloads available. Preserve CSV, Excel, and monthly reports.
- Follow [the architecture](ARCHITECTURE.md). Connect features in `src/app/routes/`, keep date logic in pure rules, state in controllers, and Supabase access in repositories. Use shared hash routes from `src/shared/config/routes.ts`. Paths in the implementation notes below are relative to `src/` unless stated otherwise.

## Recommended build order

**First release — open today’s editor directly and add the two reserve weeks.** Both changes work with the existing log records. They give students an immediate improvement while we settle the schedule rules that affect progress and reminders.

1. Make the homepage action open today’s entry. Keep the regular calendar link available and test returning to the calendar after saving or cancelling.
2. Fix the weekly summary so only dates inside the official period count. Add a regression test for an internship that ends midweek.
3. Add the 14 reserve dates and their visible boundary. Verify that saving a reserve entry leaves the official totals unchanged, then extend the end date and confirm the saved entry counts exactly once.

**Next, build the optional profile and schedule before switching on missed-day reminders.** This avoids telling students to catch up on days they were never scheduled to work. Company autofill and richer daily entries can then share the same profile defaults.

### Effort and risk by change

Estimates assume one developer familiar with Coopl. They include implementation, migrations where needed, tests, and desktop and mobile checks. They exclude waiting for product decisions or deployment access. The ranges are planning estimates, not delivery dates.

Risk reflects the impact of a mistake. Low covers a localized, reversible UI issue. Medium covers incorrect counts, navigation, or document output. High covers errors that could affect many calculations, lose saved work, or expose private data.

| Order | Change | Developer days | Risk | Main risk and how to check it |
| --- | --- | ---: | --- | --- |
| 1 | [Open today’s entry](#step-1-open-the-right-day) | 0.5–1 | Low | Opening the wrong date or reopening the editor on Back. Test a new entry, an existing entry, and a visit outside the internship period. |
| 2 | [Weekly totals and reserve dates](#step-2-reserve-two-weeks-after-the-internship-ends) | 1–2 | Medium | Extra days inflate totals. Test midweek and Saturday endings, a year boundary, and a later extension. |
| 3 | [Dates-only setup and optional profile sections](#step-3-first-sign-in-and-optional-follow-up) | 1–2 | Medium | Existing users get redirected or a partial save clears other fields. Test first sign-in, returning users, and saving one section at a time. |
| 4 | [Working schedule and days left](#step-4-working-schedule-and-days-left) | 3–5 | High | The homepage, calendar, and reports disagree. Run the same date cases through all three, including holidays, zero workdays, and a Tuesday–Saturday week. |
| 5 | [Missing-entry notice and links](#step-5-help-students-catch-missed-entries) | 1–2 | Medium | False reminders. Exclude today, reserve dates, and days off. Hide the notice when loading fails and verify it updates after a save. |
| 6 | [Company details, default hours, and completion prompt](#steps-6-and-7-company-details-and-document-autofill) | 2–3 | High | Profile updates erase data or expose another account’s details. Check partial saves, dismissal, reload, and switching accounts. |
| 7 | [Autofill matching document fields](#steps-6-and-7-company-details-and-document-autofill) | 2–4 | Medium | Defaults overwrite manual edits or overflow the PDF. Start with PT-01 and PT-02, then check each matching form with long Thai names and blank fields. |
| 8 | [Daily hours, problems, solutions, and PT-02 export](#steps-8-and-9-record-more-detail-and-reuse-the-last-workdays-task) | 3–5 | High | New fields are lost on save or change old entries. Round-trip old and new records, test an hours override, and inspect a multi-page Thai PDF. |
| 9 | [Reuse the last workday’s task](#steps-8-and-9-record-more-detail-and-reuse-the-last-workdays-task) | 0.5–1 | Medium | A copy replaces today’s work. Test gaps between shifts, an existing draft, and cancellation. |
| 10 | [Persistent local drafts](#step-10-keep-unfinished-drafts-available) | 3–5 | High | Private drafts appear under another account or vanish on reload. Test account switching, recovery, deletion, and unavailable storage. |
| 11 | [Submission tracker](#step-11-track-document-submissions) | 3–5 | Medium | A download is mistaken for submission. Test all nine forms, changes to deadlines, and manual status updates after reopening the app. |
| 12 | [Reorder PT-05 work plan rows](#step-12-reorder-pt-05-work-plan-rows) | TBD | Medium | A task loses its weeks or overwrites another row. Check moves across the page break in the preview and PDF. |
| 13 | [PT-06 address autofill](#step-13-autofill-the-pt-06-company-address) | — | Low | Check partial addresses, explicit clears and the exported PDF. |
| 14 | [Sync submission tracking](#step-14-sync-submission-tracking) | — | High | Check owner isolation, imports, resets and changes from different devices. |
| 15 | [Review before download](#step-15-review-before-download) | — | Medium | Check that reminders never block incomplete PDFs. |
| 16 | [Homepage deadlines](#step-16-show-document-deadlines-on-the-homepage) | — | Medium | Check account isolation, deadline boundaries and updates across tabs. |
| 17 | [Copy a work note to multiple dates](#step-17-copy-a-work-note-to-multiple-dates) | — | Medium | Protect occupied days during concurrent saves and retries. |
| 18 | [Sync document drafts](#step-18-sync-document-drafts) | — | High | Prevent stale saves from overwriting another device or recreating a deleted draft, and keep private drafts with their account. |

The first release is roughly **1.5–3 developer days**. The original 11 steps total roughly **20–35 developer days** if built sequentially. These estimates assume a recurring weekly schedule, local text drafts, and manual submission tracking. Re-estimate if we add rotating shifts, historical schedule changes, attachment recovery, cloud draft sync, or automatic submission checks.

### Dependencies

Steps 1 and 2 are independent. Step 5 reuses the editor navigation from step 1 and schedule logic from step 4. Steps 4 and 6 share the profile editor from step 3. Step 7 needs the relevant profile fields from step 6. Step 8 can add daily fields before company autofill, then use saved default hours when available. Step 9 uses existing notes and can ship independently of step 8. Steps 10 and 11 can ship separately.

### Decisions and rollout checks

- **Before schedule work**, settle the [open schedule decisions](#step-4-working-schedule-and-days-left). A simple first version could keep the calendar-time ring, show remaining scheduled workdays beside it, and use one weekly pattern for the entire internship.
- **Before collecting new data**, add optional fields to [the profile](database/app_user.md) and [daily entries](database/day_entry.md) in separate migrations as each feature ships. Update column permissions and API documentation. Test that old records still load and that one account cannot read or change another account’s records.
- **Before showing the completion prompt**, make sure both company details and working days can be edited. Dismissing it must leave all features usable.
- **Before each release**, run `npm test` and `npm run build`, then check the affected flow on mobile and desktop. For PDF changes, inspect the downloaded file as well as the preview.

## Step 1. Open the right day

Open today’s editor directly from **บันทึกวันนี้** on the homepage. If an entry already exists, **ดูบันทึกวันนี้** should open it for review.

The homepage currently links to the calendar, where `openDay` starts empty. Pass the intended date from `features/portal/home/HomePage.tsx` through `app/routes/DailyLogRoute.tsx` to `controllers/dailyLog/useCalendarController.ts`. Reuse `features/dailyLog/editor/DayEditor.tsx`. Step 5 can use the same path for any missed date.

- Resolve today in Bangkok. Wait for the correct account’s entries to load before opening the editor. Never present an empty replacement for a saved entry while loading or after a failed load.
- Open the target month even if the requested date falls in another year. Consume the request once so closing, refreshing, or pressing Back does not unexpectedly reopen the dialog. Keep the calendar’s ordinary navigation and **บันทึกวันนี้** button working.
- For ordinary calendar visits, invalid dates, or the homepage outside the official period, open the calendar without a dialog. Reserve dates remain editable from the weekly view.

## Step 2. Reserve two weeks after the internship ends

The weekly view currently stops on the Saturday of the week containing the saved end date. Students whose internship runs longer should be able to keep logging while they confirm the new end date.

- Show **14 consecutive calendar days** starting the day after the saved end date. Include the remaining days of the final week in those 14 days, then add enough Sunday–Saturday rows to cover the rest. Leave the monthly view unchanged.
- Mark the first reserve date with a visible boundary and the label **ช่วงสำรองสำหรับขยายเวลาฝึกงาน**. Outline the reserve dates even when the boundary falls midweek. Keep the label readable on mobile and include the reserve status in each date’s accessible name.
- Let students open, save, and edit entries on reserve dates as usual. Keep any trailing cells after day 14 visually distinct from the reserve period.
- Keep the official end date unchanged until the student edits it. Exclude reserve dates from required weekly totals, missing-entry reminders, internship progress, days remaining, and the default CPE-PT-02 date range. Allow students to include saved reserve entries by selecting a wider export range.
- When the end date changes, retain all saved entries, count newly covered dates as regular internship days, and move the reserve window to follow the new end date.

**Interpretation.** The reserve is exactly 14 calendar days, including weekends and holidays. If the owner wants two full rows after the last displayed Saturday instead, confirm the boundary before changing these examples.

**Example.** If the internship ends on Wednesday, 30 December 2026, the reserve starts on Thursday, 31 December and ends on Wednesday, 13 January 2027. The boundary belongs inside the December week. Also test a Saturday end date, when the reserve fills exactly two complete rows.

### Implementation and acceptance checks

- The **สัปดาห์** tab uses the internal view name `internship`. In `rules/dailyLog/calendar.ts`, extend the display through the Saturday containing `addDays(end, 14)`. Keep the original period for `countWeeks`, the toolbar, progress and exports. Use the calendar helpers in `shared/lib/days.ts` for Sunday-based weeks and Bangkok dates.
- In `controllers/dailyLog/useCalendarController.ts` and `rules/dailyLog/calendarWeek.ts`, distinguish official dates, reserve dates and padding. Currently `describeWeek` counts the entire row. Limit the weekly summary to official dates on both ends. A reserve-only row should show its reserve label without a missing-work quota. Preserve the current monthly grid and its own date range.
- In `features/dailyLog/calendar/InternshipView.tsx` and its CSS, keep reserve styling separate from the saved status, holiday, today and keyboard focus indicators. Check the two-column mobile layout where the boundary can wrap. No extra database flag is needed because the dates determine the boundary.
- Extend `tests/dailyLog/calendar.test.ts` at the repository root. Its existing 16 Dec 2026–15 Jan 2027 example should still count **5 official weeks**, display **7 rows** from 13 Dec through 30 Jan, and mark **16–29 Jan** as reserve. The last Saturday is padding. Check the first partial week too.
- Save a note on 18 Jan, reopen it, then change the end date to 20 Jan. The note should enter the default PT-02 export once. The new reserve runs 21 Jan–3 Feb. Shortening the period again must leave that note available in the monthly view and explicitly chosen export ranges.

## Step 3. First sign-in and optional follow-up

Keep the current minimum for setup. Ask only for the internship start and end dates on first sign-in. Move optional fields to the profile so students can start logging even if they do not know their supervisor or schedule yet.

`features/account/setup/SetupPage.tsx` and `features/account/profile/ProfileDialog.tsx` share `ProfileForm.tsx`. Give setup a dates-only variant and keep the full settings editor. Preserve the date validation in `rules/account/profileRules.ts` and the routing check in `app/routes/toLogOwner.ts`. A missing employer must never create a login loop.

Show a dismissible company prompt until a company name is saved or the student selects **ไว้ทีหลัง**. Keep every feature usable either way. The default workweek needs no confirmation. Students can change it in profile settings.

## Step 4. Working schedule and days left

Let each student select their usual working days from all seven days of the week. Keep Monday through Friday with Thai public holidays excluded as the default for new and existing accounts. Apply the default automatically and allow changes in profile settings. Working hours are a separate, optional setting.

Use one schedule wherever the app counts expected workdays. Show remaining workdays on the homepage with wording such as **เหลือวันทำงานอีก 18 วัน**. Keep saved entries intact when the schedule changes.

### Proposed counting rules

- Count scheduled workdays within the internship dates, including both endpoints. Apply holiday exclusions once.
- Count today as elapsed if scheduled, consistent with the current workday counter. Remaining workdays are scheduled dates after today. Before the internship, all scheduled days remain. After it ends, none remain.
- Calculate workday progress as elapsed scheduled days divided by total scheduled days. Show a dash if the period has no scheduled days. Label the ring clearly if it switches from calendar time to workday progress.
- Keep attendance and saved notes separate from scheduled time. A missed log does not add a day to the internship. An entry on a day off stays visible and exportable.

**Example.** For a Tuesday–Saturday schedule over two full weeks without holidays, there are 10 workdays. On the first Friday, 4 have elapsed and 6 remain. Saturday counts and Monday does not.

**Decisions.** One schedule applies to the entire internship, including earlier weeks. Thai public holidays stay excluded. Students can record extra shifts on days off. The ring shows calendar time and the homepage lists remaining scheduled days separately.

### How to keep the numbers consistent

Store the selected weekdays as sorted digits from Sunday 0 through Saturday 6. A null value and `12345` both mean Monday–Friday. Require at least one selected day. A short internship may still contain zero scheduled days.

Pass the schedule through `app/routes/toLogOwner.ts`. Centralize expected-day logic in `rules/dailyLog/workdays.ts` and use it in `internship.ts`, `calendar.ts`, and `calendarWeek.ts`. Review hardcoded weekend hints in the day editor and weekly summary tooltip. Update `controllers/dailyLog/useProgressController.ts` and `features/portal/home/InternshipChart.tsx` together.

| Question | What to count |
| --- | --- |
| How much of the internship has passed? | The existing ring uses calendar dates through today. Keep that meaning unless the label and calculation change together. |
| How many workdays are left? | Scheduled dates strictly after today within the official period. Elapsed plus remaining must equal total scheduled days. |
| How many days did the student record? | Distinct saved dates in the selected range, including days off. Keep the existing extra recorded days in both sides of the recording meter. |
| Which days need attention? | Scheduled dates before today within the official period that have no entry. Never subtract the raw recorded count from elapsed workdays. |

The printable monthly report currently counts actual entries by status. Keep those totals, the monthly calendar, and CSV/Excel exports faithful to the selected range, including weekend and reserve records. Apply schedule filtering only to expected-day metrics.

## Step 5. Help students catch missed entries

Show a homepage notice only when past scheduled workdays have no entry. Keep missing entries separate from the time left in the internship.

> **ยังไม่ได้บันทึก 3 วัน**<br>
> **14 ธ.ค.** · **16 ธ.ค.** · **17 ธ.ค.**

- Check dates within the internship period through yesterday. Keep today’s reminder separate.
- Use the same schedule and holiday rules as the progress calculation. A scheduled Saturday can be missing, while a regular Monday off should never trigger a reminder.
- Count saved leave and holiday entries as recorded.
- Link each missing date to its editor and update the notice after saving.

Reuse step 1’s date navigation and step 4’s workday rule. Compute the list only after a successful load. For a long backlog, show the count and the first three date links with **ดูทั้งหมด** to expand the list. On return from editing, refresh the count and remove the notice when the last gap is filled.

**Test case.** Set the start to Tuesday, the end to Sunday and today to that Sunday. Use a Tuesday–Saturday schedule with no holidays. Log Tuesday, Wednesday, Friday and Sunday. Thursday and Saturday are still missing. Saving leave for Thursday should leave only Saturday. A note on Sunday must never hide a missed shift.

## Steps 6 and 7. Company details and document autofill

Save the internship company with the student’s account so details are available across sessions and devices. Let students save any of these fields individually.

- Company name and address
- Department and position
- Supervisor’s name and position
- Academic year and semester
- University advisor
- Normal working hours

Prefill matching fields across documents. For example, use the saved company name in CPE-PT-01 and in **สถานที่ฝึกงาน** on CPE-PT-02. Fill the supervisor’s name and position where applicable. Leave unknown fields blank and preserve manual edits when the profile changes. Editing a form should never change the saved company details.

**Step 6 — profile storage.** Start with one current company per student. Keep Thai and English names separate when provided. Distinguish the student’s position, workplace supervisor, and university advisor. Save only the edited section or merge it with the existing profile. The current `repositories/account/supabaseProfileRepository.ts` maps empty strings to null, so sending a blank field for an untouched section could erase data. Test reading and updating each section independently. Decide whether **ไว้ทีหลัง** applies to the account or the current device before storing it.

**Step 7 — form defaults.** The eight general forms use `app/routes/DocumentRoute.tsx` and `rules/documents/formLayout.ts`. PT-02 uses `app/routes/LogFormRoute.tsx` and `controllers/documents/useLogFormController.ts`. Check the following candidate mappings against each form’s labels in `data/documents/forms/` before wiring them up.

| Document | Candidate fields and safeguards |
| --- | --- |
| PT-01 | Company `name_th`, `name_en`, `address`, `postcode`. Workplace supervisor `ad_name`, `ad_position`. Leave coordinator details separate. |
| PT-02 | `workplace`, `supervisor`, `position`, `year`, `hours`. The position here belongs to the supervisor. |
| PT-03 | `company`. Never copy the company address into the student’s accommodation. |
| PT-04 | `company_th`, `company_en`, `sup_name`, `sup_position`, student `job_position`. Fill the seven address fields only from their matching profile values. |
| PT-05 and PT-06 | `company`, `supervisor_name`, `supervisor_position`. PT-06 also uses the same seven address fields as PT-04. Keep signatures and signing dates empty. |
| PT-07 and PT-08 | `company`. Leave the evaluator and scores for the person evaluating. |
| PT-09 | `company` and the university advisor’s `advisor_name`. Leave the signature and signing date empty. |

Use explicit edits first, including deliberately cleared fields, then restored overrides, then profile defaults. Test delayed profile loading, a different signed-in user, and a guest. A form opened by another user must never inherit the previous user’s edits.

**Steps 6 and 7 follow-up — structured company address.** [PT-04](../src/data/documents/forms/pt04/form.json) asks for เลขที่, ถนน, ซอย, ตำบล/แขวง, อำเภอ/เขต, จังหวัด and รหัสไปรษณีย์. The optional profile section supplies six parts and reuses the saved postcode. Signup stays unchanged. PT-01 keeps the free-text address. Leave unknown parts blank instead of guessing from the address line.

## Steps 8 and 9. Record more detail and reuse the last workday’s task

- Keep the note and status visible. Put optional working hours, problems, and solutions under **รายละเอียดเพิ่มเติม**.
- Remember normal working hours and let students override them for individual days.
- Let students reuse a continuing task in one tap and edit it before saving.
- Fill CPE-PT-02 from the saved details. Keep export-only edits separate from the original log.

**Step 8 — save and export.** Daily entries support optional local start and end times and a combined problems and solutions field. An earlier end means the next day. A single time prints with **เข้า** or **ออก**. Saving leave or a holiday clears daily times. Old entries still load without new values.

PT-02 applies date-specific export edits first, including explicit clears, then saved daily values. Working days without times use the export default initialized from the profile. Date edits survive changes to the export range. Spreadsheet and report columns are unchanged.

**Step 9 — reuse the last workday’s task.** When the work note is empty, offer **ใช้ข้อความจากวันทำงานล่าสุด** beside it with the source date. Find the student’s most recent saved work entry with a nonblank note before the date being edited. Skip gaps, leave and holiday entries. Hide the action if there is no eligible note.

One tap fills the editable note. Keep the date, status, hours and other details unchanged. Never overwrite saved or unsaved text. Use the normal Save button without an extra confirmation. Cancelling leaves both entries unchanged.

Test Monday after a Friday shift, Tuesday after a Saturday shift on a Tuesday–Saturday schedule, a holiday or leave between shifts, and editing an older date with newer entries present.

## Step 10. Keep unfinished drafts available

All nine editors autosave edits in the current tab. Select **เก็บร่างไว้ในเครื่องนี้** per form to keep its draft after closing the browser. Uncheck it to return to tab storage. Reopening restores the draft automatically. **ลบร่าง** restores the latest defaults after confirmation. **ล้างข้อมูล** clears the regular form and removes its draft. Neither operation saves another draft until a new edit.

The [draft repository](../src/repositories/documents/sessionDraftRepository.ts) scopes keys by version, account or guest, and form. Older account-scoped tab drafts still open. Unowned drafts are ignored. Guests sharing a browser profile share guest drafts. Browser storage is local and can be cleared by the browser.

Only explicit field edits and ink are saved. PT-02 restores edited date bounds and per-date overrides over the latest log, skipping missing dates. Photos, PDFs, credentials and untouched defaults stay out of drafts. Open tabs follow changes to a shared draft. Deleting it or turning off device storage stops other tabs from saving the old copy. Independent tab drafts stay private to their tab. If storage is blocked or full, editing and downloading remain available.

## Step 11. Track document submissions

Organize CPE-PT-01 through CPE-PT-09 by internship stage. Let students set deadlines and update each document’s status.

| Status | Meaning |
| --- | --- |
| ยังไม่ได้กรอก | Not started |
| กำลังกรอก | In progress |
| รอลงนาม | Awaiting signatures |
| ส่งแล้ว | Submitted |

Highlight upcoming deadlines and documents waiting for signatures. Let students mark a document as submitted themselves, since downloading a PDF does not confirm submission.

The [catalog](../src/data/documents/documents.json) groups all nine documents by stage. Each account and the guest profile have one optional deadline and one manual status per document, including one for PT-02 across all export periods. These are separate from drafts. Downloads never change the status.

The tracker highlights pending signatures, overdue items and deadlines within seven days using Bangkok dates. Marking a document submitted hides its deadline warning. Correcting its status restores applicable warnings. Open tabs refresh after changes, and each update merges only the edited field with the latest stored row. No official deadlines or notifications are assumed.

## Step 12. Reorder PT-05 work plan rows

Start [PT-05](../src/data/documents/forms/pt05/form.json) with one editable task. Restore existing drafts through the last used row, including week-only entries and unnamed separators. Show the row count and one pair of actions below the list, **เพิ่มงาน** and **เพิ่มบรรทัดคั่น**. A separator uses one of the 12 slots and can be blank or hold an unnumbered group heading.

Drag the grip to move a task with both weeks or move a separator with its heading. Hold near the screen edge to scroll and press Escape to cancel. Use **จัดการ** for single-step moves, inserting a separator above the current task, converting a heading to a task or removing a row. Confirm before deleting populated rows. Keep the student, company and signature sections fixed.

Check that moving a row between positions 9 and 10 crosses the PDF page break correctly in both directions. Verify row numbers, week marks and validation messages after the move, then check the restored draft, preview and downloaded PDF against the editor.

## Step 13. Autofill the PT-06 company address

[PT-06](../src/data/documents/forms/pt06/form.json) uses the same seven optional profile values as PT-04. Unknown parts stay blank. Explicit edits and clears apply to that form alone. This reuses migration 008.

## Step 14. Sync submission tracking

Signed-in users sync status and deadline through [migration 009](../migrations/009_document_submissions.sql). The [API](api/document-submissions.md) imports missing account-specific browser rows without overwriting saved values or resets. Refresh on opening the page, returning to it, and every minute while visible. A failed save can be retried on the tracker. Guests and document drafts stay local.

## Step 15. Review before download

All nine editors show a collapsible Thai checklist near the PDF button when key student fields are blank. These are suggestions. Ignore signatures, evaluator fields, PT-05 group headings and unused rows. PT-02 checks the selected working days after applying export edits. The existing PDF layout and overflow checks still apply. Downloads never mark a document as submitted.

## Step 16. Show document deadlines on the homepage

The homepage shows the first three unsubmitted documents due within seven days or overdue, ordered by deadline and then code. Each reminder opens its editor, including the PT-02 export route. **ดูทั้งหมด** opens the tracker. No reminders appear when nothing is due.

Guests see local deadlines. Signed-in students see their account deadlines. The homepage follows the tracker's Bangkok dates and updates after changes in another tab. No new database fields or notification permissions are needed.

## Step 17. Copy a work note to multiple dates

Open a saved workday with a nonblank note and choose **คัดลอกโน้ตไปวันอื่น**. Save any edits first. Select empty scheduled workdays across months within the official internship dates. Thai public holidays, days off and existing entries are unavailable. The button shows the total across months.

Each new working entry uses the usual hours and has no issues recorded. Copying leaves the source unchanged. A failed request keeps the selection for retry. The [batch insert](api/save-entry.md#copy-a-note-to-multiple-days) skips days filled elsewhere and reports the number actually copied.

## Step 18. Sync document drafts

Signed-in editors can opt in per form with **ซิงก์ร่างกับบัญชี**. Drafts sync through [migration 010](../migrations/010_document_drafts.sql) and the [API](api/document-drafts.md), one row per Auth user and document. Guests and unsynced drafts stay in browser storage.

Each save advances a revision, and a stale device reloads the newer draft instead of overwriting it. Deletion writes a null draft so older devices cannot recreate it. Conflicting local and account drafts stay visible until the student chooses which one to keep. Failed saves remain in the editor for retry, and the browser keeps a local copy while a write is outstanding. Signing out or switching accounts unloads the previous account's synced draft.

## Release checklist

Use Node.js 24 or later and the [setup guide](SETUP.md). Run commands from the repository root. Use synthetic profiles and entries for screenshots and export checks.

| Area | Evidence to collect before marking the step complete |
| --- | --- |
| Automated checks | Add regression cases for the behavior changed. Run `npm test`, `npm run build` and `git diff --check`. Review any changes to expected results in `tests/dailyLog/goldenLog.test.ts` and `tests/documents/goldenLayout.test.ts`. |
| Calendar and profile | Test a new and a returning user, a slow or failed fetch, retry, and a failed save without losing typed text. Check Bangkok midnight, a holiday, and dates spanning two months or years. |
| UI | Run `npm run dev`. Check 320 px, 390 px, tablet and desktop widths with long Thai text. Check keyboard focus, accessible labels, and that status is clear without color. |
| PDF | Test short and long names, Thai marks, both ink colors, multi-line notes and at least three PT-02 pages. Check each page against the preview for duplicate rows, missing entries, clipping, overlapping dotted lines, and matching parentheses around supervisor names. Include PT-06 when changing shared layout or autofill. |
| Data changes | Add a new numbered SQL migration under `migrations/`. Update the [database](database/README.md) and [API](api/README.md) docs and test with `tests/database/access.test.ts` and `tests/database/docs.test.ts`. The local test database applies migrations in filename order. Document columns in schema order. |

A push to `main` triggers the [site workflow](../.github/workflows/site.yml). For schema changes, verify the additive migration and permissions in the target environment before publishing a client that selects the new columns. Keep the prior client working so it can be redeployed without deleting new data. A passing local database test does not establish that the hosted database was migrated.

## Session handoff

**Current status** — Steps 1–18 are implemented, including the PT-04 address follow-up. The owner confirmed migrations through 009 were applied. Migration 010 is added locally and must be applied before deploying cloud draft sync.

After each implementation session, update this section and the next suggested task. Keep the step numbers stable. Record what changed even if the work is still local. Distinguish tested changes from deployed changes.

| Step and status | Code or migration reference | Decisions and checks completed | Remaining work or blockers |
| --- | --- | --- | --- |
| Planning baseline | `bffb473` | Existing homepage and PT-02 features identified. Requirements and suggested implementation order documented. | Steps 1–11 pending at baseline. |
| 1 · Implemented | [Calendar controller](../src/controllers/dailyLog/useCalendarController.ts) and [link tests](../tests/dailyLog/requestedLogDay.test.ts) | The homepage uses `#/daily-log?day=today`. Explicit dates use YYYY-MM-DD. The calendar consumes the request after loading the signed-in log. Verified Bangkok midnight, saved and new entries, failed load and retry, Back, Forward and refresh locally. | Step 5 can reuse `ROUTES.logDay(day)`. |
| 2 · Implemented | [Week rules](../src/rules/dailyLog/calendarWeek.ts) and [calendar tests](../tests/dailyLog/calendar.test.ts) | Weekly totals use official dates. The next 14 dates are editable. Verified 320, 390, 768 and 1440 px, extension, shortening, the monthly view and a downloaded PT-02 with synthetic entries. | Browser tests used simulated Supabase responses. Check the Site workflow for deployment status. |
| 3 · Implemented | [Setup form](../src/features/account/profile/ProfileForm.tsx) and [setup test](../tests/account/setup.test.ts) | First sign-in asks only for dates and policy agreement. Optional profile sections remain in settings. The homepage prompt remembers dismissal per profile on this device. | No schedule confirmation required. |
| 4 · Implemented | [007_working_days.sql](../migrations/007_working_days.sql) and [schedule tests](../tests/dailyLog/workingDays.test.ts) | Default Monday–Friday. Tested Tue–Sat, public holidays, zero workdays, failed saves, changing schedules and retaining extra records. Browser checks at 320, 390, 768 and 1440 px used simulated accounts. | Check the Site workflow for deployment status. Reuse `isWorkday` in step 5. |
| 5 · Implemented | [Missed workdays](../tests/dailyLog/missingWorkdays.test.ts) | The homepage links to past unrecorded workdays after a successful load. Checked a custom schedule, failed loading, expanding the list at 320–1440 px and clearing the last gap after saving. | Local Chrome checks used simulated accounts. |
| 6 · Implemented | [006_internship_details.sql](../migrations/006_internship_details.sql), profile editor and company prompt | One company per profile. Save only changed fields. The company prompt can be dismissed per account on this device. Local PostgreSQL access tests and synthetic browser checks at 320, 390, 768 and 1440 px passed. | No workday prompt. |
| 7 · Implemented | [Profile mapping](../src/app/routes/profileDefaults.ts), form definitions and PT-02 controller | All nine forms tested. Thai name first for generic company fields. Session drafts scoped to account or guest. Checked synthetic PT-01, PT-02 and PT-06 downloads. | No automatic assignment of legacy unowned drafts. Department and semester have no unambiguous matching fields. Verified the eight general forms on the live site. PT-02 was tested with synthetic entries because the live account had no logs. |
| 6/7 follow-up · Implemented | [Migration 008](../migrations/008_company_address_and_daily_details.sql) and [profile defaults](../tests/documents/profileDefaults.test.ts) | Checked PT-04 field mapping, partial updates, clears, reload and the downloaded PDF. Verified PT-01 retains its address. | Local Chrome with simulated records and local PostgreSQL access tests. |
| 8 · Implemented | [Daily details](../tests/dailyLog/dailyDetails.test.ts) and [PT-02](../tests/documents/logForm.test.ts) | Checked overnight and partial shifts, failed saves, resetting, note reuse, leave and holiday handling, date range edits and multi-page Thai PDF output. | Local Chrome with simulated records. Production writes were not tested. |
| 9 · Implemented | [Note reuse](../tests/dailyLog/previousWorkEntry.test.ts) | Empty work notes can reuse the latest earlier nonblank work note. Checked editing, cancelling, saving and protecting the source and existing drafts. | Local Chrome checks used simulated accounts. |
| 10 · Implemented | [Draft storage tests](../tests/documents/sessionDraftRepository.test.ts) and [PT-02 tests](../tests/documents/logForm.test.ts) | Checked restore across Chrome restarts, opt-out, deletion, account switching, missing dates and downloads under storage failure. | Local browser storage only. Guest drafts are shared in the same browser profile. |
| 11 · Implemented | [Tracker tests](../tests/documents/submissions.test.ts) and [document hub](../src/features/documents/hub/DocumentHubPage.tsx) | Checked status corrections, Bangkok date warnings, mobile layout and PDF downloads preserving submission status. | One deadline per document. Step 14 adds account sync. |
| 10/11 follow-up · Implemented | [Draft tests](../tests/documents/sessionDraftRepository.test.ts) and [submission tests](../tests/documents/submissions.test.ts) | Reproduced both stale writes locally. Verified deletion followed by another edit and reload, opt-out, private draft isolation, PT-05 row changes and simultaneous status and deadline updates across two browser tabs. | Local guest checks. Shared drafts do not support collaborative text merging. |
| 12 · Implemented | [PT-05 editor](../src/features/documents/form/WorkPlan.tsx) and [work plan tests](../tests/documents/workPlan.test.ts) | Verified one initial task, optional headings, blank separators, the 12-row limit, validation, sparse drafts, mouse and touch dragging, keyboard moves and deletion. Checked week labels at 17 widths from 320 to 1440 px. Inspected exported PDFs for unnumbered headings and moves across pages. | Local Chrome checks used synthetic data and emulated touch. |
| 13 · Implemented | [Profile defaults](../tests/documents/profileDefaults.test.ts) | Checked all seven address fields, local edits, clears, reload and the downloaded two-page PT-06 PDF using a synthetic profile. | Profile fields remain optional. |
| 14 · Implemented | [Account sync](../tests/documents/submissionSync.test.ts) and [access tests](../tests/database/access.test.ts) | Checked imports, resets, two simulated devices, request payloads, owner-only PostgreSQL access and retry controls. The live API denied anonymous reads. | Signed-in production writes were not tested. |
| 15 · Implemented | [Review rules](../tests/documents/completeness.test.ts) | Checked all nine forms, working days, blank separators, mobile and desktop controls, and downloading an incomplete PT-06 PDF. | Advisory checks only. |
| 16 · Implemented | [Deadline reminders](../src/features/documents/hub/DocumentDeadlines.tsx) and [tests](../tests/documents/submissions.test.ts) | Checked guest and simulated account views, empty state, cross-tab changes, PT-02 and PT-06 links, and layouts from 320 to 1440 px. | Uses the same data as the tracker. |
| 17 · Implemented | [Picker rules](../tests/dailyLog/copyNote.test.ts), [request tests](../tests/dailyLog/insertMissing.test.ts) and [database checks](../tests/database/access.test.ts) | Checked the local calendar at 320 px and desktop width with synthetic data, cross-year selection, clearing, retry and concurrent leave. | Saved notes only, within official dates. No migration or live account writes. |
| 18 · Implemented | [Sync queue](../tests/documents/draftSync.test.ts), [request tests](../tests/documents/supabaseDraftRepository.test.ts) and [database checks](../tests/database/access.test.ts) | Checked revisions, deletion conflicts, retries, owner-only PostgreSQL access and simulated signed-in views with offline failure. | Migration 010 was not applied to the hosted database and signed-in production writes were not tested. |

**Example request for a new session**

> Read `docs/IMPROVEMENTS.md`, especially the session handoff. Check the current repository against the plan. For any requested follow-up, preserve the existing Thai UI and behavior outside that step, run the relevant checks, and update the handoff with results and any unresolved decisions.
