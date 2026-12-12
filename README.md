# Nyllism — creative universe website

A static marketing site for the **Nyllism** suite and its five Windows apps:
**Nyllism Editing** (photo, video, and creator work), **Nyllism Music**
(AI song builder, recording, and mixing), **Nyllism 3D** (real-time scenes and
renders), **Nyllism Draw** (Pro brushes, animation, and DrawReplay), and
**Nyllism Engine** (2D games and one-file HTML export).

- No framework, no build step, no package manager.
- Plain HTML, CSS, and JavaScript.
- Deployed on Vercel; any static host works.

```
index.html          Nyllism hub (suite home, universal tiers) — links to the apps
apps/index.html     Nyllism Editing — the photo and video app page
home.css            Hub-specific styles (hero rail, suite cards, themes, launcher, tiers)
styles.css          Full design system and responsive layout
site.js             Menu, tabs, FAQ, dialog, release status, scroll reveal, scroll spy
site-config.js      Download URLs, release API, auth config, checkout links, Discord invite
login/              Sign-in page (Firebase, Turnstile, WorkOS)
api/auth/           Vercel functions for Turnstile and WorkOS sessions
lib/auth.js         Signed session and cookie helpers
.env.example        Server secrets for login
updates/latest.json App update feed (version, notes, sizes, checksums)
assets/             Logo, banner art, fonts, app screen, photo stills
  og-image.jpg      Social preview for the app page
  og-hub.jpg         Social preview for the hub
```

The root page is the **Nyllism hub**: the creative home of the Nyllism suite and
the canonical home of the **universal tiers**. It presents all five apps and the
one-launcher workflow. Nyllism Editing has its own detail page at
[`apps/`](apps/); Music, 3D, Draw and Engine are presented on the hub. Future
apps can get their own subpages here later, and they inherit the same tier
system.

## App status and version

The hub and app page read the latest published build from the public GitHub
releases API (`releaseApi` in [`site-config.js`](site-config.js)) and fill the
status, version, and release date into the status pills, hero meta line, and
download panel on load. Publishing a new GitHub release updates the site
automatically — no redeploy needed.

If the API is unavailable or rate-limited, the static text in the HTML remains
as the fallback. Keep that fallback roughly in sync with the current release.

[`updates/latest.json`](updates/latest.json) is the app's update feed (notes,
installer sizes, checksums); the website status badges do not read it.

## Login (Firebase + Turnstile + WorkOS)

The `/login/` page supports:

- **Firebase** email/password registration and sign-in, plus Google.
- **Cloudflare Turnstile** as the quick bot check before Firebase auth.
- **WorkOS AuthKit** enterprise SSO, with a signed HttpOnly session cookie.

The page is additive — it does not gate downloads or the web app yet. If login
is not configured, it falls back to a friendly “coming online soon” message. On
localhost or `?setup=1`, it shows the exact missing keys.

Signed-in WorkOS accounts can **Connect Discord** from the account card. The
Discord link is stored in the signed session and unlocks **Tier 1** on the
website. If `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID` and `DISCORD_TIER1_ROLE_ID`
are set, the callback also joins the member to the server and assigns the Tier 1
role, so the desktop app's Discord role check sees the same tier.

### Public config

Fill these in [`site-config.js`](site-config.js):

```js
auth: {
  firebase: {
    apiKey: "…",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "…",
    appId: "…"
  },
  turnstileSiteKey: "…",
  workos: { clientId: "client_…" }
}
```

### Server environment (Vercel)

Add these in **Project → Settings → Environment Variables**:

| Variable | Purpose |
| --- | --- |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret |
| `WORKOS_CLIENT_ID` | WorkOS AuthKit client ID |
| `WORKOS_CLIENT_SECRET` | WorkOS AuthKit client secret |
| `WORKOS_REDIRECT_URI` | Must exactly match the WorkOS redirect URI, e.g. `https://nyllism.vercel.app/api/auth/workos/callback` |
| `AUTH_SESSION_SECRET` | 32+ random bytes used to sign the session cookie |
| `SITE_URL` | Public origin used when `WORKOS_REDIRECT_URI` is omitted |
| `DISCORD_CLIENT_ID` | Discord application client ID (same app as the desktop client) |
| `DISCORD_CLIENT_SECRET` | Discord application client secret |
| `DISCORD_REDIRECT_URI` | Must exactly match the Discord redirect, e.g. `https://nyllism.vercel.app/api/auth/discord/callback` |
| `DISCORD_BOT_TOKEN` | Bot token used to join the server and assign the Tier 1 role |
| `DISCORD_GUILD_ID` | Server the member joins |
| `DISCORD_TIER1_ROLE_ID` | Tier 1 role the app also checks (`NYLLISM_TIER_ROLE_1`) |

See [`.env.example`](.env.example) for the same list. Never commit `.env`.

### Setup checklist

1. Create a Firebase project, add a **Web** app, enable **Email/Password**
   and **Google**, then copy the Firebase config into `site-config.js`.
2. Create a Cloudflare Turnstile site for `nyllism.vercel.app` and
   `127.0.0.1`; add the site key to `site-config.js` and the secret to Vercel.
3. Create a WorkOS AuthKit project, add
   `https://nyllism.vercel.app/api/auth/workos/callback` as a redirect URI,
   then add the client ID to `site-config.js` and the client ID/secret to
   Vercel.
4. Set `AUTH_SESSION_SECRET` to a long random value.
5. Create a Discord application (the same one the desktop app uses), add
   `https://nyllism.vercel.app/api/auth/discord/callback` as a redirect, then set
   the client ID/secret and the bot/guild/role values in Vercel.
6. Redeploy. Visit `/login/` and complete one sign-in per method.

### Local testing

`python -m http.server` serves the login page, but not the `/api/auth/*`
functions. The page will render its setup state, but Turnstile verification and
WorkOS sessions need the Vercel runtime:

```powershell
vercel dev
```

For production hardening, enable **Firebase App Check** (or mint custom tokens
server-side after verifying Turnstile). Turnstile here is a user-facing gate
before the Firebase client call; it is not a cryptographic replacement for
Firebase App Check.

The Vercel functions are plain Node handlers with no npm dependencies:

- `POST /api/auth/turnstile` verifies a Turnstile token.
- `GET /api/auth/workos/start` starts AuthKit with a short-lived state cookie.
- `GET /api/auth/workos/callback` exchanges the code and sets the session.
- `GET /api/auth/session` returns the signed-in WorkOS session (with Discord + tier).
- `GET /api/auth/discord/start` starts Discord OAuth for a signed-in account.
- `GET /api/auth/discord/callback` links Discord, unlocks Tier 1, and assigns the role.
- `POST /api/auth/discord/disconnect` removes the Discord link and tier.
- `POST /api/auth/logout` clears the session.

### Admin site status (Firestore)

The admin panel is only shown when the signed-in Firebase account is:

```
abc.the.1010@gmail.com
```

It can set the site state to **Online**, **Updating**, **Offline**, or **There's a
problem**, with an optional message. The state is stored in Firestore at
`site/status` and is read by the hub and app page on load.

1. In Firebase, open **Firestore Database** and create a database in
   **Production mode** (choose the region closest to you).
2. Open the **Rules** tab and publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /site/status {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.token.email == "abc.the.1010@gmail.com"
        && request.auth.token.email_verified == true;
    }
  }
}
```

3. The repo sets `auth.statusEnabled` to `true`. Keep it true now that
   Firestore is live; set it to false to pause the public status feed.
4. Sign in at `/login/` as `abc.the.1010@gmail.com` using Google, or using
   email/password after verifying the email.
5. The **Nyllism status** panel appears below the account card.
6. Pick a state, add a message if needed, and click **Save status**.
7. Reload the hub or app page — the status badge and note update.

If the public feed is disabled or Firestore can't be read, the site keeps
showing the normal release status (`Live`). The read is public so the status
can be shown to everyone; writes are restricted by the rules above.

## Preview locally

From this folder:

```powershell
python -m http.server 8123 --bind 127.0.0.1
```

Open <http://127.0.0.1:8123/> for the hub,
<http://127.0.0.1:8123/apps/> for the Nyllism Editing page, or
<http://127.0.0.1:8123/login/> for sign-in. A local server is needed so the font
files and images load with the right headers; opening `index.html` directly also
works for layout checks. The `/api/auth/*` functions need `vercel dev`.

## Publish

The live site runs on Vercel at <https://nyllism.vercel.app/>. The same folder
works on Netlify or any static host. Release binaries are **not** included —
see [Download links](#download-links) below.

### Vercel (current)

From this folder, with the Vercel CLI installed and logged in:

```powershell
vercel --prod
```

To deploy from Git instead, import the repository at
<https://vercel.com/new>, leave the build command blank, and set the output
directory to the folder that contains `index.html` (the repository root).

### Netlify (alternative)

The instructions below still work if you prefer Netlify.

### Drag and drop

1. Open <https://app.netlify.com/drop>.
2. Drag the whole `nyllism-site` folder onto the page.
3. Netlify deploys it and gives you a URL such as
   `https://nyllism-site.netlify.app/`.
4. Rename the site or attach a custom domain under
   **Site configuration → Domain management**.

No build command or publish directory is needed. Netlify serves `index.html`
from the folder root; the app page is then reachable at `/apps/`.

### Deploy from Git

1. Push this folder to a GitHub, GitLab, or Bitbucket repository.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Pick the repository, then set:
   - **Build command:** leave blank
   - **Publish directory:** the folder that contains `index.html`
4. Deploy. Every push to the production branch redeploys the site.

### Custom domain

Add the domain under **Domain management**, then update the canonical and
social-preview URLs in `index.html` and `apps/index.html`:

- `<link rel="canonical" ...>` in each page's `<head>`
- `og:image` and `twitter:image` (use an absolute URL such as
  `https://your-domain.com/assets/og-hub.jpg` for the hub and
  `https://your-domain.com/assets/og-image.jpg` for the app)
- `og:url` / `twitter:url` if added

## Download links

Keep the installer and portable builds out of the site folder; large binaries
are a poor fit for a static-site deploy. Host them on **GitHub Releases** or
another direct-download host, then point to them from `site-config.js`.

### GitHub Releases (recommended)

1. Open the repository’s **Releases** page and create a new release, for example
   tag `v1.0.0`.
2. Upload the builds as release assets:
   - `Nyllism.Installer.exe` (Windows installer)
   - `Nyllism.exe` (Windows portable)
   - `Nyllism.Installer-x64.dmg` (macOS)
   - `Nyllism.Installer.AppImage` and `Nyllism.Installer.deb` (Linux and ChromeOS)

3. Copy each asset’s download URL. A stable “latest release” URL looks like
   this (spaces are URL-encoded as `%20`):

   ```
   https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer.exe
   https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.exe
   ```

4. Paste them into `site-config.js`:

   ```js
   window.NYLLISM_SITE = {
     releaseApi: "https://api.github.com/repos/YOUR-NAME/nyllism-releases/releases/latest",
     downloads: {
       windows:  "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer.exe",
       portable: "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.exe",
       mac:      "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer-x64.dmg",
       linux:    "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer.AppImage",
       linuxDeb: "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer.deb",
       chromeos: "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer.deb"
     },
     discord: "https://discord.gg/H9eHmGhxRa",
     github: ""
   };
   ```

5. Commit and push. The download dialog picks up the new URLs on reload.

If a URL is left empty, its button stays visible but shows a friendly
“Direct downloads are coming online” notice instead of pointing at a missing
file.

### Other hosts

Any URL that returns the file directly works: Cloudflare R2, Backblaze B2,
Bunny Storage, S3, or a release page on another service. Avoid sharing a page
that requires a click before the download starts.

## Universal tier checkout (Lemon Squeezy)

Tiers are **universal across every Nyllism app**. The hub has the canonical
section at `/#tiers`; the app page repeats the same six cards at `apps/#tiers`
for convenience. Both use the same `data-checkout` keys (`tier1` … `tier5`),
so one set of Lemon Squeezy products powers every page.

Create a product for each tier in
[Lemon Squeezy](https://www.lemonsqueezy.com/), then paste its checkout URL into
`site-config.js`:

```js
window.NYLLISM_SITE = {
  // …
  checkout: {
    tier1: "https://your-store.lemonsqueezy.com/buy/…",
    tier2: "https://your-store.lemonsqueezy.com/buy/…",
    tier3: "https://your-store.lemonsqueezy.com/buy/…",
    tier4: "https://your-store.lemonsqueezy.com/buy/…",
    tier5: "https://your-store.lemonsqueezy.com/buy/…"
  }
};
```

Tier prices and frame allowances shown on the page:

| Tier | Price | Frames |
| --- | ---: | ---: |
| Free | $0 | 2,000 |
| Tier 1 | $1 | 10,000 |
| Tier 2 | $3 | 25,000 |
| Tier 3 | $5 | 100,000 |
| Tier 4 | $10 | 1,000,000 |
| Tier 5 | $25 | 150,000,000 |

Until a URL is filled in, that tier's button shows a friendly “Checkout is
coming online soon” notice — no dead links and no console errors. Once the
Lemon Squeezy products exist, the buttons become direct checkout links.

The six cards are duplicated in `index.html` and `apps/index.html` so both
pages can sell directly. If prices or frame allowances change, update both
copies; the checkout URLs in `site-config.js` are already shared.

## Before launch checklist

- [ ] Installer and portable URLs added to `site-config.js`.
- [ ] Firebase web config, Turnstile site key, and WorkOS client ID added to
      `site-config.js`.
- [ ] `TURNSTILE_SECRET_KEY`, `WORKOS_CLIENT_SECRET`, and `AUTH_SESSION_SECRET`
      added to Vercel.
- [ ] Email, Google, and WorkOS SSO sign-in tested end to end.
- [ ] Lemon Squeezy checkout URLs added to `site-config.js` (Tiers 1–5).
- [ ] Discord invite is current.
- [ ] Canonical URL, `og:image`, and `twitter:image` use the live domain.
- [ ] `assets/og-hub.jpg` and `assets/og-image.jpg` reflect the final branding
      (both 1200 × 630).
- [ ] Download buttons tested in Chrome and Edge on Windows.
- [ ] Mobile menu, studio tabs, FAQ, and download dialog tested at 390 px.
- [ ] Release notes mention the unsigned build and SmartScreen prompt.

## Design and content notes

- **Nyllism** is the suite, universe, community, and creative identity.
- The hub presents five studio cards — Editing, Music, 3D, Draw and Engine —
  alongside the rest of the ten-app suite in the feature grid. They can run
  inside the Nyllism launcher or as separate app windows.
- The hub also includes the eleven-theme gallery and the photo-backdrop card
  introduced in Nyllism 1.6.0.
- The root page is the hub; the Editing page lives at `apps/`.
- Tier frame allowances: Free 2,000 · Tier 1 10,000 · Tier 2 25,000 ·
  Tier 3 100,000 · Tier 4 1,000,000 · Tier 5 150,000,000.
- Highest matching Discord role wins; without Discord, the Free allowance
  applies.
- Primary CTA: **Download the suite**. Secondary: **Explore the suite**.
- Footer credit: **Created by Nyllo**.

## Credits

- Nyllism logo, wordmark, banner art, animated banner, and app screenshot:
  Nyllism / Nyllo.
- Typefaces: **Space Grotesk** (Florian Karsten), **Inter** (Rasmus Andersson),
  and **Instrument Serif** (Instrument) — all under the SIL Open Font License.
  Subset `.woff2` files are included for the page.
- Photography: Unsplash stills used under the
  [Unsplash License](https://unsplash.com/license). The original photographer
  attribution URLs were not retained; replace or credit them directly if the
  stills are reused outside this site.
- Social preview cards: composed in HTML and rendered locally from the site’s
  own brand assets.

Created by **Nyllo**.
