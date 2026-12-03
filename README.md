# LEO LEO — Complete starter

This package upgrades the supplied `index.html` and `script.js` into a bilingual (Kiswahili/English), free-membership, adults-only relationship platform starter.

## Included
- Responsive homepage and bilingual toggle
- Registration and login using Supabase Auth
- Adult-only date-of-birth check (18+)
- Member profile editing and avatar upload
- Profile discovery and filters (gender, region, age)
- Likes and mutual-match creation
- Private messages restricted to mutual matches
- RLS policies, blocking and reporting tables
- Privacy and terms starter pages

## Important before publishing
The website is not live-functional until you connect your own Supabase project. Do not publish with placeholder credentials. Do not put a Supabase `service_role` key in browser JavaScript. Only use the project's anon/public key.

## Setup
1. Create a project at https://supabase.com/
2. In Supabase, open **SQL Editor** and run all contents of `supabase_schema.sql`.
3. In **Project Settings → API**, copy the Project URL and anon/public key.
4. Open `script.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_PUBLIC_KEY`
5. In Supabase **Authentication → URL Configuration**, add your GitHub Pages URL to Site URL and Redirect URLs, e.g. `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
6. Enable email confirmation in Authentication settings. Configure SMTP for reliable production email delivery.
7. Upload `index.html`, `styles.css`, `script.js`, `privacy.html`, `terms.html` and `supabase_schema.sql` to your GitHub repository root.
8. In GitHub repository Settings → Pages, publish from the main branch/root.
9. Test registration with an adult test account, email confirmation, profile edit, like, mutual match and messaging.

## Current limitations / next production tasks
- This is a deployable starter, not a fully audited commercial product.
- Add server-side moderation workflow and a trusted admin role before public launch.
- Add report/block user controls to the member UI; the database tables and policies are included.
- Add realtime message subscriptions and unread-message notifications.
- Configure email templates, CAPTCHA/rate limits, backups, monitoring and a custom domain.
- Have privacy terms reviewed for applicable Tanzanian data-protection requirements.
- Do not use sample member photos or invented membership counts as real users.
- Only allow adults 18+; provide a process for reporting underage accounts.
- Never collect or display home addresses, financial details, or identity documents in public profiles.

## Database notes
The SQL enables Row Level Security. Messages are allowed only between mutual-match participants. Mutual likes automatically create a match. The admin role is intentionally not self-assignable from the browser; implement it through trusted server-side administration.
