# Document drafts

Signed-in document editors can sync one draft per account and form with [document_draft](../database/document_draft.md) using the active Auth user ID. Guests and unsynced drafts stay in browser storage.

- `GET /rest/v1/document_draft` filters by `auth_user_id` and `document_id` and selects `revision,draft`. A missing row is revision zero with a null draft.
- The first save uses `POST /rest/v1/document_draft` with `auth_user_id`, `document_id` and `draft`. A competing first save returns `23505` and is reloaded as a conflict instead of overwritten.
- Later saves use `PATCH /rest/v1/document_draft` filtered by `auth_user_id`, `document_id` and the expected `revision`, setting `draft` and `revision + 1`. Request the saved row. If no row comes back, another device saved or deleted first; reload and let the student choose.
- Deletion writes a null `draft` with the next revision. Keeping the null row prevents an older device from recreating the deleted draft.

Refresh when opening the editor, returning to the tab and every minute while visible. Failed writes keep the latest draft queued for retry. The editor keeps a browser copy while a save is outstanding.
