# Duet

A private cycle-tracking and wellness app for exactly two people.

## Run locally

```bash
bun install
bun run db:seed   # wipes local.db and fills it with sample data
bun run dev       # http://localhost:3000
```

Sample sign-ins: **Her** `duet-her-123`, **Him** `duet-him-123`.
Open the second account in a private window to use both at once.

To use one shared secret for both accounts, run `bun run db:secret` (re-seeding resets it).

No `.env` file is needed locally. See `.env.example` for every option.

## Deploy to Vercel

1. **Create a Turso database** (turso.tech) and copy its URL and auth token.
2. **Create the tables and your two accounts** from your computer. This adds no sample data:
   ```bash
   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... \
   HER_NAME=Nishadi HIM_NAME=Abdallah APP_TIMEZONE=Europe/London \
   HER_PASSWORD=... HIM_PASSWORD=... bun run db:setup
   ```
   Passwords need at least 8 characters. Add `--reset-passwords` to change them later.
3. **Optional, for push notifications:** run `bun run keys`.
4. **Deploy** (`bunx vercel`) with these environment variables:
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and for push `NEXT_PUBLIC_VAPID_PUBLIC_KEY`,
   `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`.
5. On each phone, open the site, **Add to Home Screen**, then enable notifications in Settings.
   iPhones only allow push from the installed app.

Never run `db:seed` against your real database.

### Reminder timing

The included Vercel cron runs once a day (07:00 UTC) and sends everything due that day.
For delivery at each reminder's own time, point an external scheduler at `/api/cron/reminders`
every few minutes with the header `Authorization: Bearer $CRON_SECRET`, and remove
`?mode=daily` from `vercel.json`.

## Good to know

- Period, ovulation and fertile-window dates are **estimates**, not medical advice or contraception.
- Only her account can edit periods. Each person controls whether the other sees their
  check-in details and notes in Settings. Private notes are never shown to the partner.
- Data is not end-to-end encrypted: whoever administers the database can read it.

## Layout

| Path | Contents |
| --- | --- |
| `app/(app)/` | Pages and server actions, one folder per feature |
| `components/` | Feature components, plus shared ones in `components/ui` |
| `lib/` | Database, auth, privacy-aware data access, cycle engine |
| `scripts/` | Account setup, development seed, push keys |
| `tests/` | `bun test` |
