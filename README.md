# Inspect Lane

Inspect Lane is a local inspection desk. An inspector records a lot, marks a checklist, and files a photo record: filename, width, height, and a note. A lot fails when any required check is fail, or when a photo’s short side is under 800 pixels. Those pixel numbers are typed by the inspector. The desk does not open the image and it does not detect labels, seals, or counts.

No paid APIs. Accounts use bcrypt password hashes and an httpOnly JWT cookie (`inspect_lane_session`). Permissions live in the database. Supervisors cannot edit roles or delete users. The decision job is `LOT_DECIDE`. The plant flag is `inspectEnabled`.

Maintainer: Imran Ahmed, me@imrandev.bd, https://github.com/imranbru99

Website: https://imrandev.bd

## Features

- **Lot tickets.** Each lot has a code, product, SKU, station, quantity, inspector, and notes. Open lots stay open until a decision job writes pass or fail.
- **Checklist.** Label present, seal intact, and count matches start on every new lot. Add more checks. Mark each one pass, fail, or n/a, and say whether it is required.
- **Photo record.** Filename, width, height, and a note. The short side is the smaller of width and height. Under 800 pixels fails the lot.
- **LOT_DECIDE.** A job reads the current checklist and photo records and writes an inspection result with the reasons. Re-run it after a correction.
- **inspectEnabled.** The plant flag. When it is off, the job completes and leaves the lot status and the saved result untouched.
- **Roles.** Admin, supervisor, and inspector. Supervisors work the board but cannot change the permission matrix or delete accounts.
- **Notices.** A failed lot notifies the inspector and the active supervisors who still want fail mail. Pass lots stay quiet.
- **CSV.** Supervisors download the register: code, status, inspector, short sides, and reasons.
- **Journal and plans.** Public pages for the method, the photo standard, pricing, and floor notes. Contact messages land on the board.

## Setup

```bash
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you are starting from the example. `JWT_SECRET` must be at least 32 characters. The SQLite file is `prisma/dev.db`.

Check the decision rule without the database:

```bash
npm run check
```

Process the queue from the shell, or from Admin → Jobs:

```bash
npm run jobs
```

When `inspectEnabled` is off, a job completes and leaves the lot unchanged.

## Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@inspect.test | Admin12345! |
| Supervisor | staff@inspect.test | Staff12345! |
| Inspector | user@inspect.test | User12345! |

Seeded lots:

- `IL-4401` — Amber glass jars. Label, seal, and count all pass. Photo `jar-face.jpg` is 1800×1200. Status `pass`.
- `IL-4402` — Steel lid cartons. Required seal check fails. Optional print check also fails and is ignored. Photo `lid-flap.jpg` is 640×900. Status `fail`.

## Decision rule

A lot fails if:

- it has no checklist items
- any required check is fail
- a required check is not pass, fail, or n/a
- it has no photo record
- any photo short side (`min(width, height)`) is under 800, or the dimensions are not positive integers

A required check marked n/a does not fail the lot. An optional check marked fail does not fail the lot. A short side of exactly 800 passes the size rule.

The preview on the ticket uses this function immediately. The saved inspection result changes only when `LOT_DECIDE` runs and `inspectEnabled` is true.

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/method`, `/stations`, `/photo-standard`, `/samples`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/faq`, `/accessibility`, `/privacy`, `/terms`, `/forbidden`, `/server-error`.

Lane: `/lane`, `/lots`, `/lots/new`, `/lots/[id]`, `/lots/[id]/checks`, `/lots/[id]/photo`, `/lots/[id]/decision`, `/results`, `/results/[id]`, `/notifications`, `/profile`, `/preferences`.

Admin: `/admin`, `/admin/lots`, `/admin/checks`, `/admin/photos`, `/admin/results`, `/admin/users`, `/admin/roles`, `/admin/jobs`, `/admin/audit`, `/admin/settings`, `/admin/blog`, `/admin/notifications`, `/admin/messages`, `/admin/media`, `/admin/testimonials`, `/admin/pricing`.

CSV: `GET /api/lots/export` (admin and supervisor).

Failed renders use `error.tsx`. The standing server-error page is `/server-error`. There is no `/500` route.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
