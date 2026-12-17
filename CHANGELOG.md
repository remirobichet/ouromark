# Changelog

Versions follow [Semantic Versioning](https://semver.org/). Before 1.0.0, any version may change the format or the behavior.

## 0.1.0 (unreleased)

First working version.

- Backup page: paste the token, drop a Chrome bookmarks export, check the summary, push. One commit per backup, nothing pushed when nothing changed.
- Cleaned format: Chrome's export without dates or icons, one line per item, original order. Ouromark's own bookmarks are left out.
- Files over 1 MB are supported.
- Installer: generates a bookmark configured for a repository, a profile and an optional branch.
- Security policy: the page can only connect to `api.github.com`, and only its own script can run.
