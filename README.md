<img src="src/logo.svg" width="72" height="72" alt="">

# Ouromark

> *Ouroboros* + *bookmark*: a bookmark that backs up your bookmarks.

Never lose your Chrome bookmarks again, and keep their whole history. No extension, no server.

Ouromark is a self-contained HTML page that lives inside a bookmark (a `data:` URL). Click it, drop your bookmarks export, and it commits a cleaned-up copy to your own private GitHub repository. The Git history becomes the history of your bookmarks.

> **Status: early development.** The backup works and the [installer](https://remirobichet.github.io/ouromark/) is online, but until 1.0.0 the format and the behavior may still change. The scope of the first version is described in [`docs/scoping.md`](docs/scoping.md).

- [Install Ouromark and back up](docs/install.md)
- [Restore bookmarks](docs/restore.md)
- [Changelog](CHANGELOG.md) · [Release process](docs/release.md) · [Design system](docs/design-system.md)

## How it works

1. You export your bookmarks from `chrome://bookmarks`.
2. You click the Ouromark bookmark, paste a GitHub token and drop the export.
3. Ouromark removes dates and icons, shows a preview, and commits the file to `<profile>/bookmarks.html` in your repository.

To restore, the same bookmark lists your recent backups and downloads the one you pick. You then import that file into Chrome.

## Trust

- **One readable file, no dependency.** The page that sees your token is a single HTML file in [`src/`](src/).
- **GitHub only.** A Content Security Policy declared in the page only allows network connections to `api.github.com`.
- **Your token is never stored.** It is typed at each use and only lives in the tab's memory.
- **No automatic update.** The code inside your bookmark only changes when you reinstall it. Anyone can decode the bookmark's URL and compare it with the published source.

## Supported browsers

Chromium-based desktop browsers: Chrome, Edge, Brave. Bookmark export does not exist on mobile.

## Repository layout

```
src/ouromark.html      The tool: the page stored in the bookmark
src/theme.css          The design system, shared by both pages
src/logo.svg           The logo, inserted inline in both pages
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
