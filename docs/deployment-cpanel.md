# Putting the portfolio on cPanel (bongz.co.za)

**Status:** prepared on 17 December 2026. Nothing has been uploaded.

## What is ready

- `public/.htaccess` holds the server settings. Every build copies it into `dist/`.
- `dist/` is the finished website. Upload what is inside it, not the folder itself.

## What the settings do

| Address | Result |
|---|---|
| `/about`, `/expertise`, `/work/enl-mutual-bank`, `/work/ezitransact` | Open directly and survive a refresh |
| Any later case study under `/work/` | Works without changing this file |
| `/about/` | Moves to `/about` |
| A picture, font or script that does not exist | A true "not found" |
| Word, PDF, Excel, zip, log, `.env` and similar files | Refused, even if uploaded by mistake |
| Lists of the files in a folder | Never shown |

Browsers keep the hashed files for a year and other pictures for a week, but check the page itself every time. A new version therefore shows at once. If you replace a picture without renaming it, visitors may see the old one for up to a week.

**If you later want a downloadable CV**, remove `pdf` from the blocked list in `public/.htaccess` and upload a version made for the public.

## Before uploading

1. Run the full tests.
2. Build: `npm run build`.
3. Check the build: `node scripts/phase10/check-public-build.mjs dist`. It must find nothing.
4. Rehearse the addresses. In one terminal: `node scripts/phase10/serve-htaccess.mjs dist 5197`. In another: `node scripts/phase10/check-routes.mjs http://127.0.0.1:5197 dist`.

## Uploading (you sign in yourself)

1. In cPanel, open **Domains** and note the document root of `bongz.co.za`.
2. **Back up what is there now**, including any `.htaccess`.
3. If the existing `.htaccess` has a block that cPanel generated for PHP, keep that block below these settings.
4. **Check for other websites in folders inside the same document root.** These settings would also apply to them, and could send their addresses to your portfolio. If there are any, give `bongz.co.za` its own folder first.
5. In File Manager, turn on **Show Hidden Files**, or `.htaccess` will be missed.
6. Upload the contents of `dist/`.
7. In **Domains**, turn on **Force HTTPS Redirect** once the certificate works. The settings file leaves this to cPanel.

## Straight after uploading

- Open `/`, `/about`, `/expertise`, `/work/enl-mutual-bank`, `/work/ezitransact`, `/robots.txt` and `/sitemap.xml` directly, and refresh each one.
- Open `/images/hero/private-document.docx`. It must be refused.
- If every page shows "Internal Server Error", rename `.htaccess` to `htaccess-off.txt`. The homepage will return while the cause is found in cPanel's **Errors** page.

## Limits

- The rules were rehearsed with a small local server that reads the rewrite lines of this same file. They have **not** run on Apache or LiteSpeed yet, so the caching, security and compression lines are untested.
- An address that does not exist shows your "Page not found" page, but the server answers 200, not 404. Search engines may treat that differently.
