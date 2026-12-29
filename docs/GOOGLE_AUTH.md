# Google sign-in (18Bites)

## Roles

| Portal   | Who can sign in | How role is chosen |
|----------|-----------------|--------------------|
| Player   | Anyone new      | New users → **PLAYER** only |
| Rider    | Invite-only     | **RIDER** must exist in DB (admin adds **email**) |
| Kitchen  | Invite-only     | **KITCHEN** + `kitchenVendorId` in DB |
| Admin    | Owner only      | **ADMIN** on your email in seed / `ADMIN_EMAIL` |

The client sends `portal` (which screen) — **never** a role. The API checks roles from PostgreSQL.

**Delivery OTP** is unchanged: shown in the app after ordering; riders verify at handoff.

## Google Cloud setup

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials  
2. Create **OAuth client ID** → Web application  
3. **Authorized JavaScript origins:** `http://localhost:3000` (+ your Vercel URL later)  
4. Copy **Client ID** into the **repo root** `.env` (not only `apps/web`):

```env
GOOGLE_CLIENT_ID="xxx.apps.googleusercontent.com"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="xxx.apps.googleusercontent.com"
```

API and web must use the **same** client ID.

5. **Restart** `npm run dev:web` after changing `.env` (Next.js only picks up `NEXT_PUBLIC_*` at startup).

`apps/web/next.config.mjs` loads the root `.env`. Next.js also reads **`apps/web/.env.local`** (gitignored) — copy `NEXT_PUBLIC_*` there if the client still misses vars.

**One dev server:** if port 3000 is taken, you may be viewing an old tab on 3000 while the app runs on **3001**. Stop all `next dev` processes and use one URL.

## Local demo without Google

```env
DEMO_AUTH=true
NEXT_PUBLIC_DEMO_AUTH=true
```

Use **Try demo** on player / kitchen / rider login. Runs `POST /auth/demo` as seeded users. **No admin demo** (by design).

Re-seed after pulling changes:

```bash
npm run db:seed
```

## Map your Gmail to roles

Before seed, set admin:

```env
ADMIN_EMAIL="you@gmail.com"
npm run db:seed
```

For rider/kitchen interviews, either:

- `POST /admin/riders` with `{ "email": "you@gmail.com", "phone": "+91..." }` while logged in as admin, or  
- Update seed emails to your test Google accounts.

## SMS OTP

Phone OTP login is removed from the UI. Legacy `/auth/otp/*` routes may remain for migration; do not use in production.