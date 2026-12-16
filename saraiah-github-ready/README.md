# saraiah.

Repository layout:
- `public/` — the public website deployed to Netlify.
- `admin.html` — private/local visual editor. It must remain outside `public/`.
- `EDITING-GUIDE.md` — editing instructions.

Netlify publish directory: `public`.

Keep this GitHub repository private. Netlify publishes only the `public/` directory, so `admin.html` is not deployed.


CMS publishing setup is documented in CMS-SETUP.md. The editor is served at /admin.html and protected by a server-side Netlify Edge Function.

The secure CMS publishing changes are being tested on the `feature/secure-cms-publishing` branch before merging.
