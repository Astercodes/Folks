# Clanor backend (Supabase)

Auth, Postgres and file storage. Privacy is enforced in the database with row level security, so a record a person may not read is never sent to their browser.

## Set up
1. Create a Supabase project.
2. Run `migrations/001_init.sql`, then `migrations/002_storage.sql`, in the SQL editor (or `supabase db push`).
3. Put the project URL and anon key in `config.js` (`CLOUD.url`, `CLOUD.anonKey`). The anon key is public by design.
4. Authentication, Providers, Email: set the site URL to your deployed address and decide whether email confirmation is required.

With `config.js` empty, Clanor keeps working in browser-only mode.

## Model
- `households`, `members` (roles: head, spouse, adult, teen, child, extended, guest), `records` (one row per record, full version history in `history`), `invites`, `audit_log`.
- Who can read a record (`can_read`): confidential means parents only. Private means the owner, anyone it is explicitly shared with (`shared_with`), and parents for a child's or teen's records. Reproductive health (category 20) is never opened to parents this way. Guests see only shared records. Everything else is visible to the household.
- Who can write (`can_write`): parents anywhere in the household. Others only their own non-confidential records.
- Saves use optimistic concurrency: the client patches on the revision it loaded, and a mismatch tells the person to reload.
- Households and invites are created only through the `create_household`, `create_invite` and `accept_invite` functions.

## Tests
`tests/rls.sql` checks the privacy rules on plain Postgres with `tests/stub.sql` standing in for Supabase:
`psql -f tests/stub.sql -f migrations/001_init.sql -f migrations/002_storage.sql -f tests/rls.sql`

## Not done yet
Reminder delivery by email or push, moving file attachments out of the record JSON into the storage bucket, a UI for invitations and roles, and password reset.
