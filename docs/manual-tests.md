# Manual tests

What the automated tests cannot check: they need a real browser, a real repository and a real token. Run them before each release, in each supported browser.

Setup: `npm run build`, then open `dist/index.html` in the browser. Use a private test repository and a token limited to it.

| # | Check | Expected |
|---|-------|----------|
| 1 | Fill in the installer, drag the button into the bookmarks bar | A bookmark appears, with the chosen name |
| 2 | Click the bookmark | The page opens with the logo as its tab icon; the logo next to the title coils once (the body grows from the tail, the head lands just before it), then flicks its red tongue at the tail every 5 seconds. The page shows the profile and the repository, and says "Security policy active" at the bottom. Back in the bookmarks bar, note whether the bookmark now shows the logo too (Chrome may keep its default icon for a `data:` address) |
| 3 | Paste the token, drop an export, back up | The summary is right, the logo does not close, the commit appears on GitHub with a message like `personal · 1,234 bookmarks · 2026-12-16 17:50` |
| 4 | Drop the same export again | "Already backed up: this export is identical to the last backup" |
| 5 | Open `<profile>/bookmarks.html` on GitHub | No dates, no icons, one line per bookmark, no Ouromark bookmark |
| 6 | Import that file in `chrome://bookmarks` | Folders and order are preserved |
| 7 | `node scripts/make-large-export.js`, then back up `dist/large-export.html` twice | First backup works; second says "Already backed up" (the file is over 1 MB, so it is read in raw mode) |
| 8 | Use a wrong token, then a token without write access | Clear error messages, nothing backed up |
| 9 | Install a second profile in the same repository, back it up | It writes to its own folder |
| 10 | Open the bookmark, look at the tab, then press <kbd>Enter</kbd> in the token field | The tab reads `Ouromark · <profile>`, the token field has the focus, <kbd>Enter</kbd> reads GitHub without reloading the page and with no security policy error in the console |
| 11 | Press the shortcut shown under "Drop your bookmarks export" | It opens the bookmarks manager (favorites in Edge), and the address and menu shown match this browser |
| 12 | Open **Restore a previous backup** before pasting the token, then paste it | First it asks for the token, then it lists the backups, newest first, with their date and number of bookmarks |
| 13 | Click **Download** on an older backup, then import the file in the bookmarks manager | The browser saves `bookmarks-<profile>-<date>-<time>.html` without asking for a permission, the status gives its number of bookmarks, and the import adds a folder holding that version, with folders and order preserved |
| 14 | In a profile that has never been backed up, open **Restore a previous backup** | "There is no backup of this profile yet." |

## Results

| Date | Version | Browser | Result |
|------|---------|---------|--------|
| 2026-12-18 | 0.4.0 + unreleased (`534f090`) | Chrome | All 14 checks pass |
| 2026-12-18 | 0.4.0 + unreleased (`534f090`) | Edge | All 14 checks pass |
| 2026-12-18 | 0.4.0 + unreleased (`534f090`) | Brave | All 14 checks pass |
