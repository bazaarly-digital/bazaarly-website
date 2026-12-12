# Bazaarly website + admin panel

The public Bazaarly Digital Technology website (`/`) and the private admin panel (`/admin`).
Built with Next.js 14, Supabase and Vercel — the same tools as the shop stores.

## What the admin panel does

| Menu | What it changes |
|---|---|
| Enquiries | Every “Get a free quote” form. Call / WhatsApp buttons, status (New → Called → Won / Lost), private notes, spreadsheet download. Only the owner can delete. |
| Contact details | Phone, WhatsApp, email, address, offer line, notice bar. |
| Website text | The top of the home page: offer label, heading, search line with its changing words, ticks. |
| Services & prices | Groups and services: add, edit, reorder, hide, delete. Any service can have its own page (`/services/<address>`) with heading, features, steps, price card and demo link; its card then shows “See details”. The online store is the first one. |
| Packages | Package cards. |
| Questions (FAQ) | Questions and answers. |
| Photos of our work | The “Our work” gallery (hidden on the website until there is at least one photo). |
| My account & team | Change password, see the team, photo-upload settings (owner). |
| Clients (coming) | Client shops and change requests. Planned; shown greyed out. |

Saves show on the website straight away. Until a section is first edited, the website shows the
starting content written in `lib/defaults.ts`; the “Start editing” button copies it into the database.
If every item in a section is deleted the starting content comes back — hide items instead.

The comparison table, the “how it works” steps and the reasons section are fixed in code.

## One-time setup

### 1. Supabase (Bazaarly's own project, not a shop's)

1. Create a project on the free plan (region: Mumbai).
2. **SQL Editor** → paste the whole of `supabase/install.sql` → Run. Safe to run again.
3. **Authentication → Sign In / Providers → Email**: turn **off** “Allow new users to sign up”.
4. **Authentication → URL Configuration**:
   - Site URL: the website address (the Vercel address for now).
   - Redirect URLs: add `<website address>/admin/reset`.
5. **Authentication → Users → Add user**: the owner's email and a password (tick “Auto confirm”).
6. Make that user the owner — SQL Editor:

   ```sql
   insert into public.team_members (user_id, email, full_name, role)
   select id, email, 'Sujay Kumar', 'owner' from auth.users where email = 'OWNER EMAIL HERE';
   ```

   Staff later: same, with `'staff'`. Staff can do everything except delete enquiries and change photo settings.
   To remove someone: `update public.team_members set active = false where ...`.

### 2. Vercel

Import the GitHub repo, then **Settings → Environment Variables** (see `.env.example`):

| Name | Where from |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same page (anon / publishable key) |
| `SUPABASE_SERVICE_ROLE_KEY` | same page (service role / secret key) — **secret**, never in a `NEXT_PUBLIC_` name |
| `NEXT_PUBLIC_SITE_URL` | the website address |

Redeploy after adding them. When the domain is bought, add it in Vercel → Domains and update
`NEXT_PUBLIC_SITE_URL` and the two Supabase URL settings above.

### 3. Photos (optional)

Photos can be pasted as image links without any setup. To upload from the phone or computer,
the owner fills in the Cloudinary cloud name and an **unsigned** upload preset under My account & team.

## Database changes

Migrations live in `supabase/migrations/`. After adding one, run `npm run db:build` to regenerate
`supabase/install.sql` (`npm run db:check` fails if it is out of date). Each migration records itself
in `public.bazaarly_schema_versions`.

## Local work

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Safety notes

- Visitors can read only visible website content. They cannot read enquiries, the team list or the change log.
- Enquiries are saved by the server only, with spam checks (hidden field, 5 per address and 3 per phone number every 10 minutes).
- Every change is recorded in `activity_log` (shown on the dashboard).
- `/admin` is hidden from search engines.
