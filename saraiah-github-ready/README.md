# saraiah.

Repository layout (relative to this project directory):
- `public/` — the public website.
- `public/admin.html` — the private CMS editor.
- `public/_routes.json` — limits Pages Function execution to the editor and API paths.
- `functions/_middleware.js` — protects the editor and publishing API with sign-in.
- `functions/api/` — secure CMS publishing and cover-upload endpoints.
- `CLOUDFLARE-SETUP.md` — Cloudflare Pages deployment instructions.
- `CMS-SETUP.md` — CMS variables, publishing, and security notes.

Cloudflare Pages build settings:
- Initial Production branch: `cloudflare-pages-migration` (for the first protected test only)
- Root directory: `saraiah-github-ready`
- Build command: `exit 0`
- Build output directory: `public`

After the migration has been tested and merged, switch the Cloudflare Production branch to `main` and set Production `CMS_GITHUB_BRANCH=main`.

Never commit passwords, API tokens, private personal information, or other secrets. Keep credentials in Cloudflare environment variables and secrets.

The existing Netlify configuration is retained as a rollback reference until the Cloudflare deployment has been fully tested.
