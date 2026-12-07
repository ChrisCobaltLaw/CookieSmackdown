# Cookie Smackdown v2 — Hosted by Cobalt LLP

## Before you start
Keep your existing Supabase project, GitHub repository, Vercel project and environment variables. No new accounts or terminal commands are needed. This version creates NEW contests using the 27-point rubric. Old contests and 22-point ballots remain in the database but cannot be used in the new app. Export any old results you want to keep before deploying. Old URLs will not work in v2. Do not update while a live contest is in progress.

## 1. Update Supabase first
1. Open https://supabase.com/dashboard and select your existing project.
2. Open SQL Editor, choose New query, and open `supabase/UPDATE-V2.sql` from this download in a text editor.
3. Copy the entire SQL file into the new query. Click Run. It should finish without errors. If it fails, stop and save the exact error.
4. Recommended: use a new query for `supabase/VERIFY-V2.sql`. Copy the entire file and Run. It should show PASS. The test rolls back all temporary rows; it does not add a real contest.

## 2. Update GitHub
1. Open the existing repository connected to your Vercel project. Find the folder that contains the old package.json (usually the repository root).
2. Select Add file > Upload files.
3. Drag the contents of this unzipped folder into the upload area, not the zip file or the enclosing folder. Preserve the `site`, `supabase`, and `tests` folders. The new package.json replaces the old one. The new vercel.json and build.mjs must be beside it.
4. Commit changes to the production branch (usually main). Old app/, lib/, public/ and next.config.js files may remain: the new build does not use them. Do not upload a real .env or any secret keys.

## 3. Check Vercel
1. Open https://vercel.com/dashboard and select the existing project. Open Deployments.
2. GitHub normally triggers a new deployment. Look for the commit you just made and Ready. Do not redeploy an older commit by mistake.
3. The included vercel.json sets the framework to Other, skips package installation, uses `node build.mjs` and serves `dist`. This intentionally replaces Next.js with a dependency-free static site. If needed, confirm those settings under project Build and Deployment settings. Keep the same Root Directory. Node 20 or newer is required.
4. Existing variables should remain: NEXT_PUBLIC_SUPABASE_URL (https://your-id.supabase.co) and NEXT_PUBLIC_SUPABASE_ANON_KEY (public anon or publishable key). Never use a secret/service-role key. If the build reports missing variables, check that they apply to Production, then redeploy the newest commit.
5. Open your existing production domain, not a preview deployment. Add /admin/new. Create a TEST contest with two cookies.

## 4. Test the workflow
1. Enter two fake cookie names on separate lines, click Create contest. Save the full private organizer URL, including the # and everything after it. The contest starts closed.
2. Confirm each cookie has its own link and QR code. Open voting and scan the first QR code from your phone.
3. Give it 5, 5, 5, 5, 7. Submit; scan again using the same browser and confirm Already voted. Scan the second QR code and confirm it can still be scored.
4. On another phone/browser score the first cookie 4, 4, 4, 4, 5. Results should show 2 ballots and an average of 24.00 for the first cookie (27 and 21). The second cookie is unranked until scored.
5. Close voting. Try an unvoted cookie from a fresh browser: voting should be closed. Download the CSV. Do not use the test contest for the event.

## 5. Real event
1. Return to /admin/new on the production domain. Enter every real cookie name (one per line, unique names, up to 200, max 120 characters each). The list is fixed after creation to prevent accidental changes to printed QR codes. If the list is wrong, create a fresh contest before printing or voting.
2. Save the private organizer link. It grants control and access to results; never share it with voters. No judge accounts, names or passwords are required.
3. Click Print all QR codes or Download PNG for individual cookies. Print and place beside each plate. Check each printed QR with a phone. Keep using the same production domain.
4. Click Open voting. Judges score a single cookie on each scan and can skip others. Each score is saved immediately. Same browser cannot submit another score for that cookie; another browser/device or cleared storage can bypass this informal protection. Shared phones count as one browser. Use the same regular browser throughout.
5. View results, click Refresh results to update. Close voting at the end and download CSV. Rankings are by average total /27; exact ties share rank and unvoted cookies are unranked. Results are private to the organizer. No tie-breaker is imposed.

## Troubleshooting
- Invalid organizer link: use the complete URL including the # secret. If lost, the Supabase Table Editor contains cs2_contests (id and admin_key). Construct /admin/ID#ADMIN_KEY using the production domain. Keep that secret private.
- Function not found: confirm UPDATE-V2.sql ran in the same project as the Vercel environment URL. Retry after schema reload.
- Build failed: inspect the latest Vercel build log. Ensure vercel.json, build.mjs, package.json and site/ are in the root used by Vercel. Send the first error, not API keys.
- QR opens wrong URL: generate/print from the production domain, not a preview. Print black on white, without cropping the white border.
- If deployment fails, keep the old deployment or use Vercel's Instant Rollback on the prior production deployment. The v2 database script is additive. A rollback does not move v2 ballots into v1.
- Old v1 tables retain the original public policies for rollback compatibility; they are not used by v2. After accepting v2, consider separately restricting old tables, especially if they contain names. No admin link can guarantee identity; the site is intended for a low-stakes contest. Public contest creation is allowed.

## Verification performed before delivery
Local build with dummy public configuration, JavaScript syntax checks, 5 scoring/CSV unit tests, and two independent QR decode checks passed. Live PostgreSQL/Vercel integration was not available in the authoring environment; browser navigation was blocked by its policy. Run the included database verification and real phone test before the event. The new build has no npm dependencies. No real credentials are included.
