# Bhojpuri Samaaj Dhakuakhana

Membership, fees, and event-fund site for **Bhojpuri Samaaj Dhakuakhana**, Dhakuakhana, Lakhimpur, Assam.

Members apply without paying, an admin approves them and issues a Membership ID (`BSD-YYYY-001`), then the enrollment fee and later monthly renewals can be paid online (Razorpay, INR) or recorded as cash at the office. Active members can download a digital ID card. The public home page lists events with the amount collected and how it was used.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- PostgreSQL (Neon) and Prisma
- Session cookie signed with JWT (`jose`), roles `ADMIN` and `MEMBER`
- Cloudinary unsigned uploads for passport photos and event banners
- Razorpay Orders API, HMAC-SHA256 verification, and webhook
- ID card download with `html2canvas` and `jspdf`
- Member and payment export with `xlsx`

## 1. Install

From this folder (`bsd`):

```bash
npm install
```

## 2. Environment

```bash
copy .env.example .env
```

On macOS or Linux use `cp .env.example .env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon connection string. Use `?sslmode=require`. The pooled URL is fine for the app. |
| `JWT_SECRET` | Long random string. Signs the HTTP-only session cookie. |
| `NEXT_PUBLIC_APP_URL` | Public site URL with no trailing slash. Used in the WhatsApp approval message. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Server key pair. Amounts are always taken from `SystemSetting`, never from the browser. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same key id, exposed to Checkout. |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook signing secret from the Razorpay dashboard. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Unsigned image upload preset. |
| `CRON_SECRET` | Bearer token for `POST` or `GET /api/admin/generate-dues`. |
| `ADMIN_SEED_MOBILE` / `ADMIN_SEED_PASSWORD` | First admin, created by the seed script only. |
| `NEXT_PUBLIC_OFFICE_PHONE` / `NEXT_PUBLIC_OFFICE_EMAIL` | Shown on Contact, Terms, Privacy, and Refund. Set these before taking live payments. |

Office address text lives in `src/lib/org.ts`.

## 3. Database

Create a Neon project, put its connection string in `DATABASE_URL`, then:

```bash
npx prisma db push
npm run seed
```

`prisma db push` creates the tables. `npm run seed` inserts:

- One admin (`ADMIN_SEED_MOBILE` / `ADMIN_SEED_PASSWORD`, Membership ID `BSD-ADMIN`)
- Fee settings: enrollment ₹500, monthly ₹100
- `9000000001` — application `APP-YYYY-001`, status `PENDING_APPROVAL`, password `Member@123`
- `9000000002` — `BSD-YYYY-001`, status `APPROVED_UNPAID`, password `Member@123`
- `9000000003` — `BSD-YYYY-002`, status `ACTIVE`, enrollment already recorded, current month unpaid, password `Member@123`
- One published sample event (Chhath Puja Mahotsav)

Change the admin password after the first login (update it in the database). Do not keep `ChangeMe@123` on a public server.

To save a migration instead of `db push`:

```bash
npx prisma migrate dev --name init
```

## 4. Cloudinary

1. Create a Cloudinary account and copy the cloud name.
2. Settings → Upload → Add upload preset.
3. Signing mode: **Unsigned**. Preset name: `bsd_unsigned` (or whatever you put in `.env`).
4. Restrict the preset to images.

Passport photos and event banners upload from the browser straight to Cloudinary. The API only stores `https://res.cloudinary.com/...` URLs.

## 5. Razorpay

1. Use test keys while you are setting up. Switch to live keys only after the contact and policy pages show a real phone and email.
2. Webhook URL: `https://YOUR_DOMAIN/api/razorpay/webhook`
3. Events: `payment.captured` and `order.paid`
4. Set the webhook secret as `RAZORPAY_WEBHOOK_SECRET`.

Checkout calls `/api/razorpay/create-order`, then `/api/razorpay/verify` checks `razorpay_signature` with HMAC-SHA256. The webhook repeats the same idempotent finaliser, so a closed browser still records the receipt. A payment id is stored once.

Test card (Razorpay test mode): `4111 1111 1111 1111`, any future expiry, any CVV.

Footer pages required by Razorpay: `/contact`, `/terms`, `/privacy-policy`, `/refund-policy`.

## 6. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production:

```bash
npm run build
npm start
```

## Monthly dues

On the admin dashboard, **Generate this month's dues** creates one unpaid row for every `ACTIVE` member for the current month in India (Asia/Kolkata). Running it again does not duplicate rows. The fee copied onto the row is the monthly fee at that moment. Changing the fee later does not rewrite rows already created.

You can also call the endpoint on the 1st of each month:

```bash
curl -X POST https://YOUR_DOMAIN/api/admin/generate-dues -H "Authorization: Bearer YOUR_CRON_SECRET"
```

`vercel.json` schedules that path at 00:00 UTC on the 1st (05:30 IST). On Vercel, set `CRON_SECRET`; Vercel sends it as `Authorization: Bearer`. The GET handler accepts the cron secret only. The POST handler accepts either the cron secret or a signed-in admin.

## What each area does

- **Home** — mission, Dhakuakhana office, apply / quick pay / login, and published events with collections and expenses.
- **`/enroll`** — application only. Status becomes `PENDING_APPROVAL`. The confirmation shows `APP-YYYY-XXX`. No payment is taken.
- **`/quick-pay`** — search by Membership ID or mobile. Pending applications see “Your application is awaiting Admin approval.” Approved members can pay the enrollment fee. Active members can pay one or more unpaid months.
- **`/member`** — name, Membership ID, status, paid vs remaining, ledger, and Razorpay for dues. Login accepts Membership ID or mobile, plus password.
- **`/member/id-card`** — printable card after status is `ACTIVE`. Download PDF or PNG.
- **`/admin`** — active members, pending applications, this month’s online vs cash collection, and unpaid dues for this month.
- **`/admin/approvals`** — approve (next `BSD-YYYY-XXX`, then a WhatsApp link) or reject with an optional reason.
- **`/admin/cash-entry`** — mark the enrollment fee or selected months as paid in cash. Stores `OFFLINE_CASH`, the admin who received it, and a receipt number. Enrollment cash moves the member to `ACTIVE`.
- **`/admin/members`** — filter by status and by paid / unpaid this month. Export the filtered list to Excel or CSV.
- **`/admin/events`** — create, edit, delete, and show or hide events on the home page.
- **`/admin/settings`** — change the enrollment fee and monthly fee without a code change.

## Notes

- Membership numbers are issued inside a database transaction with a Postgres advisory lock, and non-numeric codes such as `BSD-ADMIN` are skipped, so the sequence stays `001`, `002`, `003`.
- Public search returns a shortened name and billing status. It does not return the address, photo, or mobile number.
- Session cookies are HTTP-only, `SameSite=Lax`, and `Secure` in production. They last 7 days.
