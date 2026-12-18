# Release process

The installer is published on GitHub Pages at <https://remirobichet.github.io/ouromark/>. It is deployed by [`.github/workflows/pages.yml`](../.github/workflows/pages.yml), only when a version tag is pushed: what is online is always a released version.

## Once: enable GitHub Pages

1. **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**.
2. **Settings → Environments → github-pages → Deployment branches and tags**: add a rule for the tag pattern `v*`. By default this environment only accepts the default branch, and a deployment from a tag would be refused.

## Each release

1. Run the [manual tests](manual-tests.md) on a build of the version, and record the result.
2. In `package.json`, set `version` to the new version (see below).
3. In `CHANGELOG.md`, rename the `## Unreleased` heading to the version and the date, for example `## 1.0.0 (2026-12-18)`.
4. Commit, then tag and push:

   ```sh
   git commit -am "Release 0.1.0"
   git tag v0.1.0
   git push origin main v0.1.0
   ```

5. Check the **Pages** run in the **Actions** tab, then open the installer and check the version shown at the bottom.
6. Optional: create a GitHub release from the tag, with the changelog entry, and attach `dist/index.html` for those who prefer a downloaded installer.

The workflow refuses to deploy if the tag does not match the version in `package.json`, or if the tests fail.

To redeploy a version without changing anything: **Actions → Pages → Run workflow**, choosing the tag.

## Which version number

[Semantic Versioning](https://semver.org/), with a version shown in the tool page and the bookmark's code frozen at install:

- **Patch** (0.1.1): a fix that changes neither the format of the backed-up file nor the installation.
- **Minor** (0.2.0): a new feature, or before 1.0.0 any change of format or behavior.
- **Major** (1.0.0, then 2.0.0): 1.0.0 once V1 is complete and validated in every supported browser; after that, any change that forces users to do something (new token permission, different file format).
