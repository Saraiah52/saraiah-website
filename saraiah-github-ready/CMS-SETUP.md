# saraiah. CMS publishing setup

This branch adds a protected browser editor with one-click GitHub publishing.

## Netlify environment variables

Create these on the saraiah Netlify site. While testing this branch, apply them to the Deploy Previews context. For variables that support scope selection, choose Functions. If your plan does not offer scope selection, keep the default available scope.

- CMS_USERNAME — a username you choose.
- CMS_PASSWORD — a strong, unique password you choose. Do not reuse an account password.
- GITHUB_TOKEN — a fine-grained GitHub personal access token, stored as a secret.
- CMS_GITHUB_BRANCH — `feature/secure-cms-publishing` for this Deploy Preview.

The repository is currently public. Create the fine-grained token for the Saraiah52 resource owner, select only the `saraiah-website` repository, and grant Contents: Read and write permission only. Never put the token in the browser, in GitHub source files, or in chat.

After changing these environment variables, trigger a fresh deploy of the `feature/secure-cms-publishing` branch so the Functions receive the updated values.

After the preview and publishing flow have been tested and the pull request is merged to `main`, set the Production context values for the same four variables. Use the same private username/password and token, and set CMS_GITHUB_BRANCH to `main`.

## Open the editor

After the Deploy Preview is ready, visit its URL plus `/admin.html`. The browser will display a sign-in prompt. Use the CMS username and password you configured.

## Publish flow

1. Edit reviews, Up Next, or homepage details.
2. Press Publish changes to website.
3. Newly uploaded cover images are converted to separate files under `public/assets/covers/uploads/`.
4. The CMS creates one Git commit containing the updated data, cover files, and generated review pages.
5. Netlify automatically rebuilds that branch's Deploy Preview.

## Safety

- `admin.html` is served from `public/`, but a Netlify Edge Function challenges for credentials before serving it.
- Both publishing functions independently verify the same HTTP Basic credentials.
- GitHub credentials are read only from Netlify environment variables.
- The function accepts only the expected data files, generated review-page paths, and hash-named cover files.
- Keep this feature branch for testing. Do not merge to `main` until the preview and publishing flow have been tested.
- Keep the fine-grained token private. If it is ever exposed, revoke it in GitHub and create a replacement.
