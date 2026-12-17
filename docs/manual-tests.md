# Manual tests

What the automated tests cannot check: they need a real browser, a real repository and a real token. Run them before each release, in each supported browser.

Setup: `npm run build`, then open `dist/index.html` in the browser. Use a private test repository and a token limited to it.

| # | Check | Expected |
|---|-------|----------|
| 1 | Fill in the installer, drag the button into the bookmarks bar | A bookmark appears, with the chosen name |
| 2 | Click the bookmark | The page opens, shows the profile and the repository, and says "Security policy active" |
| 3 | Paste the token, drop an export, push | The summary is right, the commit appears on GitHub with a message like `personal · 1,234 bookmarks · 2026-12-16 17:50` |
| 4 | Push the same export again | "Identical to the last backup: nothing to push" |
| 5 | Open `<profile>/bookmarks.html` on GitHub | No dates, no icons, one line per bookmark, no Ouromark bookmark |
| 6 | Import that file in `chrome://bookmarks` | Folders and order are preserved |
| 7 | `node scripts/make-large-export.js`, then back up `dist/large-export.html` twice | First push works; second says "Identical" (the file is over 1 MB, so it is read in raw mode) |
| 8 | Use a wrong token, then a token without write access | Clear error messages, nothing pushed |
| 9 | Install a second profile in the same repository, back it up | It writes to its own folder |

## Results

| Date | Version | Browser | Result |
|------|---------|---------|--------|
| | | | |
