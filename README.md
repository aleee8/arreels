# ARreels portfolio website

A one-page portfolio for **ARreels** (@ar.reels1), in English and Arabic.

- **Hosted free on GitHub Pages.**
- **Edited online with Pages CMS**, a login-protected editor. Abderahman updates reels, prices and reviews from his browser, and nobody sends files around.

```
He edits in Pages CMS  ──save──▶  GitHub (stores the site)  ──auto──▶  live website (~1 min)
   (login required)                 (every change recorded)
```

---

## One-time setup (you, ~15 minutes)

### 1. Put the site on GitHub
1. Make a free account at **github.com** and **turn on two-factor authentication** (Settings → Password and authentication).
2. Click **+** → **New repository**. Name it `arreels`, make it **Public** (free GitHub Pages needs that), and click **Create repository**.
3. On the new repo page, click **uploading an existing file**.
4. Open the `arreels-portfolio` folder, select **everything inside it** (not the folder itself), and drag it onto the page.
   Make sure `.pages.yml` and `.nojekyll` are included. Then click **Commit changes**.

### 2. Turn on the website
1. In the repo: **Settings** → **Pages**.
2. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, then **Save**.
3. After about a minute the site is live at `https://YOUR-USERNAME.github.io/arreels/`.

### 3. Turn on the editor
1. Go to **app.pagescms.org** and click **Sign in with GitHub**.
2. If it asks to install the Pages CMS app on GitHub, choose **Only select repositories** → `arreels`. Don't give it access to everything.
3. Open the `arreels` project. You'll see the sections: Reels, Showreel & numbers, Services & prices, and so on.

### 4. Invite Abderahman
1. In Pages CMS, open the project → **Collaborators** → **Invite collaborator**, and enter his email.
2. He gets an email with a link and signs in with **that same email**. He doesn't need a GitHub account.

### 5. (Optional) His own domain
Buy e.g. `arreels.com`, then in GitHub **Settings → Pages → Custom domain**, enter it and follow GitHub's DNS instructions. Tick **Enforce HTTPS**.

---

## How he updates the site
1. Go to **app.pagescms.org** and sign in with his email.
2. Pick a section, edit, and press **Save**. Every text has an English and an Arabic box.
3. The live site updates about a minute later. (If it doesn't, refresh. Phones sometimes cache for a few minutes.)

**Adding a reel:** Reels → add an item → upload the video. Export it as **MP4 at 720p, under ~10 MB** first, so the site stays fast on phones. Big raw files make the site slow.

## Why it's safe
- **Only invited people can edit.** Editing needs a login, and he can only sign in with the email you invited.
- **He can only change content**: the sections listed in `.pages.yml`. He can't change the design code or the settings, and can't invite anyone else.
- **Nothing to hack on the public site.** It's plain static pages, with no admin page, no database and no passwords.
- **Every change is recorded** in the GitHub repo's history, so any mistake can be undone (open the file on GitHub → **History**).
- **You stay the owner.** You can remove his access anytime (Pages CMS → Collaborators), or later transfer the repo to his own GitHub account (repo **Settings → Transfer ownership**).
- The repo is public, which is normal for a public website. Never put private info (passwords, ID numbers) in it.

---

## Files

```
index.html          page structure
css/style.css       design (colors at the top: --accent etc.)
js/main.js          loads content/*.json and builds the page (EN/AR)
content/*.json      ALL the text, links, prices: what Pages CMS edits
assets/images/      photos & logos uploaded from the CMS
assets/videos/      videos uploaded from the CMS
.pages.yml          defines the editor's sections and fields
.nojekyll           tells GitHub Pages to serve the files as-is
```

## Preview on your computer
The page loads its content with `fetch`, so double-clicking `index.html` shows an empty page. Preview it through a local server instead:

```powershell
python -m http.server 5173 --directory arreels-portfolio
```

Then open http://localhost:5173.

## Language
- **EN / عربي** switch in the top bar. Arabic flips the layout right-to-left.
- *Contact & info → Language visitors see first* chooses the default (automatic by phone language, or forced).
- `?lang=ar` at the end of the link always opens the Arabic version. That's handy for his Instagram bio.
