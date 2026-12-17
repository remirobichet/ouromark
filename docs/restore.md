# Restore bookmarks

Restoring is done from GitHub; Ouromark itself only backs up.

1. In your repository, open `<profile>/bookmarks.html` (for example `personal/bookmarks.html`), then click **History**.
2. Pick the version to restore and open the file as it was at that commit.
3. Download it with the **Download raw file** button.
4. In `chrome://bookmarks`: ⋮ → **Import bookmarks**, then choose the downloaded file.

Chrome adds the imported bookmarks in a new folder (named *Imported* or similar) instead of replacing your current ones. Move them back where you want, and delete what you no longer need.

To see what changed between two backups, open any commit in the history: the file has one line per bookmark, so the diff reads as a list of added and removed bookmarks.
