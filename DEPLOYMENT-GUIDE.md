# RSG Portal – Deployment & Update Guide

## 0. Read this first: what SharePoint can and cannot do

| Need | Reality |
|---|---|
| Upload `index.html` to a SharePoint document library and open it as a web page | **Does not work.** SharePoint Online sends HTML/JS from libraries as a download or in a sandbox. Custom scripting is also disabled on modern sites. |
| Use SharePoint as the place users open | Works only through a **SharePoint page with an SPFx web part** (Path B). The page loads full SharePoint chrome, so it is slower as a new-tab page. |
| Get the user's name | A static page cannot read the Windows/domain username (browser security). It **can** get the signed-in Microsoft 365 identity via Entra ID (MSAL) – done in this package. |

**Recommended architecture (Path A):**
Static hosting (HTTPS) → Entra ID sign-in for the name → browser policy pushes the URL as "New Tab".
SharePoint stays your intranet; you can still link to this portal from there.

---

## 1. Register the app in Entra ID (once, ~5 min)

1. https://entra.microsoft.com → **Identity → Applications → App registrations → New registration**
2. Name: `RSG Portal`. Supported account types: **Single tenant**.
3. Redirect URI: platform **Single-page application (SPA)**, value = your final portal URL **with trailing slash**, e.g. `https://portal.rsg.org.sa/`
   (add `http://localhost:8765/` as a second SPA URI for local testing).
4. Copy **Application (client) ID** and **Directory (tenant) ID**.
5. **API permissions → Add → Microsoft Graph → Delegated → `User.Read`**.
   Then click **Grant admin consent for <tenant>** so no user ever sees a consent prompt.
6. Paste the two IDs into `assets/js/config.js`.

## 2. Host the files (Path A)

Any HTTPS static host works. Pick one:

**A1 – Azure Static Web Apps (Free tier) – recommended**
1. Put the project folder in a Git repo (GitHub or Azure DevOps).
2. Azure Portal → Create → Static Web App → connect the repo, branch `main`, app location `/`, no build.
3. Add custom domain e.g. `portal.rsg.org.sa` (CNAME to the `*.azurestaticapps.net` name). HTTPS is automatic.
4. `staticwebapp.config.json` (included) sets caching so updates reach users quickly.

**A2 – Internal IIS / your existing web server**
Copy the folder to a site with a valid HTTPS certificate. Set `index.html` and `assets/js/config.js` to `Cache-Control: no-cache`.

> HTTPS with a real hostname is mandatory – Entra sign-in will not work from `file://` or plain `http://` (except localhost).

## 3. Test before rollout

```
cd "RSG Portal"
npx serve -l 8765        # or: python -m http.server 8765
```
Open `http://localhost:8765/`. First visit: you are redirected to Microsoft and straight back (silent if the PC has a work session). Your name, greeting and weather should appear.
If you see **"Sign in"** instead, click it once; after that the name is remembered in the browser.

## 4. Push it as the New Tab page on every laptop

Use the same policy through Intune or Group Policy. Set the portal URL (example `https://portal.rsg.org.sa/`).

**Microsoft Edge**
- Intune: Devices → Configuration → Settings catalog → *Microsoft Edge* → **Configure the new tab page URL** (`NewTabPageLocation`)
- GPO: import Edge ADMX → Computer Configuration → Administrative Templates → Microsoft Edge → Startup, home page and new tab page → *Configure the new tab page URL*
- Registry (testing): `HKLM\SOFTWARE\Policies\Microsoft\Edge` → `NewTabPageLocation` (REG_SZ) = URL

**Google Chrome** (import Chrome ADMX/ADML first)
- Policy: **Configure the New Tab page URL** (`NewTabPageLocation`)
- Registry: `HKLM\SOFTWARE\Policies\Google\Chrome` → `NewTabPageLocation` (REG_SZ) = URL

Optional: also set `HomepageLocation` to the same URL and `RestoreOnStartup` to "Open a list of URLs" so the first window opens the portal too.
Verify on a laptop at `edge://policy` / `chrome://policy`.
Firefox has no policy for a custom new-tab URL (homepage only).

## 5. How to update after go-live

Normal change (links, posters, text, colours):
1. Edit locally, test at `http://localhost:8765/`.
2. Bump `version` in `config.js` **and** the `?v=` numbers in `index.html` (`rsg-overrides.css?v=…`, `config.js?v=…`, `auth.js?v=…`) so browsers fetch the new files.
3. `git commit` + `git push` to `main` → Azure deploys automatically (1–2 min).
4. Users get the change on their next new tab. **No change on laptops, no policy change.**

Changing the URL itself (rare): update the `NewTabPageLocation` policy and the SPA redirect URI in Entra.

Rollback: revert the commit in Git and push.

## 6. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Shows "Welcome" + "Sign in" | No Microsoft session available silently. Click once; or confirm the laptop is Entra-joined / Edge is signed in with the work account. |
| `AADSTS50011` redirect URI mismatch | URI in `config.js`/Entra must match exactly, including `https` and trailing `/`. |
| `AADSTS65001` consent required | Step 1.5 – grant admin consent. |
| `AADSTS9002326` | The redirect URI was added as "Web" – re-add it as **Single-page application**. |
| Name correct but no photo | User has no Outlook/Entra photo or Graph consent missing; the icon is used instead. |
| Old version still showing | Bump `?v=` numbers; check hosting cache headers. |

## 7. Alternative: SharePoint-native (Path B)

Use only if policy requires everything inside SharePoint. Build an SPFx web part (`yo @microsoft/sharepoint`), move the HTML/CSS into the web part, set the page to full-width on a Communication site, and read the name from `this.context.pageContext.user.displayName` (no MSAL needed). Deploy the `.sppkg` to the App Catalog; the page URL (`https://<tenant>.sharepoint.com/sites/<site>/SitePages/Home.aspx`) becomes the `NewTabPageLocation`. Updates = build a new `.sppkg` and upload it to the App Catalog.
