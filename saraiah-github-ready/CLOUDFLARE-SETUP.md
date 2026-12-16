# saraiah. on Cloudflare Pages

This branch prepares the site for Cloudflare Pages. Keep the existing Netlify deployment unchanged until the Cloudflare preview and CMS have both been tested.

## Create the Pages project

1. In Cloudflare, open **Workers & Pages** and choose **Create application**.
2. Choose **Pages** and **Import an existing Git repository**.
3. Connect GitHub and grant the Cloudflare app access only to the `saraiah-website` repository.
4. Choose `Saraiah52/saraiah-website`.
5. Configure the build:
   - Production branch: `main`
   - Framework preset: `None`
   - Root directory: `saraiah-github-ready`
   - Build command: `exit 0`
   - Build output directory: `public`
6. Deploy. Use the temporary `*.pages.dev` address for testing first. Do not add the custom domain until the preview and CMS have been tested.

## Environment variables and secrets

In **Settings → Variables and Secrets**, create these for both Preview and Production:

- `CMS_USERNAME` — a private editor username.
- `CMS_PASSWORD` — a strong, unique editor password. Do not reuse another account password.
- `GITHUB_TOKEN` — a GitHub fine-grained personal access token stored as a secret. Limit it to the `saraiah-website` repository and grant only **Contents: Read and write**.
- `CMS_GITHUB_BRANCH` — set differently by environment:
  - Preview: `cloudflare-pages-migration`
  - Production: `main`

Never put the token or password in this repository, a browser file, or a chat message. If a token is exposed, revoke it and create a replacement.

After setting the variables, trigger a fresh deployment so Pages Functions can read them.

## Editor and publishing

- The private editor is at `/admin.html`.
- Cloudflare Pages middleware challenges for credentials before serving the editor or either API endpoint.
- The API endpoints are `/api/cms-publish` and `/api/cms-upload-cover`.
- Publishing writes website data, generated review pages, and uploaded cover files to the configured GitHub branch.
- Cloudflare Pages automatically rebuilds when the connected branch changes.

Test the preview branch first. Confirm that the editor asks for a username/password, that publishing updates only the Preview branch, and that the preview site reflects the changes. Then merge the migration into `main`, set Production `CMS_GITHUB_BRANCH` to `main`, and test again before changing the custom domain DNS.

## Keep the existing site safe

Do not delete the Netlify project, its environment variables, or its domain configuration during testing. The existing site remains the rollback option until the Cloudflare version is confirmed working.
