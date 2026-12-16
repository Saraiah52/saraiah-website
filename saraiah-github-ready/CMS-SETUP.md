# saraiah. CMS publishing setup

The browser editor publishes website changes through Cloudflare Pages Functions and the GitHub API.

For the full Cloudflare project setup, see [CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md).

## Required Cloudflare variables and secrets

In the Cloudflare Pages project, open **Settings → Variables and Secrets**. For the initial migration-branch deployment, set these in the Production environment:

- `CMS_USERNAME` — a private editor username.
- `CMS_PASSWORD` — a strong, unique editor password. Do not reuse another account password.
- `GITHUB_TOKEN` — a GitHub fine-grained personal access token stored as a secret.
- `CMS_GITHUB_BRANCH` — `cloudflare-pages-migration` for the first test; change it to `main` only after the pull request is merged and Cloudflare's Production branch has been switched to `main`.

The GitHub token should be limited to the `saraiah-website` repository and have only **Contents: Read and write** permission. Never put the token in the browser, in GitHub source files, or in chat.

After changing these variables, trigger a fresh deployment so the Pages Functions receive the updated values.

## Open the editor

After the deployment is ready, visit the Pages site URL plus `/admin.html`. The browser will display a sign-in prompt. Use the editor username and password configured in Cloudflare.

## Publish flow

1. Edit reviews, Up Next, or homepage details.
2. Press **Publish changes to website**.
3. Newly uploaded cover images are stored as separate files under `public/assets/covers/uploads/`.
4. The CMS creates one Git commit containing the updated data, cover files, and generated review pages.
5. Cloudflare Pages automatically rebuilds the connected branch.

## Safety

- The Cloudflare Pages middleware challenges for credentials before serving `admin.html` or either API endpoint.
- GitHub credentials are read only from Cloudflare environment variables and are never sent to the browser.
- The publishing function accepts only the expected data files, generated review-page paths, and hash-named cover files.
- Test the `cloudflare-pages-migration` branch and confirm publishing updates only that branch before merging to `main`.
- Keep the fine-grained GitHub token private. If it is ever exposed, revoke it in GitHub and create a replacement.
