# Mobil Music Salon — Setup Instructions

Follow these steps to get your admin dashboard live at admin.mobilmusicsalon.org.
Estimated time: ~15–20 minutes.

---

## Step 1: Set up your database (Supabase)

1. Go to https://supabase.com and create a free account
2. Click "New Project" — name it "mobil-music-salon"
3. Choose a region close to you (e.g. US East)
4. Wait for it to set up (~2 minutes)
5. Go to the **SQL Editor** (left sidebar) and paste + run this:

```sql
create table app_data (
  key text primary key,
  value jsonb,
  updated_at timestamptz default now()
);

alter table app_data enable row level security;

create policy "Allow all" on app_data
  for all using (true) with check (true);
```

6. Go to **Settings > API** and copy:
   - **Project URL** (looks like: https://xxxx.supabase.co)
   - **anon public key** (long string starting with "eyJ...")

---

## Step 2: Configure your environment

1. In the project folder, find the file called `.env.example`
2. Make a copy of it named `.env.local`
3. Fill in your values:

```
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
REACT_APP_ADMIN_PASSWORD=choose-a-strong-password
```

---

## Step 3: Deploy to Vercel

1. Go to https://vercel.com and create a free account (sign in with GitHub is easiest)
2. Click "Add New > Project"
3. Click "Import" and upload this project folder
   - Or push it to a GitHub repo and import from there
4. In the "Environment Variables" section, add the three variables from Step 2
5. Click **Deploy** — it'll be live in ~2 minutes at a vercel.app URL

---

## Step 4: Connect your domain

1. In your Vercel project, go to **Settings > Domains**
2. Add: `admin.mobilmusicsalon.org`
3. Vercel will show you a DNS record to add
4. Log into wherever you registered mobilmusicsalon.org (e.g. Google Domains, GoDaddy)
5. Add the DNS record Vercel gives you
6. Wait 5–30 minutes for it to go live

---

## Changing your password later

Edit the `REACT_APP_ADMIN_PASSWORD` environment variable in your Vercel project settings
(Settings > Environment Variables) and redeploy.

---

## Questions?

Bring this file back to Claude and ask for help with any specific step!
