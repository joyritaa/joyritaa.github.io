# 4liceinwiredland: cybersecurity portfolio

A static portfolio and blog for breach analyses, investigations and security notes, with a browser-based admin panel.

- **Site:** [Astro](https://astro.build), built to plain HTML. No server or database to attack.
- **Admin panel:** [Sveltia CMS](https://github.com/sveltia/sveltia-cms) at `/admin`. Every save becomes a Git commit.
- **Hosting:** GitHub Pages at `https://joyritaa.github.io`, deployed automatically by GitHub Actions.

```
Write in /admin ──► commit to GitHub ──► GitHub Action builds ──► live site (≈1–2 min)
```

---

## 1. Put the project in your repo

Your existing `joyritaa.github.io` repo will be replaced, so keep a backup first.

```bash
git clone https://github.com/joyritaa/joyritaa.github.io.git
cd joyritaa.github.io

# Back up whatever is there now to a separate branch
git checkout -b old-site-backup && git push -u origin old-site-backup
git checkout main            # or: git checkout master

# Remove the old files (keeps the .git folder)
git rm -r -q .
# Copy everything from this project folder (including the hidden .github and .gitignore) into here, then:
git add -A
git commit -m "New Astro portfolio with admin panel"
git push
```

> If your default branch is `master` rather than `main`, change `branch: main` in `public/admin/config.yml`.

## 2. Switch GitHub Pages to Actions

In your repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

Then open the **Actions** tab. Once the "Deploy to GitHub Pages" run turns green, your site is live at <https://joyritaa.github.io>.

## 3. Set up your admin login

GitHub Pages can't run a login server, so the admin panel signs in with a GitHub **fine-grained personal access token** that can only touch this one repo.

1. Go to GitHub **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Repository access:** *Only select repositories* → `joyritaa.github.io`.
3. **Permissions → Repository permissions → Contents:** *Read and write*. Leave everything else at *No access*.
4. **Expiration:** set something like 90 days, and create a new token when it expires.
5. Open <https://joyritaa.github.io/admin/>, click **Sign In with Token**, and paste the token.

**Security notes**
- The token is stored in that browser's local storage, so only sign in on your own devices. Sign out of the admin panel on any shared machine.
- If a device is lost, revoke the token on GitHub straight away. Nobody can publish without it.
- For a "Sign in with GitHub" button instead of a token, deploy the free [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) on Cloudflare Workers, then add `base_url: https://<your-worker>.workers.dev` under `backend:` in `public/admin/config.yml`.

## 4. Using the admin panel

| You want to… | In the admin panel |
| --- | --- |
| Post a CTF / machine write-up, pentest report or tool | **Red Team → New** (template included) |
| Post a home-lab, detection rule or IR / hunting write-up | **Blue Team → New** |
| Post an attack-and-detect case study | **Purple Team → New** |
| Write about a breach in the news, or a short note | **Field Notes → New** |
| Add a certification (or one you're studying for) | **Certifications → New**. Add the Credly/issuer link to show a ✓ Verify button. |
| Upload your profile picture, change homepage text, add TryHackMe / HTB / GitHub | **Site → Profile picture, homepage & links** |
| Edit your bio, skills, experience | **Site → About page** |
| Update your résumé (name, education, projects, PDF) | **Site → Résumé**. Visitors can print it or save it as a PDF from `/resume/`. |
| Turn on visitor stats | Sign up free at goatcounter.com, then put your code in **Site → Profile picture, homepage & links → Visitor stats** |

- Tick **Draft** to save without publishing.
- Red Team write-ups marked **Machine status: Active** stay hidden automatically until you switch them to **Retired**. Never publish flags.
- After you save, the site rebuilds within a minute or two (watch the repo's **Actions** tab).
- Visitors can switch light/dark mode with the button in the header; by default it follows their device.

The posts starting with **"Template:"** are samples. Delete them or mark them as Draft once you've published your own.

**Before publishing**, check that a post contains nothing marked above TLP:CLEAR and no un-redacted personal data, credentials or live malware links. Defang indicators where it makes sense (`hxxp://`, `198.51.100[.]23`).

## 5. Working on the design locally (optional)

Requires Node.js 20 or later.

```bash
npm install
npm run dev        # http://localhost:4321 (drafts are visible here)
npm run build      # production build into ./dist
```

### Where things live

```
public/admin/            admin panel (index.html + config.yml)
public/uploads/          images uploaded through the admin panel
src/content/writeups/    your posts, in red/ blue/ purple/ notes/
src/content/certifications/  one file per certification
src/content/pages/       about.md
src/data/settings.json   site name, homepage text, social links
src/lib/categories.ts    category list (keep in sync with config.yml)
src/styles/global.css    colours, fonts, layout
src/pages/               page templates
```

To add a category, add it to both `src/lib/categories.ts` and the `category` options in `public/admin/config.yml`.

## Custom domain (later)

Buy a domain, add it under **Settings → Pages → Custom domain**, and point its DNS at GitHub Pages. Then update `site` in `astro.config.mjs` and `site_url` in `public/admin/config.yml`.

## Built-in security

- `/.well-known/security.txt` (RFC 9116) and a `/security/` policy page, generated from your contact settings.
- A Content-Security-Policy on every page (see `src/layouts/Base.astro`).
- Anything under a heading called **IOCs** or **Indicators of compromise** is defanged automatically (`evil[.]com`, `hxxps://`) and links there are made unclickable. See `src/lib/rehype-defang.mjs`.
- Search with **Ctrl+K** (or `/`), sitemap at `/sitemap.xml`, share image at `public/og.jpg`.
