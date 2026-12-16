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


## Contact form email setup

The contact page now submits to the Cloudflare Pages Function at `/api/contact`. It uses Cloudflare Turnstile for spam protection and Cloudflare Email Sending to deliver messages to the same private inbox previously used by the Netlify contact form.

### 1. Onboard the sending domain

1. In the Cloudflare dashboard, open **Compute → Email Service → Email Sending**.
2. Select **Onboard Domain** and choose `saraiah.com`.
3. Review and allow Cloudflare to add its sending-authentication records, including the `cf-bounce` MX/SPF records and DKIM record.
4. If Cloudflare proposes a DMARC record, check that no other service sends email as `@saraiah.com` before accepting it. The contact form uses Cloudflare for sending.

This configures outbound sending. It does not create an inbox or change incoming email routing.

### 2. Verify the existing destination inbox

1. In Email Sending, open **Verified destinations**.
2. Add the same recipient address that previously received the Netlify contact notifications.
3. Complete the verification email sent to that inbox.

On Cloudflare's Free plan, Email Sending can send only to destination addresses verified in the account. The address must also be stored privately as the Pages secret `CONTACT_TO_EMAIL`.

### 3. Create an Email Sending API token

Create a Cloudflare API token scoped to this account with **Email Sending Write** permission. Store it as a secret named `CF_EMAIL_API_TOKEN` in the Pages project. Also add the Cloudflare account ID as `CF_ACCOUNT_ID`.

### 4. Create a Turnstile widget

1. Open **Turnstile** in the Cloudflare dashboard and create a widget named `saraiah contact form`.
2. Add both hostnames: `saraiah.com` and `www.saraiah.com`.
3. Choose **Managed** mode.
4. Copy the public site key into `public/js/contact-settings.js`, replacing `ADD_TURNSTILE_SITE_KEY_HERE`.
5. Store the private secret key in the Pages project as `TURNSTILE_SECRET_KEY`.

The secret key must never be placed in a public JavaScript file or committed to GitHub. The server validates every Turnstile response before sending an email.

### 5. Add Pages variables and secrets

Under **Workers & Pages → saraiah-website → Settings → Variables and Secrets**, add these to the Production environment:

| Name | Value |
|---|---|
| `CF_ACCOUNT_ID` | The Cloudflare account ID |
| `CF_EMAIL_API_TOKEN` | Secret API token with Email Sending Write |
| `CONTACT_TO_EMAIL` | Secret: the existing inbox for contact messages |
| `CONTACT_FROM_EMAIL` | A verified sender such as `contact@saraiah.com` |
| `TURNSTILE_SECRET_KEY` | Secret: the Turnstile private key |

After adding the variables and the public Turnstile site key, trigger a fresh deployment.

### 6. Test safely

1. Open `https://saraiah.com/contact.html`.
2. Send one test message using an address you control.
3. Confirm the message arrives in the existing recipient inbox.
4. Reply to the message and confirm that the reply goes to the sender's email address.
5. Check the spam folder if the message does not appear.

Do not publish or share the recipient address, Email Sending API token, or Turnstile secret. Do not remove the old Netlify project until this test succeeds.

## Keep the existing site safe

Do not delete the Netlify project, its environment variables, or its domain configuration during testing. The existing site remains the rollback option until the Cloudflare version is confirmed working.

## Preserve editor changes from the old preview

Before switching to the new Pages address, open the old editor if it is still available and use **Publish & backup → Download backup JSON**. The editor also stores unsent changes in that browser's local storage/IndexedDB. Browser storage belongs to the old site origin and is not automatically copied to the new `pages.dev` address. Keep the backup file safe and import it into the Cloudflare editor after sign-in. Do not clear the old site's browser data until the backup has been checked.

