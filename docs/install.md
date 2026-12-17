# Install Ouromark

Do this once per profile (for example one bookmark for `personal`, one for `work`). Profiles can share the same repository: each one writes to its own folder.

## 1. Create the repository

On GitHub, [create a new repository](https://github.com/new):

- **Private**: your bookmarks are personal.
- Tick **Add a README**: Ouromark cannot write to an empty repository.

## 2. Create a token

[Create a fine-grained personal access token](https://github.com/settings/personal-access-tokens/new):

- **Repository access**: *Only select repositories*, then pick the repository from step 1.
- **Permissions** → **Repository permissions** → **Contents**: *Read and write*. Nothing else is needed.
- **Expiration**: pick a date. When it expires, create a new token the same way; the bookmark does not change.

Store the token in your password manager. Ouromark never stores it: you paste it at each backup, and it is forgotten when you close the tab.

## 3. Install the bookmark

1. Open the [installer](https://remirobichet.github.io/ouromark/).
2. Fill in the repository (`owner/name`, or its URL) and the profile.
3. Show the bookmarks bar if it is hidden: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>B</kbd> (<kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>B</kbd> on Mac).
4. Drag the generated button into the bookmarks bar.

Clicking the button on the installer page does nothing: browsers block opening a `data:` page from a web page. Opening it from a bookmark is allowed.

If dragging does not work, use **Copy the bookmark address**, then in `chrome://bookmarks`: ⋮ → **Add new bookmark**, and paste the address as the URL.

## Back up

1. In `chrome://bookmarks`: ⋮ → **Export bookmarks**.
2. Click the Ouromark bookmark.
3. Paste the token.
4. Drop the exported file on the page.
5. Check the summary, then click **Back up**. The page links to the new commit.

If nothing changed since the last backup, the page says it is already backed up, and there is nothing to do.

## Update

Ouromark never updates itself: the code that sees your token only changes when you choose to. To update, open the installer again and replace your bookmark with the new one. The version is shown at the top of the page.
