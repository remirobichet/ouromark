# Scoping: versioned backup of Chrome bookmarks to GitHub

> Ouromark: a blend of *ouroboros* (the snake eating its own tail) and *bookmark*, for a bookmark that backs up your bookmarks.

## 1. Goal and principle

Never lose your Chrome bookmarks again and keep their history, with no extension and no server.

The tool is a self-contained HTML page stored in a bookmark (a `data:` URL). When you click it, it sends a cleaned-up version of your bookmarks export to your private GitHub repository. Each backup creates a commit, so the Git history becomes the history of your bookmarks. The project is open source and there is nothing to host.

## 2. What is already established (prototype of 2026-12-16)

- A `data:` page opens fine from a bookmark.
- It can call the GitHub API, both with and without a token.
- It can read an export file picked with the file picker.

Observed constraints:

- The page has no origin of its own, so no `localStorage`: it remembers nothing from one opening to the next.
- Chrome does not consider it secure: no clipboard API, no direct file access.
- Chrome blocks opening it from a web page. Installation therefore has to go through a drag and drop into the bookmarks bar.

Rejected approaches:

- `javascript:` bookmarklet: it has no access to the bookmarks.
- `chrome://bookmarks`: it has access to the bookmarks, but allows no network call and does not run bookmarklets.
- `about:blank` opened by a script: it inherits the risks of the page that opens it.

The prototype pages are archived in [`poc/`](../poc/).

## 3. V1 scope

### Included

- An installer: a page that generates the bookmark, already configured (repository + profile).
- The backup: you drop the export, the tool cleans it, shows a preview, then creates the commit in the profile's folder.
- Several profiles: one bookmark per profile, each one writing to its own folder in the repository.
- Restoring: the tool lists the profile's recent backups and downloads the chosen one. Importing it stays a step in the browser (see §4).
- Installation documentation: create the repository, create the token, install the bookmark.

### Out of V1

- Browsing the whole history inside the tool: it lists the 20 most recent backups and links to GitHub for older ones.
- Detailed summary of changes, comparison between two versions.
- Restoring a single folder.
- Backup reminder.
- Automatic backup (it would need an extension).
- Browsers other than desktop Chromium-based ones.

## 4. User journeys

### Installation (once per profile)

1. Create a private repository, ticking "Add a README".
2. Create a fine-grained token restricted to that repository, with the **Contents: Read and write** permission and an expiration date. Store it in your password manager.
3. Open the installer and fill in the repository (`owner/name`) and the profile (`personal`, `work`…).
4. Drag the generated bookmark into the bar, for example "💾 Back up personal".

### Backup

1. `chrome://bookmarks` → ⋮ → **Export bookmarks**.
2. Click the "💾 Back up personal" bookmark.
3. Paste the token.
4. Drop the exported file.
5. Check the preview: number of bookmarks and folders, or "identical to the last backup".
6. Click **Back up**: the commit is created and the tool shows a link to it on GitHub.

### Restore

1. Click the "💾 Back up personal" bookmark and paste the token.
2. Open **Restore a previous backup**: the tool lists the 20 most recent backups of the profile.
3. Click **Download** next to the version to restore: the tool reads it from GitHub and saves it as a file.
4. `chrome://bookmarks` → ⋮ → **Import bookmarks**, then choose that file.
5. Chrome puts the import in a separate folder: it has to be moved back into place by hand.

The same works from GitHub alone: open `personal/bookmarks.html` → **History**, pick a version, then **Download raw file**.

## 5. Format in the repository

```
my-bookmarks/            ← the user's private repository
├── README.md
├── personal/bookmarks.html
└── work/bookmarks.html
```

The file keeps Chrome's export format, but cleaned:

- no dates and no icons;
- one line per bookmark, with fixed indentation;
- the original order is preserved;
- UTF-8 encoding.

This single file plays two roles: its differences between versions are readable on GitHub, and it can be imported as is into Chrome.

- No commit if the content has not changed.
- Commit message like `personal · 1,234 bookmarks · 2026-12-16 17:50`.
- The tool's own bookmark (about 50 KB of URL) is removed from the backup.

## 6. Architecture

- A single page (HTML, CSS and JS inline), with no dependency at all. Its source is `src/ouromark.html`; the build inserts the shared `src/theme.css` and `src/logo.svg` into it. It contacts nothing but `api.github.com`.
- The installer embeds this page as a template. It inserts the configuration (repository, profile, branch), encodes it as a `data:` URL and turns it into a link to drag into the bar.
- The configuration is not secret, so it is stored in the bookmark. The token never is: it is typed at each opening and only lives in the tab's memory.
- Safeguard: a security policy (CSP) declared in the page only allows connections to `api.github.com`. It is a verifiable guarantee that the token goes nowhere else.
- GitHub calls:
  - The tool first reads the current file, to compare it and get its version identifier (`sha`).
  - It then writes the new file: one written file gives one commit.
- The version is shown in the page. To update, you reinstall the bookmark.

## 7. Open source and distribution

- Public repository: the readable source page, the installer, a build script, the documentation and a license.
- Nothing to host: the tool lives in each user's bookmark, and its data in their own private repository. The installer is a GitHub Pages page (static, free, nothing to maintain).
- Trust: readable code, no dependency, network limited to GitHub. Anyone can decode the bookmark's URL and check that it matches the published source.
- No automatic update, on purpose: the code that sees the token never changes without an action from the user.

## 8. Known limitations

- Manual backup: the history only exists on the days you remember to export. This is the main limitation.
- The token has to be pasted again at each opening. Password manager extensions cannot fill it (see §10).
- Restoring adds the imported bookmarks instead of replacing the current ones: tidying up stays manual. The page cannot write to the browser's bookmarks: it can only hand over a file to import.
- The tool relies on a Chrome rule that allows opening a `data:` page from a bookmark. If Chrome changes it, the fallback is to open the page as a local file.
- Desktop only: bookmark export does not exist on mobile.

## 9. To validate in iteration 1

- Create a real commit from the `data:` page.
- Check that the security policy declared in the page is actually enforced.
- Generate the bookmark from the installer and drag it into the bar.
- Import the cleaned HTML into Chrome and check that folders are preserved.
- Test a large number of bookmarks: above 1 MB, the GitHub API requires another read mode.
- Test Edge and Brave (same engine as Chrome, so probably fine).

## 10. Decisions

Confirmed on 2026-12-17:

- **A single cleaned HTML file**, instead of "cleaned file + regenerated HTML". At the time, V1 had no restore in the tool, so nothing could regenerate the HTML. This format covers both needs. Since 0.4.0 the tool restores by downloading this same file, which imports as it is.
- **License**: MIT.
- **Installer**: hosted on GitHub Pages.
- **V1 browsers**: Chromium-based desktop browsers (Chrome, Edge, Brave).
- **Language**: everything in English (code, docs, interface). Internationalization comes later.

Confirmed on 2026-12-17, for 0.3.0:

- **No autofill of the token by password manager extensions.** Tested with Bitwarden: it offers nothing on the `data:` page, even with a sign-in form, nor on the page opened as a local file with file access allowed. Only a page hosted on a real domain would work, and that would let the code that sees the token change without the user (§7). The page keeps the paste: the token field has the focus at opening, <kbd>Enter</kbd> reads GitHub, and the tab title names the profile for managers that type into any window (KeePass Auto-Type).

Confirmed on 2026-12-17, for 0.4.0:

- **Restoring moves into the tool**, as far as a download: the page lists the profile's 20 most recent backups and saves the chosen one as a file, ready for **Import bookmarks**. It saves through a `Blob` and an `<a download>` link. A test on 2026-12-17, from a real bookmark in Chrome and in headless Chrome and Edge, showed that a `data:` page under Ouromark's security policy can do this; the policy is unchanged, the version is read from `api.github.com`. The import itself stays manual: no page can write to the browser's bookmarks.
