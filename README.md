# RSG Employee Portal

Static site (HTML, CSS, JavaScript) hosted on **Azure Static Web Apps**. It opens as the new-tab page on RSG laptops.
Every push to `main` on GitHub deploys automatically in about 1–2 minutes.

```
index.html                  page layout (header, cards, viewers)
blank.html                  empty page used by Microsoft sign-in (do not delete)
staticwebapp.config.json    Azure caching + security headers
assets/
  css/bootstrap.min.css     Bootstrap 5.1 + RSG brand colours
  css/portal.css            template styles + RSG overrides
  css/portal-features.css   greeting card, CEO video, posters, policies, viewers
  js/config.js              ← settings: Microsoft sign-in IDs, weather, CEO video
  js/portal.js              page logic
  js/bootstrap.bundle.min.js, js/msal-browser.min.js   libraries
  data/posters.js           ← list of cybersecurity posters (name = hover tooltip)
  data/policies.js          ← departments → Policies / Tips & Docs → documents
  docs/<department>/        ← PDF and Office files shown in the full-page viewer
  images/cybersecurity/     posters (max 1600 px) + thumbs/ (240 px)
  media/                    ceo-message.mp4 + ceo-poster.jpg
```

## 1. Publish a change
```
git pull                     # always first – keeps Azure's workflow file in .github/
# edit files
git add -A
git commit -m "Describe the change"
git push
```
If you changed `portal.css`, `portal-features.css`, `portal.js` or a file in `assets/data/`, raise the `?v=1.3` number for that file in `index.html`.
Browsers keep CSS/JS for 7 days, and the new number makes them fetch the new copy straight away.

## 2. Turn on Microsoft sign-in (name + photo)
Needs someone with the **Application Administrator** (or Global Administrator) role in Entra ID.

1. https://entra.microsoft.com → **Applications → App registrations → New registration**
   * Name: `RSG Employee Portal`
   * Supported account types: **Accounts in this organizational directory only**
   * Redirect URI: platform **Single-page application (SPA)** → `https://<your-portal-address>/`
2. Open the new app → **Authentication** → under *Single-page application* add a second URI:
   `https://<your-portal-address>/blank.html`
   (Optional, for testing on your PC: `http://localhost:8765/` and `http://localhost:8765/blank.html`.)
3. **API permissions** → Microsoft Graph → Delegated → `User.Read` → **Grant admin consent for RSG**.
4. **Overview** → copy *Application (client) ID* and *Directory (tenant) ID* into `assets/js/config.js` → push.

How it behaves:
* **First time on a laptop:** the portal signs in silently using the Windows/Edge work account. If the browser blocks that, it does one quick automatic redirect to Microsoft and comes straight back. No password is needed on company laptops.
* **Every new tab after that:** the name and photo appear instantly from the browser's cache, with no network call.
* The photo comes from the user's Microsoft 365 profile and is refreshed weekly.

## 3. Add a document or a department (`assets/data/policies.js`)
**Document:** put the file in `assets/docs/<department>/` (lowercase, no spaces, e.g. `leave-policy-2026.pdf`), then add a line in the right group:
```js
{ "title": "Leave Policy 2026", "file": "assets/docs/hr/leave-policy-2026.pdf", "new": true },
```
A SharePoint document can be linked instead: `{ "title": "Expense Claim Form", "url": "https://rsghq.sharepoint.com/..." }`.
PDF works everywhere. Word, Excel and PowerPoint previews use Microsoft's web viewer, so they only work on the Azure site, not from your PC.

**Department:** copy a whole block, paste it after the last one with a comma in between, and rename it:
```js
{
  "name": "Admissions",
  "groups": [
    { "name": "Policies",    "items": [] },
    { "name": "Tips & Docs", "items": [] }
  ]
}
```
Rules: every item and block except the last in a list needs a comma after it, and every text goes in "double quotes".
If you make a typo, the card shows "could not be loaded" with the file name. Fix the comma or quote and refresh.

## 4. Add a cybersecurity poster
```
pip install pillow
python tools/add-poster.py "C:\Users\you\Desktop\New Poster.png"
```
This saves a 1600 px copy plus a 240 px thumbnail and adds the poster first in `assets/data/posters.js`. The name you give is the hover tooltip. Then push.
To rename a poster, change its `title`. To remove one, delete its line in `posters.js`, along with the two files.

Never use full-size posters as thumbnails. That's what made the first load take 30–60 s (44 MB).

## 5. CEO video
Save the video as `assets/media/ceo-message.mp4`: MP4/H.264, 720p, ideally under 15 MB (≈1 min), with a watermark-free first frame.
It plays muted on a loop, as browsers only autoplay muted video, and users can tap **Sound**.
Until the file exists, `ceo-poster.jpg` is shown. To use a video hosted elsewhere, put its full https URL in `config.js → ceoVideo.src`.

## 6. Shared Services links
The eight Shared Services tiles in `index.html` still have `href="#"`. Put each system's address in its `href`.

## 7. New-tab page on every laptop (Intune)
Devices → Configuration → Settings catalog → Microsoft Edge → *Startup, home page and new tab page* →
**Configure the new tab page URL** = the portal address (also *Configure the home page URL*). Check it on a laptop at `edge://policy`.

## Notes
* On the Free plan the site is reachable by anyone who knows the address; sign-in only personalises it.
  To allow **only RSG accounts** to open the portal, move to the Standard plan and add a custom Entra ID provider in this file.
* Weather: Open-Meteo, with no key. Location comes from the laptop if allowed (asked once), otherwise from `config.js → weather.city`.
* Testing on your PC: double-clicking `index.html` shows everything, but Microsoft sign-in only works on the https Azure address (or http://localhost). Signed out, the card says "Welcome".
