# saraiah. on Cloudflare Pages

This branch prepares the site for Cloudflare Pages. Keep the existing Netlify deployment unchanged until the Cloudflare site and CMS have both been tested.

## Create the Pages project

1. In Cloudflare, open **Workers & Pages** and choose **Create application**.
2. Choose **Pages** and **Import an existing Git repository**.
3. Connect GitHub and grant the Cloudflare app access only to the `saraiah-website` repository.
4. Choose `Saraiah52/saraiah-website`.
5. Configure the build:
   - Initial Production branch: `cloudflare-pages-migration`
   - Framework preset: `None`
   - Root directory: `saraiah-github-ready`
   - Build command: `exit 0`
   - Build output directory: `public`
6. Deploy. Use the temporary `*.pages.dev` address for testing first. Do not add the custom domain yet.

**Important:** Keep `cloudflare-pages-migration` as the Production branch for the first test deployment. The current `main` branch still uses Netlify-only admin protection. Do not switch Cloudflare to `main` until the migration pull request has been tested and merged.

## Environment variables and secrets

In **Settings → Variables and Secrets**, create these for the Production environment used by the initial migration-branch deployment:

- `CMS_USERNAME` — a private editor username.
- `CMS_PASSWORD` — a strong, unique editor password. Do not reuse another account password.
- `GITHUB_TOKEN` — a GitHub fine-grained personal access token stored as a secret. Limit it to the `saraiah-website` repository and grant only **Contents: Read and write**.
- `CMS_GITHUB_BRANCH` — set to `cloudflare-pages-migration` during the first test.

Never put the token or password in this repository, a browser file, or a chat message. If a token is exposed, revoke it and create a replacement.

After setting the variables, trigger a fresh deployment so Pages Functions can read them.

## Test the GitHub publishing connection

While signed into the editor, open `/api/cms-github-check` on the same Cloudflare site. The private diagnostic reports the GitHub token account, repository access flags, and whether GitHub accepts a harmless test blob upload. The test blob is not attached to a branch and does not change website files. Never share tokens or passwords.

## Test the editor

- The private editor is at `/admin.html`.
- Cloudflare Pages middleware challenges for credentials before serving the editor or either API endpoint.
- The API endpoints are `/api/cms-publish` and `/api/cms-upload-cover`.
- Publishing writes website data, generated review pages, and uploaded cover files to the configured GitHub branch.
- Cloudflare Pages automatically rebuilds when the connected branch changes.

Test the temporary Pages address first. Confirm that the editor asks for a username/password, that unauthenticated API requests are rejected, and that publishing a small test update changes only the `cloudflare-pages-migration` GitHub branch. Confirm the updated book appears on the Pages site.

## Move from the test branch to main

Only after the preview/test deployment and publishing flow work:

1. Merge the Cloudflare migration pull request into `main`.
2. In Cloudflare Pages **Settings → Build → Branch control**, change the Production branch to `main`.
3. Change the Production `CMS_GITHUB_BRANCH` variable to `main`, then trigger a fresh deployment.
4. Test the admin login and publishing again.
5. Only after production works, add `saraiah.com` as the custom domain and follow Cloudflare's DNS instructions.

## Keep the existing site safe

Do not delete the Netlify project, its environment variables, or its domain configuration during testing. The existing site remains the rollback option until the Cloudflare version is confirmed working.

## Preserve editor changes from the old preview

Before switching to the new Pages address, open the old editor if it is still available and use **Publish & backup → Download backup JSON**. The editor also stores unsent changes in that browser's local storage/IndexedDB. Browser storage belongs to the old site origin and is not automatically copied to the new `pages.dev` address. Keep the backup file safe and import it into the Cloudflare editor after sign-in. Do not clear the old site's browser data until the backup has been checked.

