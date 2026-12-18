<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="src/logo.svg" width="96" height="96" alt="Ouromark logo: a snake ring about to bite its tail, cut like a ribbon bookmark">
  </picture>
</p>

<h1 align="center">Ouromark</h1>

<p align="center">
  <em>Ouroboros</em> + <em>bookmark</em>: a bookmark that backs up your bookmarks.
</p>

<p align="center">
  <a href="https://github.com/remirobichet/ouromark/actions/workflows/ci.yml"><img src="https://github.com/remirobichet/ouromark/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/github/v/tag/remirobichet/ouromark?label=version&color=23705f" alt="Version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/remirobichet/ouromark?color=23705f" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/dependencies-0-23705f" alt="Zero dependencies">
</p>

<p align="center">
  <a href="https://remirobichet.github.io/ouromark/"><strong>Install</strong></a> ·
  <a href="docs/install.md">Guide</a> ·
  <a href="docs/restore.md">Restore</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <img src="docs/intro.gif" width="800" alt="A 30-second tour: a Recipes folder deleted on one device disappears from every synced browser; the Ouromark bookmark backs up the bookmarks to a GitHub repository, shows the diff of what changed, and downloads an earlier version whose import brings Recipes back.">
</p>

Never lose your Chrome bookmarks again, and keep their whole history. No extension, no server.

Ouromark is a self-contained HTML page that lives inside a bookmark (a `data:` URL). Click it, drop your bookmarks export, and it commits a cleaned-up copy to your own private GitHub repository. The Git history becomes the history of your bookmarks.

> [!NOTE]
> **Stable since 1.0.0.** The backup format, the token permission and the commit messages only change in a new major version, announced in the [changelog](CHANGELOG.md). The scope of the first version is in [`docs/scoping.md`](docs/scoping.md).

## Why Ouromark?

- **A history, not just a copy.** Chrome sync copies your bookmarks to your other devices, deletions included, and keeps no history. Each Ouromark backup is a commit: you can see what changed, and get back any earlier version.
- **Diffs you can read.** The backup has one line per bookmark, so on GitHub the difference between two backups reads as a list of added and removed bookmarks.
- **No extension.** An extension updates itself whenever its author publishes a new version. The code inside your Ouromark bookmark only changes when you reinstall it.
- **No server, no new account.** Your bookmarks go from your browser to your own private repository, and nowhere else. The only hosted thing is the installer, a static page.

## How it works

1. You export your bookmarks from `chrome://bookmarks`.
2. You click the Ouromark bookmark, paste a GitHub token and drop the export.
3. Ouromark removes dates and icons, shows a preview, and commits the file to `<profile>/bookmarks.html` in your repository.

To restore, the same bookmark lists your recent backups and downloads the one you pick. You then import that file into Chrome.

## Trust

- **Readable source, no dependency.** The page that sees your token is built from three files in [`src/`](src/): `ouromark.html`, with all its code, plus the shared `theme.css` and `logo.svg`. [`scripts/build.js`](scripts/build.js) puts them together.
- **GitHub only.** A Content Security Policy declared in the page only allows network connections to `api.github.com`.
- **Your token is never stored.** It is typed at each use and only lives in the tab's memory.
- **No automatic update.** The code inside your bookmark only changes when you reinstall it. Anyone can decode the bookmark's URL and compare it with the published source.

## Supported browsers

Chromium-based desktop browsers: Chrome, Edge, Brave. Bookmark export does not exist on mobile.

## FAQ

### Is the backup automatic?

No. You export your bookmarks, then click the bookmark: about 30 seconds. An automatic backup would need an extension, which is what Ouromark avoids. The history only has the days you back up.

### Why do I paste the token at each backup?

Because Ouromark never stores it, on purpose. A page in a bookmark could not keep it anyway: it has no storage of its own. Keep the token in your password manager; [`docs/install.md`](docs/install.md#paste-the-token-from-a-password-manager) explains how to paste it quickly, and how KeePass Auto-Type can fill it.

### What exactly is saved?

Chrome's own export format, cleaned up: no dates, no icons, one line per bookmark, in the original order. The Ouromark bookmark itself is left out. If nothing changed since the last backup, no commit is made. The file imports back into Chrome as it is.

### Does restoring replace my bookmarks?

No. Ouromark downloads the backup you pick, and you import it into Chrome, which adds the bookmarks next to the current ones. Tidying up stays manual: see [`docs/restore.md`](docs/restore.md).

### What happens when the token expires?

Create a new one the same way. The bookmark does not change.

### How can I check the code my bookmark runs?

Edit the bookmark and copy its URL. The part after `base64,` is the page, encoded: decode it as UTF-8, for example with `base64 -d` in a terminal. You get the tool page of your version, as `npm run build` writes it to `dist/ouromark.html` from that version's tag, with only your repository, profile and branch filled in.

### Firefox, Safari?

Not in the first version: it is built and tested for Chromium-based desktop browsers only.

## Repository layout

```
src/ouromark.html      The tool: the page stored in the bookmark
src/theme.css          The design system, shared by both pages
src/logo.svg           The logo, inserted inline in both pages
docs/logo-dark.svg     The same logo for dark backgrounds, used by this README
docs/social-preview.png The image GitHub shows when the repository's link is shared
installer/index.html   The installer, published on GitHub Pages
scripts/build.js       Builds dist/ from the files above
scripts/make-large-export.js  Writes a large fake export, for manual tests
test/                  Tests (node:test)
docs/                  Scoping and documentation
poc/                   Proof-of-concept pages, kept for reference
```

## Development

Requires Node.js 24 or later. There are no npm dependencies, so there is nothing to install.

```sh
npm run build   # writes dist/index.html, the installer with the tool embedded
npm test        # runs the tests
```

Open `dist/index.html` in the browser to try the installer. The checks that need a real browser and a real repository are listed in [`docs/manual-tests.md`](docs/manual-tests.md).

## License

[MIT](LICENSE)
