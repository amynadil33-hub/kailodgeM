# Kai Lodge Maldives

The website sends contact enquiries, booking requests, and payment-reference notifications to
`kailodgemv@gmail.com`. The temporary default admin owner account is `amynadil33@gmail.com`.

## 1. Connect Supabase

For a Supabase project created in v0, open its resource from the Vercel team’s **Storage** tab and select **Open in Supabase**. Use the existing project for the steps below. [Supabase Marketplace guide](https://supabase.com/docs/guides/integrations/vercel-marketplace)


1. For a new installation, create a project at [Supabase](https://supabase.com/dashboard).
2. Apply only the pending migrations. On a new project, open **SQL Editor** and run the following files in order:
   - `supabase/migrations/20261110000001_schema.sql`
   - `supabase/migrations/20261110000002_security_and_booking.sql`
   - `supabase/migrations/20261110000003_admin_operations.sql`
   - `supabase/migrations/20261119000001_update_room_categories_and_prices.sql`
   - `supabase/migrations/20261122000001_staff_portal_data_api_grants.sql`
   - `supabase/migrations/20261230000001_fix_expire_stale_holds.sql`

   For an existing installation with the earlier migrations applied, run only
   `supabase/migrations/20261230000001_fix_expire_stale_holds.sql` to fix the booking availability
   error caused by expiring unpaid holds. This replaces the function without deleting bookings
   or changing its existing permissions. Merging the file or redeploying Vercel does not apply
   the database migration. Afterwards, search dates on `/book` and confirm availability loads.

   On a fresh database, either run `supabase/seed.sql` or sign in as the owner and use **Room types → Load Kai Lodge catalogue**.
   Both options create the three Kai Lodge categories. Physical-room placeholders remain inactive until you rename and activate them,
   so they cannot accidentally accept bookings.
3. In **Project Settings → API**, copy the project URL, publishable/anon key, and server-only secret/service-role key.
4. In **Authentication → URL Configuration**, set the production **Site URL** and add the callback and password recovery redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://www.kailodge.com/auth/callback`
   - `http://localhost:3000/auth/callback?flow=recovery`
   - `https://www.kailodge.com/auth/callback?flow=recovery`

   `kailodge.com` currently redirects to `www.kailodge.com`, so use the `www` address as the canonical Site URL. Keep the two old `kailodge-m.vercel.app` callback entries temporarily while previously issued confirmation and recovery links expire, then remove them.

## 2. Connect email delivery

The public forms send mail directly from a server-side Vercel function through Gmail SMTP.

1. Sign in to the Google account for `kailodgemv@gmail.com` and enable **2-Step Verification**.
2. Open [Google App Passwords](https://myaccount.google.com/apppasswords), create one named **Kai Lodge Vercel**, and copy the generated 16-character password.
3. Use that App Password for `SMTP_PASSWORD`. Do not use the normal Gmail password.

The recipient and authenticated sender are already set to `kailodgemv@gmail.com`. SMTP credentials stay on the server and are never sent to the browser. These variables are for website form notifications; Supabase confirmation and password-reset emails use the SMTP configuration in the Supabase Authentication dashboard.

## 3. Add environment variables

For local development, copy `.env.example` to `.env.local` and fill in the blank values. In PowerShell:

```powershell
Copy-Item .env.example .env.local
```

For Vercel, add the same variables under **Project → Settings → Environment Variables**:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLISHABLE-KEY
SUPABASE_SECRET_KEY=YOUR-SERVER-ONLY-SECRET-KEY
NEXT_PUBLIC_SITE_URL=https://www.kailodge.com
ADMIN_OWNER_EMAILS=amynadil33@gmail.com

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=kailodgemv@gmail.com
SMTP_PASSWORD=YOUR-16-CHARACTER-GOOGLE-APP-PASSWORD
SMTP_FROM=Kai Lodge Website <kailodgemv@gmail.com>
CONTACT_EMAIL_TO=kailodgemv@gmail.com
```

The legacy names `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` also work. Keep `.env.local`, `SMTP_PASSWORD`, and server keys private. Never prefix SMTP variables with `NEXT_PUBLIC_`. Redeploy after changing production environment variables.

## 4. Create the owner account

1. Start the site with `pnpm dev`, or open the deployed site.
2. Visit `/admin/login` and select **New team member? Create an account**.
3. Register with `amynadil33@gmail.com` and choose a strong password.
4. Open the confirmation email in the browser where you registered, then sign in.

After the email is confirmed, the server automatically adds this user to `admin_users` with the `owner` role on first sign-in.
An owner can assign additional confirmed accounts under **Settings → Team**.

### Reset a staff password

Open `/admin/login` and choose **Forgot password?**. Enter the staff email and open the reset link in the same browser to choose a new password. The account keeps its existing team role. Keep the default Supabase password recovery email link and use the recovery redirect URLs above.

Supabase's default email service delivers only to addresses on the Supabase project team. Configure custom SMTP in Supabase Authentication to send confirmations and reset links to other staff. [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)

## 5. Verify the forms

Submit one test from the contact page and one from the booking page. Both should arrive at `kailodgemv@gmail.com`. If a form says
email is not configured, check `SMTP_USER` and `SMTP_PASSWORD`, then redeploy. For Gmail, port `465` uses `SMTP_SECURE=true`; port `587` uses `SMTP_SECURE=false`.

## Local development

```powershell
pnpm install --frozen-lockfile
pnpm dev
```
