# Profile contacts

People who sign or give information on the internship documents are stored in [`profile_contact`](../database/profile_contact.md), keyed by the active Auth user ID. They are loaded whenever the profile is read and synced by [`save()`](update-profile.md#sync-profile_contact) when the profile is saved.

- `GET /rest/v1/profile_contact` selects `id,name,position,department,phone,fax,email,address,postcode,same_as_company`, filters by `auth_user_id`, and orders by `sort_order.asc,created_at.asc`.
- Saves upsert each contact with `POST /rest/v1/profile_contact?on_conflict=id`, then delete contacts of the same user whose IDs are no longer in the list with `DELETE /rest/v1/profile_contact` and `id=not.in.(<ids>)`.
- When the list becomes empty, `DELETE /rest/v1/profile_contact` filters by `auth_user_id` only and removes every contact of that user.

Only the signed-in owner can read, insert, update or delete their own contacts; row level security refuses another user's `auth_user_id`.
