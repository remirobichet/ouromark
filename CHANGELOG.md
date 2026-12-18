# Changelog

Versions follow [Semantic Versioning](https://semver.org/). Before 1.0.0, any version may change the format or the behavior.

## 1.0.0 (2026-12-18)

- First stable version: the V1 scope of `docs/scoping.md` is complete, and the manual tests pass in Chrome, Edge and Brave. From now on, a change to the backup format, the token permission or the commit messages needs a new major version.
- The logo no longer bites its tail after a backup. Instead, it coils once as the page opens: the body grows from the tail and the head lands just before it. Then, every 5 seconds, its red forked tongue flicks at its tail. With reduced motion, it is drawn at rest, without its tongue.

## 0.4.0 (2026-12-17)

- Restore from the bookmark: **Restore a previous backup**, under the steps, lists the 20 most recent backups of the profile and downloads the chosen one, ready for **Import bookmarks**. Older backups are one link away, in the history on GitHub. The security policy is unchanged: the page still connects to `api.github.com` only. See `docs/restore.md`.

## 0.3.0 (2026-12-17)

- The token field has the focus when the page opens, and <kbd>Enter</kbd> in it reads GitHub at once.
- The tab is titled after the profile (`Ouromark · personal`), so that managers like KeePass Auto-Type find the right token. Extensions such as Bitwarden cannot fill it: see "Paste the token from a password manager" in `docs/install.md`.
- To export, the page gives the shortcut that opens the bookmarks manager (<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd>), with the address and menu of the browser in use: Chrome, Edge or Brave. A link cannot do it: browsers block links to `chrome://` pages.
- Installer: the bookmarks bar no longer shows the sample "Mail" and "Calendar" bookmarks, which looked like real ones. Only the Ouromark bookmark is left to drag.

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
