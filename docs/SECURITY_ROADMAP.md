# 18Bites — security & hardening roadmap



## Progress

| # | Issue | Status |
|---|--------|--------|
| 1 | OTP `role` privilege escalation (ADMIN via API) | ✅ Done — `auth.ts` + shared schema |
| 2 | Mock SMS `devCode` for any phone | ✅ Done — allowlist `MOCK_OTP_PHONES` |
| 3 | Finish time UTC / past times | ✅ Done — local datetime-local + Zod + API |
| 4 | Frontend `/auth/refresh` on 401 | ✅ Done — `api()` retry + cookie refresh on boot |
| 5 | Kitchen login refresh cookie | ✅ Done — `issueSession` on kitchen/login |
| 6 | Order tracking / socket authorization | ⬜ |
| 7 | Delivery OTP persistence for owner | ⬜ |
| 8 | Kitchen status transitions (no skip to DELIVERED) | ⬜ |
| 9 | Remove JWT `dev-secret` fallbacks in production | ⬜ |
| 10 | Seed passwords + delivery OTP attempt limits | ⬜ |
| 11 | `trust proxy` + `PORT` for deploy | ⬜ |
| 12 | CI tests for auth + order rules | ⬜ |

## How to test fix #1–2 locally

1. `docker compose up -d` and `npm run dev:api`
2. **Attack (should fail):**  
   `POST /auth/otp/request` with `{ "phone": "+919876543210", "role": "ADMIN" }`  
   → New user should only have **PLAYER** (check DB or verify response user roles after OTP).
3. **Rider without admin:** random phone + `role: "RIDER"` → **403**
4. **Seeded rider:** `+919999000001` + `role: "RIDER"` → OTP OK; `devCode` only if phone is on allowlist and `SMS_PROVIDER=mock`
5. **New player:** your phone + default role → sign up as PLAYER only

## Commit message template

```text
fix(auth): prevent OTP role escalation and limit mock devCode

- Only PLAYER self-signup; RIDER must pre-exist
- Reject ADMIN/KITCHEN via OTP (not in public schema)
- devCode only for MOCK_OTP_PHONES in mock SMS mode
```

## After all security fixes

Deploy: Neon + Render + Vercel (see project notes). Do **not** deploy before #1–8 are done.