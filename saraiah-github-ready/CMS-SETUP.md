# saraiah. CMS publishing setup

This branch adds a protected browser editor with one-click GitHub publishing.

## Netlify environment variables

Create these on the saraiah Netlify site. Set their scope to Functions and apply them to Deploy Previews while testing this branch:

- CMS_USERNAME — a username you choose.
- CMS_PASSWORD — a strong, unique password you choose. Do not reuse an account password.
- GITHUB_TOKEN — a fine-grained GitHub personal access token, stored as a secret.
- CMS_GITHUB_BRANCH — feature/secure-cms-publishing for this Deploy Preview. After review and merge, set the Production value to main.

The GitHub token should be restricted to the private repository Saraiah52/saraiah-website with Contents: Read and write permission only. Never put the token in the browser, in GitHub source files, or in chat.

## Open the editor

After the Deploy Preview is ready, visit its URL plus /admin.html. The browser will display a sign-in prompt. Use the CMS username and password you configured.

## Publish flow

1. Edit reviews, Up Next, or homepage details.
2. Press Publish changes to website.
3. Newly uploaded cover images are converted to separate files under public/assets/covers/uploads/.
4. The CMS creates one Git commit containing the updated data, cover files, and generated review pages.
5. Netlify automatically rebuilds that branch's Deploy Preview.

## Safety

- admin.html is served from public/, but a Netlify Edge Function challenges for credentials before serving it.
- Both publishing functions independently verify the same HTTP Basic credentials.
- GitHub credentials are read only from Netlify environment variables.
- The function accepts only the expected data files, generated review-page paths, and hash-named cover files.
- Keep this feature branch for testing. Do not merge to main until the preview and publishing flow have been tested.
- Keep the fine-grained token private. If it is ever exposed, revoke it in GitHub and create a replacement.
