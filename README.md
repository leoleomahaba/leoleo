# LEO LEO

Tovuti rahisi ya mahusiano kwa HTML, CSS, JavaScript, Supabase na GitHub Pages.

## 1. Supabase

1. Fungua https://supabase.com/dashboard na unda project mpya.
2. Nenda **SQL Editor**, bandika/endesha `supabase-schema.sql`.
3. Nenda **Authentication → URL Configuration**:
   - Site URL: URL ya GitHub Pages
   - Redirect URLs: URL sawa ya tovuti
4. Weka URL na key ya public/publishable katika `supabase-config.js`.

Key ya sasa iliyowekwa kwa frontend ni:
- `supabasePublishableKey`: `sb_publishable_...`
- `supabaseAnonKey`: JWT ya `anon`

## 2. GitHub Pages

1. Weka folda hii kwenye GitHub repository.
2. Nenda **Settings → Pages**.
3. Chagua **Deploy from a branch**.
4. Chagua branch `main` na folder `/ (root)`.
5. Subiri deployment ikamilike.

## 3. Usalama

- **Usitumie `SUPABASE_SECRET_KEY` au `service_role` key katika frontend.**
- Publishable/anon key ni key ya umma na inalindwa na Supabase RLS.
- Secret key iliyotumwa kwenye mazungumzo au repository inapaswa kubatilishwa/pitishwa katika Supabase Dashboard.
- Hifadhi picha kwenye bucket `avatars` yenye public read.
- RLS policies ziko katika `supabase-schema.sql`.

## 4. Endesha local

```powershell
python -m http.server 5500
```

Fungua `http://localhost:5500`.
