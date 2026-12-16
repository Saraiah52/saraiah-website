# saraiah.

Repository layout (relative to this Netlify base directory):
- `public/` — the public website deployed to Netlify.
- `public/admin.html` — the CMS editor, protected by a server-side Netlify Edge Function.
- `netlify/functions/` — secure CMS publishing endpoints.
- `netlify/edge-functions/` — access protection for the editor.
- `CMS-SETUP.md` — CMS publishing setup instructions.

Netlify publish directory: `public`.

This repository is currently public to allow Netlify deploy previews. Never commit passwords, API tokens, private personal information, or other secrets. Keep credentials in Netlify environment variables.

The secure CMS publishing changes are being tested on the `feature/secure-cms-publishing` branch before merging to `main`.
