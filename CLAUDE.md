# Ouromark: notes for contributors and coding agents

The scope and design decisions are in [`docs/scoping.md`](docs/scoping.md). Read it before changing behavior.

## Rules

- **Everything in English**: code, comments, docs, interface text.
- **No dependencies**, neither in the tool page nor in the build. Node built-ins only (`node:test`, `node:crypto`, `node:fs`).
- **`src/ouromark.html` stays a single self-contained file** (HTML, CSS and JS inline) with exactly one inline `<script>`: the build hashes it for the CSP.
- **The tool page contacts nothing but `api.github.com`.** Its CSP allows no other network source, ever: `connect-src` is `api.github.com` only, and `img-src data:` (for the favicon) makes no request. Any other change to it is a decision for the maintainer, and `test/build.test.js` pins it.
- **The token is never stored**, logged or written anywhere: it only lives in the tab's memory.
- **Styles come from the design system**: tokens and components in `src/theme.css`, documented in `docs/design-system.md`. Pages only add their own layout on top.
- `poc/` is a frozen archive in French. Do not edit it.

## Commands

```sh
npm test         # node --test
npm run build    # writes dist/ (gitignored)
```
