# CreatorFlow

**Your Entire Creator Workflow. One Simple Workspace.**

CreatorFlow is a premium, local-first content planning workspace for YouTube Shorts, Instagram Reels and TikTok creators. Plan videos, organize ideas, write scripts, manage publishing and track performance in one clean dashboard.

It is built with **plain HTML5, CSS3 and vanilla JavaScript**. There is no framework, no backend, no account, no API key and no paid service. All data is saved in the browser with `localStorage`.

---

## 1. What is included

| File | Purpose |
| --- | --- |
| `index.html` | Public landing page (hero, live dashboard preview, features, how it works, benefits, FAQ, footer) |
| `app.html` | The actual CreatorFlow workspace (dashboard) |
| `style.css` | All styles for the landing page and the app (design tokens, components, responsive rules) |
| `app.js` | Dashboard logic: planner, idea vault, script workspace, analytics, settings, storage |
| `landing.js` | Landing page behaviour: preview tabs, counters, mobile menu, FAQ, scroll reveal |
| `config.js` | Your Gumroad product URL, your support email, and small helpers that check both |
| `favicon.svg` | App icon |
| `README.md` | This guide |

Generated at build time (in `dist/` only): `_headers` (security headers for static hosts such as Netlify and Cloudflare Pages). The build also adds a `Content-Security-Policy` meta tag to both built HTML pages.

Optional development files (not needed to use the product): `package.json`, `vite.config.js`, `worker/`, `deploy.json`. They only add a local dev server and a static preview build.

---

## 2. Quick start

**Option A — no tools needed**

1. Unzip the folder.
2. Double-click `index.html` to open the landing page in your browser.
3. Click **Try Live Demo** (or open `app.html`) to enter the workspace.

**Option B — with a local server (recommended for the best experience)**

```sh
bun install
bun run dev
```

Then open the URL that Vite prints. If you use another static server, serve the folder with any HTTP server.

> Tip: `localStorage` and the clipboard work best when the files are served from `http://localhost` or a real domain. When you open the files directly with `file://`, modern browsers still save data, but each browser handles local files slightly differently.

---

## 3. Connect your Gumroad product link and support email

Open `config.js` and replace the two placeholders at the top:

```js
const GUMROAD_PRODUCT_URL = "ADD_YOUR_GUMROAD_PRODUCT_URL_HERE";
const SUPPORT_EMAIL = "ADD_YOUR_SUPPORT_EMAIL_HERE";
```

with your real values, for example:

```js
const GUMROAD_PRODUCT_URL = "https://yourname.gumroad.com/l/creatorflow";
const SUPPORT_EMAIL = "support@yourdomain.com";
```

**Gumroad link**

- Every **Get CreatorFlow** button on the landing page (header, mobile menu, hero, benefits section, final call to action, footer) and inside the app (sidebar and Settings) reads `GUMROAD_PRODUCT_URL` and opens that page in a new tab.
- CreatorFlow does **not** create a fake checkout, does **not** process payments and does **not** claim a payment succeeded.
- While the placeholder is still in place, or while the value is not a valid `http(s)://` address, the buttons show a friendly **“CreatorFlow is coming soon”** message instead of opening a broken link. The same status appears in **Settings → CreatorFlow purchase link** as “Store link: coming soon.”
- Do not publish the site with the placeholder if you have a product page ready. Add your link first so buyers can buy.

**Support email**

- The landing page footer shows the address as a `mailto:` link in the **Contact** column.
- While the placeholder is still in place, or while the value is not a valid email address, the Contact column stays hidden. No placeholder address is shown to visitors.
- You can also change this address at any time in `config.js`; no HTML edits are needed.

---

## 4. Using the workspace

The sidebar has six sections: **Overview, Content Planner, Idea Vault, Script Workspace, Analytics, Settings**.

### Overview
- Totals for **Total Videos, Published Videos, Upcoming Videos and Saved Ideas**.
- **Weekly Content Overview** chart: videos per weekday, split into Published and Planned.
- **Content Pipeline**: how many videos sit in each status.
- **Upcoming Videos** queue and **Recent Activity** log.

### Content Planner
- Create, edit and delete videos.
- Search by title, hook, description, script, hashtags or notes.
- Filter by platform (YouTube Shorts, Instagram Reels, TikTok) and by status (Idea, Scripting, Recording, Editing, Scheduled, Published).
- Change a video's status directly on its card.
- Each video stores: title, hook, platform, description, script, ending/CTA, hashtags, publishing date, status and personal notes.
- Use **Script** on a card to open (or start) the linked script in the Script Workspace.

### Idea Vault
- Add, edit, delete and search ideas.
- Organize ideas with category chips (Hooks, Tutorials, Trends, Storytelling, Behind the Scenes, Q&A, Other).
- Click **Convert to video** to create a video in the Content Planner from the idea (status **Idea**, title and notes copied). The idea is then marked **Planned** and shows an **Open video** button that jumps to that video in the planner.

### Script Workspace
- Write a **script title, opening hook, main script, ending/CTA and hashtags**.
- Live **character counter** for the hook, main script and CTA, plus word count and an estimated spoken length.
- **Copy script** copies the formatted script to your clipboard.
- **Save script** stores it in your browser. Attach a script to a planned video and saving also updates that video's hook, script, CTA and hashtags.
- No AI generation is included or pretended. Everything you write is your own content.

### Analytics (manual data)
- Add entries with video title, platform, publishing date, views, likes, comments and shares.
- Automatically calculated from your saved entries: **total views, total likes, average views, total published videos** and the **best-performing video**.
- Charts drawn with vanilla JavaScript and SVG: views by video, platform split (donut) and views by publish date (line chart), plus an entries table with engagement rate. Every statistic and chart updates as soon as you add, edit or delete an entry.
- A notice on the page states clearly that all analytics are manually entered. CreatorFlow does not connect to YouTube, Instagram or TikTok and never fabricates numbers.

### Demo Data (sample analytics)
- The demo workspace contains realistic sample numbers so buyers can see the charts in action.
- In demo mode, every analytics surface is labeled **Demo Data**: a banner on Analytics and Overview, a **Demo Data** chip on each stat card, a **Demo Data** badge on each chart card and on the best-performing video card, and a note in the entries table. The sidebar shows **Demo Workspace · Demo Data**.
- Demo numbers are never mixed with your own analytics. When you save your first own analytics entry while demo data is loaded, CreatorFlow asks for confirmation, removes the demo analytics entries and stores only your entry in a normal workspace.
- **Reset Demo Data** (Settings, the Overview banner and the Analytics banner) restores the original sample workspace. It asks for confirmation first.

### Settings
- **Workspace data** summary (counts and local storage size).
- **Export JSON**: downloads `creatorflow-backup-YYYY-MM-DD.json` with all videos, ideas, scripts, analytics, activity and the workspace mode (demo or user).
- **Import JSON**: validates the file first, asks for confirmation, then replaces the workspace. Invalid files are rejected with a clear message and never break the app.
- **Reset Demo Data** and **Delete all data** (both ask for confirmation).
- Purchase link status.

---

## 5. First run and Demo Data

A new user starts with an empty workspace. A welcome window asks how to begin:

- **Explore with Demo Data** — loads 11 demo videos, 6 ideas, 3 scripts, 6 sample analytics entries and a short activity log. All sample numbers are labeled **Demo Data**.
- **Start fresh** — keeps the workspace empty so the user adds only their own content.

Close the welcome window to decide later: the Overview page keeps showing both options until a choice is made. The workspace stays empty until then.

Demo dates are relative to today, so the overview always looks current. Use **Settings → Delete all data** to see the two start options again. To restore the demo at any time, click **Reset Demo Data** (Settings, Overview banner or Analytics banner).

Demo records live in `buildSampleData()` inside `app.js`. The saved workspace stores `mode: "demo"` or `mode: "user"` so demo numbers are always labeled and never shown as real analytics. Demo analytics and your own analytics are never mixed: the first own entry asks to clear the demo numbers first.

---

## 6. Data, privacy and backups

- Storage key: `creatorflow.data.v1` in `localStorage`.
- Every change saves automatically to the current browser on the current device.
- Nothing is uploaded, synced or tracked. There is no login and no cloud.
- Clearing your browser site data removes the workspace, so export a backup before clearing browser data or switching devices.
- Import a backup to restore or move your workspace.

---

## 7. Security

CreatorFlow is a static site with no backend, no login and no server database. This section explains what it does to reduce risk, and what it does not do.

### What the code does

- **No secrets in the project.** There are no passwords, payment details, API keys or tokens anywhere in the files, and none are written to `localStorage`. `config.js` holds two public values: your Gumroad link and your support email. Do not put private data there.
- **No fake login, payments or cloud.** There is no sign-up, no checkout and no sync code. Purchase buttons only open your Gumroad page. If the link is missing, a "coming soon" message is shown.
- **User content is always shown as text.** Every value that comes from a form, a backup file or `localStorage` is escaped before it reaches the page. Titles, notes, scripts, analytics names, activity text and search results cannot run as HTML or JavaScript. The built-in confirm windows use plain text too.
- **Links are checked.** The Gumroad link must be a full `http://` or `https://` address. The support email must be a plain email address. Links open in a new tab with `noopener,noreferrer`.
- **Input limits.** Titles, hooks, notes, scripts and hashtags have length caps. Views, likes, comments and shares must be whole numbers from 0 to 999,999,999,999. Dates must be real calendar dates. Platform, status, category and id values must match the allowed lists; anything else is reset to a safe default.
- **Import validation.** A backup must be valid JSON with the expected list fields. Each list may hold at most 5,000 items and the file may be at most 8 MB. Records that are not objects are dropped. Unexpected fields are ignored (only known fields are kept). Bad files show a message and never change your data.
- **Safe storage.** `localStorage` is read inside `try/catch`, checked again on load and on every save, and a storage error shows a clear message instead of breaking the app.
- **Security headers.** The worker (`worker/index.js`), the `_headers` file in `dist/` and the CSP meta tag in the built HTML all send the same policy:
  - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; frame-ancestors 'none'`.
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment and USB off), `Cross-Origin-Opener-Policy: same-origin`, `Strict-Transport-Security`.
  - Scripts may only come from your own site. `'unsafe-inline'` is used for styles only, because charts and bars set small inline style values.

### CSP and hosting

- The CSP meta tag is added by the build to `dist/index.html` and `dist/app.html`, so the hosted site is protected. The source `index.html` and `app.html` have no CSP meta tag on purpose, so the files still work when opened directly with `file://` (double-click).
- Hosted through this project's worker: headers are added to every response automatically.
- Hosted on Netlify or Cloudflare Pages: upload `dist/`, which includes `_headers`.
- Other hosts (Apache, nginx, S3 and so on): add the same headers in your server or CDN settings. Copy them from `dist/_headers`.
- Google Fonts is the only external resource. If you remove the Google Fonts link, you can remove `https://fonts.googleapis.com` and `https://fonts.gstatic.com` from the policy.

### Limits: what this does not protect against

- **Local data is not encrypted.** Anyone who can use your browser profile or device can read the workspace data in `localStorage`. It is not a vault for secrets. Do not store passwords, card numbers or API keys in CreatorFlow fields.
- **No accounts, so no access control.** Anyone with the page open on the same browser sees the same workspace.
- **No warranty of perfect security.** No site can promise 100% safety. Keep your browser and host up to date, use HTTPS, and keep backups (Export JSON) in a safe place.
- **Backup files are plain JSON.** Anyone with the file can read it. Share backups only with people you trust.
- **XSS protection depends on the code staying escaped.** If you add new features, use `esc()` for every value placed in HTML, and use `textContent` when you only need text.

---

## 8. Customization

- **Colors, fonts, radii, shadows:** edit the CSS variables at the top of `style.css` (`:root`).
- **Logo:** the mark is an inline `<span class="brand-mark">` in `index.html` and `app.html`.
- **Gumroad link and support email:** `config.js` (`GUMROAD_PRODUCT_URL` and `SUPPORT_EMAIL`).
- **Sample data:** `buildSampleData()` in `app.js`.
- **Statuses and platforms:** the lists are at the top of `app.js` (`PLATFORMS`, `STATUSES`, `IDEA_CATEGORIES`). If you change them, also update the matching `<select>` options in `app.html`.

---

## 9. Build for static hosting (optional)

```sh
bun run build
```

The output goes to `dist/` with both pages, the compiled CSS, the classic scripts (`config.js`, `landing.js`, `app.js`) and `_headers`. Both pages get a `Content-Security-Policy` meta tag in this build only. Upload `dist/` to any static host. The source bundle sold on Gumroad works without this step.

---

## 10. Before you publish (checklist)

1. `config.js`: `GUMROAD_PRODUCT_URL` is your real Gumroad product URL.
2. `config.js`: `SUPPORT_EMAIL` is your real support address, and the footer Contact column shows it.
3. Click a **Get CreatorFlow** button: the Gumroad page opens in a new tab.
4. Click **Try Live Demo**: the workspace opens, and the first-run window offers Demo Data or a fresh start.
5. Optional: `bun run build`, upload `dist/` to your host (it includes the security headers file and the CSP meta tag).
6. Open the hosted site and check the browser console: there should be no Content-Security-Policy errors.

---

## 11. Troubleshooting

- **My analytics numbers are labeled Demo Data** — the workspace is in demo mode. Add your own analytics entry and confirm the prompt to clear the sample numbers, or use **Settings → Delete all data** and start fresh.
- **“Could not save to this browser”** — storage is blocked or full (for example private browsing with strict settings). Try a normal window or a different browser.
- **Copy button does nothing** — some browsers block clipboard access on `file://`. Serve the folder from `http://localhost` or select the text and copy it manually.
- **Fonts look different** — the design loads the free Inter font from Google Fonts when online and falls back to your system font offline.
- **Import fails** — only JSON files exported from CreatorFlow (or objects with `videos`, `ideas`, `scripts`, `analytics` arrays) are accepted.
- **“Get CreatorFlow” shows “coming soon”** — `GUMROAD_PRODUCT_URL` in `config.js` is still the placeholder, or the value is not a full `http://` or `https://` link. Add your real Gumroad URL and save the file.
- **No Contact column in the footer** — `SUPPORT_EMAIL` in `config.js` is still the placeholder, or the value is not a valid email address. Add your support address and save the file.
- **Content-Security-Policy errors in the browser console after hosting** — a header or meta tag differs from the shipped policy. Copy the policy from `dist/_headers` or `worker/index.js`, and keep `'unsafe-inline'` in `style-src` (the charts need it for inline style values).

---

## 12. License

CreatorFlow is an original template. See the product page on Gumroad for the license terms that apply to your purchase.
