# House of Growth — Hosting & Google Sheet Sync Guide

Your moodboard is now wired for **bi-directional sync** with a Google Sheet via Google Apps Script.

## Step 1: Set up the Google Sheet backend (2 minutes)
1. Create a new **Google Sheet** (e.g., `House of Growth - Moodboard Data`).
2. Click **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with [apps-script/Code.gs](apps-script/Code.gs).
4. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize the script and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## Step 2: Connect the moodboard to your Sheet
- **Quick test:** Open `hog-moodboard.html`, click **☁️ Sheet**, and paste the Web App URL.
  - On first connect, if the sheet is empty, it automatically pushes your current cards into the `Moodboard` tab.
  - From then on, edits in the browser automatically save back to the Sheet (debounced ~0.8s), and refreshing the page pulls the latest rows from the Sheet.
- **Permanent (for everyone visiting the hosted link):** Paste your Web App URL into `DEFAULT_SHEET_API_URL` in [hog-moodboard.html](hog-moodboard.html) before deploying.

## Step 3: Host the static files (free)
Pick any of these—they all serve `hog-moodboard.html` and `moodboard-images/` cleanly:
- **Cloudflare Pages:** Drag-and-drop the `House Of Growth` folder in Cloudflare Dashboard → Pages → Direct Upload.
- **Netlify Drop:** Drag-and-drop the `House Of Growth` folder at https://app.netlify.com/drop.
- **GitHub Pages:** Push this folder to a GitHub repo, then go to **Settings → Pages → Deploy from branch**.

Your live link will be:
`https://<your-site>/hog-moodboard.html`
