# RAQEEB — Video, Ads & Business Solutions

Website for RAQEEB (Dhaka, Bangladesh): video production, ad creative for marketing, ads setup and management, and managed business solutions. Hosted on Vercel.

## Pages
- `index.html` — Home
- `about.html` — About Us
- `work.html` — Work / Press blog posts
- `services.html` — Services (with live search)
- `careers.html` — Careers / collaboration + application form
- `application-status.html` — Application status check
- `contact.html` — Contact form (sends to the admin inbox)
- `admin.html` — Admin settings panel + messages inbox (see below)

## Admin panel (dynamic content)
All website text — contact info, home, about, services, work/press blog posts and careers — is dynamic and editable without touching code.

1. Go to **`/admin.html`** on the live site (e.g. `https://raqeeb-website-three.vercel.app/admin.html`).
2. Log in with the admin password. The password is stored in Vercel as the environment variable **`ADMIN_PASSWORD`** (Vercel project → Settings → Environment Variables). Change it there and redeploy to change the password.
3. Edit any tab (General & Contact, Home, About, Services, Work/Press Blogs, Careers), add/delete items, then press **Save & Publish**. The live site updates instantly.
   The **Messages** tab is your inbox: contact-form messages, job applications and application-status requests arrive there (not WhatsApp), with unread highlighting, mark read/unread, delete, and reply-by-email.
4. **Export JSON** downloads a backup of all content; **Import JSON** restores one; **Reset to Default** loads the original `content.json` (published only when you Save).

Messages inbox: the contact, application and status forms `POST` to `api/messages.js`, which stores each submission as its own JSON file under `messages/` in **Vercel Blob** (unguessable random suffix). A hidden honeypot field silently drops bot submissions. The admin Messages tab reads them with `GET /api/messages` (admin password required), marks read/unread with `PATCH`, and deletes with `DELETE`. WhatsApp chat buttons elsewhere on the site still open WhatsApp.

How it works: content is stored as `content.json` in **Vercel Blob** (connected to the Vercel project, which provides `BLOB_READ_WRITE_TOKEN`). The serverless function `api/content.js` serves it (`GET /api/content`), verifies the password (`POST`), and saves edits (`PUT`, requires the `x-admin-password` header matching `ADMIN_PASSWORD`). Public pages fetch `/api/content` and render from it, falling back to the bundled `content.json`, then to the static HTML.

## Contact
- Phone / WhatsApp: 01641-989275
- Email: rakibul-2015113241@sculp.du.ac.bd
- Location: Dhaka, Bangladesh

## Develop / deploy
Regenerate the site with `python3 ~/workspace/build_raqeeb_site.py`, then deploy the `raqeeb-website` folder to Vercel (project `raqeeb-website`). Requires the Vercel Blob store connected to the project and the `ADMIN_PASSWORD` environment variable set for production.
