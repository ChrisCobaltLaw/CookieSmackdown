# Cookie Smackdown
Hosted by Cobalt LLP.

This is a simple hosted web app for your cookie contest. This updated build pins stable Next.js/React versions for Vercel deployment.

Judges score each cookie on:
- Originality: 1 to 7
- Taste: 1 to 5
- Uniformity: 1 to 5
- Texture: 1 to 5

The app adds those 4 scores together for each cookie, averages the scores across all judges, and ranks cookies by highest average score.

## What I already set up for you
- The app title says **Cookie Smackdown**.
- The app shows the **Cobalt LLP** logo.
- The default contest name is **Cookie Smackdown**.
- Judges do **not** need a password.

## What you need
You only need these free accounts:
1. Supabase
2. GitHub
3. Vercel

## Super simple setup

### 1) Put the database in Supabase
1. Go to Supabase and create a new project.
2. In that project, click **SQL Editor**.
3. Open the file `supabase/schema.sql` from this folder.
4. Copy everything in that file.
5. Paste it into the SQL Editor.
6. Click **Run**.

### 2) Copy 2 things from Supabase
In Supabase, go to **Project Settings** → **API**.
Copy these two values:
- **Project URL**
- **anon public key**

Keep them handy.

### 3) Put the app on GitHub
1. Create a new GitHub repository.
2. Upload all of the files from this folder into that repository.

### 4) Deploy on Vercel
1. Go to Vercel.
2. Click **Add New Project**.
3. Import your GitHub repository.
4. Add these environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL=your Supabase Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=your Supabase anon public key
```

5. Click **Deploy**.

### 5) Create your contest
When Vercel finishes, open:

```text
https://your-site-name.vercel.app/admin/new
```

Then:
1. Leave the contest name as **Cookie Smackdown** or change it.
2. Enter one cookie name per line.
3. Click **Create contest**.

### 6) Share the voting link
After you create the contest, the app shows you:
- the **voting link** for judges
- the **results link**
- the **admin link**

Send the voting link to judges or turn it into a QR code.

## Helpful links in the app
- Voting: `/vote/YOUR_CONTEST_ID`
- Results: `/results/YOUR_CONTEST_ID`
- Admin: `/admin/YOUR_CONTEST_ID`

## Important note
This is an informal setup. Anyone with the voting link can submit scores.
