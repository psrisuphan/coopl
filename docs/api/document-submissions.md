# Document submissions

Signed-in trackers use [document_submission](../database/document_submission.md) with the active Auth user ID. Guests use browser storage only.

- `GET /rest/v1/document_submission` filters by `auth_user_id` and selects `document_id,status,deadline`. Refresh on opening the tracker or homepage, returning to a tab and once per minute while visible.
- On first use, import nonempty browser rows for the same account when the remote document is missing. Use `POST` with `on_conflict=auth_user_id,document_id` and `resolution=ignore-duplicates`, then read back the result. Existing remote rows win, including resets.
- For edits, upsert the two key columns and only changed fields with `resolution=merge-duplicates`. Request the saved row. Send null to clear a deadline. A download never changes status.

The browser keeps a per-account cache and offers retry for failed requests. Failed edits remain in the open editor until retried or the page is left.
