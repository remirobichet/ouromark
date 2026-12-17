# Proof of concept (2026-12-16)

The two pages used to validate the approach before the project started. They are kept as is, in French, for reference only: they are not part of the tool and are not built.

- [`installer.html`](installer.html): a page with a link to drag into the bookmarks bar. The link is a `data:` URL that holds `test-page.html`, base64-encoded.
- [`test-page.html`](test-page.html): the page opened from that bookmark. It checks four things:
  1. Chrome opens a `data:` page from a bookmark.
  2. The GitHub API answers a request without a token.
  3. The GitHub API answers an authenticated request (read only).
  4. The page can read a bookmarks export picked with the file picker.

All four checks passed. See [`docs/scoping.md`](../docs/scoping.md), section 2, for the constraints observed along the way.
