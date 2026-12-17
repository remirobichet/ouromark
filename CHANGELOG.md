# Changelog

Versions follow [Semantic Versioning](https://semver.org/). Before 1.0.0, any version may change the format or the behavior.

## 0.2.0 (2026-12-17)

- New design shared by both pages: steps on a single thread, light and dark themes. See `docs/design-system.md`.
- A logo: the ouroboros, whose tail is cut like a ribbon bookmark. It bites its tail once the backup is done.
- Both pages use the logo as their favicon.
- Security policy of the backup page: it now allows images written inside the page (`img-src data:`), for the favicon. These make no network request: the page still connects to `api.github.com` only. A test pins the whole policy.
- The button is now **Back up**, and the default bookmark name "💾 Back up <profile>".
- The file drop zone can be reached with the keyboard.

## 0.1.0 (2026-12-17)

First working version.

- Backup page: paste the token, drop a Chrome bookmarks export, check the summary, push. One commit per backup, nothing pushed when nothing changed.
- Cleaned format: Chrome's export without dates or icons, one line per item, original order. Ouromark's own bookmarks are left out.
- Files over 1 MB are supported.
- Installer: generates a bookmark configured for a repository, a profile and an optional branch.
- Security policy: the page can only connect to `api.github.com`, and only its own script can run.
