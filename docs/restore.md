# Restore bookmarks

Ouromark downloads the backup to restore; the browser imports it. No page can write to the browser's bookmarks, so the import stays a step of your own.

## From the Ouromark bookmark

1. Click the bookmark of the profile, for example "💾 Back up personal", and paste your token.
2. Open **Restore a previous backup**, under the steps. It lists the 20 most recent backups of the profile, newest first, with their date and number of bookmarks.
3. Click **Download** next to the version to restore. The file is saved as `bookmarks-<profile>-<date>-<time>.html`, for example `bookmarks-personal-2026-12-16-1750.html`.
4. Open the bookmarks manager (<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd>, or `chrome://bookmarks`), then ⋮ menu → **Import bookmarks**, and choose the downloaded file. In Edge: favorites, ⋯ menu → **Import favorites**.

Under each date, the number of bookmarks is a link to the backup's commit on GitHub, to see what changed. For backups older than the 20 listed, follow the link to the history on GitHub under the list.

## From GitHub

The same works without Ouromark:

1. In your repository, open `<profile>/bookmarks.html` (for example `personal/bookmarks.html`), then click **History**.
2. Pick the version to restore and open the file as it was at that commit.
3. Download it with the **Download raw file** button.
4. Import it in the bookmarks manager, as in step 4 above.

## After the import

The browser adds the imported bookmarks in a new folder (named *Imported* or similar) instead of replacing your current ones. Move them back where you want, and delete what you no longer need.

To see what changed between two backups, open any commit in the history: the file has one line per bookmark, so the diff reads as a list of added and removed bookmarks.
