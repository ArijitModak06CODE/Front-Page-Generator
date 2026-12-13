# University Portal

Assignment front-page generators for MAKAUT, Jadavpur University and University of Calcutta.
Static site (plain HTML/CSS/JS) + one small Vercel function (`api/visit.js`) that sends the visitor email.

## Deploy on Vercel

Push this folder to GitHub (or run `vercel` from it) and import it in Vercel. Framework preset: **Other** — `vercel.json` already sets the build command and output folder. Vercel installs the one dependency (`nodemailer`) by itself.

### Deploy without GitHub

- **Vercel Drop:** go to https://vercel.com/drop, sign in, drag the zip (or the unzipped folder) onto the page, pick your team, name the project and **Deploy**.
- **Vercel CLI:** in the unzipped folder run `npx vercel --prod`.

Either way, your email settings come from `api/_config.js` (already filled in), so nothing else needs to be set up in Vercel. Test with `?gate=1` after deploying.

### Visitor-name emails (direct from your Gmail)

Every time someone opens the site (new tab / new visit) they are asked for their name (`gate.js`); moving between pages in the same tab does not ask again. `api/visit.js` then emails you the name, page, time, city/country and device straight from your own Gmail — no third-party form service. It usually arrives within a few seconds.

One-time setup (about 3 minutes):
1. Google Account → **Security** → turn on **2-Step Verification** (needed for step 2).
2. Open https://myaccount.google.com/apppasswords → name it `University Portal` → **Create** → copy the 16-letter code (spaces don't matter).
3. Open **`api/_config.js`** in this folder and replace `PASTE_YOUR_16_LETTER_APP_PASSWORD_HERE` with that code (keep the quotes). Save.
4. Upload/push the folder to a **PRIVATE** GitHub repository and deploy it on Vercel.

**Keep the repository private** — the app password can read and send mail from your Gmail. (Alternative that keeps it out of the code: leave the file as is and add `GMAIL_USER` and `GMAIL_APP_PASSWORD` in Vercel → Settings → Environment Variables, then Redeploy. Values set there win over the file.)

Test: open your site with `?gate=1` at the end of the URL, enter a name, and check your inbox (also Spam the first time). Mail sent from your own address to yourself shows up as a normal inbox message.

Notes
- You can revoke the app password any time in your Google account (then create a new one and update `api/_config.js`).
- If sending fails, the visitor still enters and the notice is retried on their next visit.
- A name needs at least two words (letters only); otherwise the prompt asks again.
- The prompt is skipped for Google/Bing, link-preview bots and Lighthouse, so SEO and share previews are unaffected. `?gate=1` forces it for testing.
- To ask on every single page load, remove the `if (valid(clean(sget(KEY))) ...)` line in `gate.js`.
- This is a name prompt, not security — anyone technical can bypass it.

### Domain / SEO

Canonical links, social-share URLs, `sitemap.xml` and `robots.txt` are filled automatically with your Vercel production domain at build time (`scripts/prepare.js`). Using a custom domain? Add `SITE_URL=www.yourdomain.com` in Vercel env vars and redeploy. Then submit `https://yourdomain/sitemap.xml` in Google Search Console.

Short links work too: `/makaut`, `/jadavpur`, `/calcutta`.

## Editing

Pages are generated — don't edit the `index.html` files by hand.

- Page layout and text: `source/build.py`, `source/generators/*.html`
- Styles: `source/site.css`, `source/header.css`, `source/footer.css`, `source/generators/*.css`
- Rebuild: `python3 source/build.py` (needs Pillow)
- Share images (`og/*.jpg`, 1200×630) are static files; replace them if you want different ones.

## Layout

```
api/visit.js        emails a visitor's name to you (Gmail SMTP)
api/_config.js      your email settings (edit this)
gate.js             name prompt
package.json        dependency: nodemailer
scripts/prepare.js  Vercel build step (copies site to dist/, fills in domain)
vercel.json         build, headers, short-URL rewrites
og/                 social share images
source/             generator sources (not deployed)
```
