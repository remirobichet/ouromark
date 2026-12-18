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

1. Open the bookmarks manager with <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> (<kbd>⌘</kbd> + <kbd>Option</kbd> + <kbd>B</kbd> on Mac), or at `chrome://bookmarks`, then ⋮ → **Export bookmarks**. In Edge: `edge://favorites`, then ⋯ → **Export favorites**. The Ouromark page shows the shortcut for your browser.
2. Click the Ouromark bookmark.
3. Paste the token.
4. Drop the exported file on the page.
5. Check the summary, then click **Back up**. The page links to the new commit.

If nothing changed since the last backup, the page says it is already backed up, and there is nothing to do.

## Paste the token from a password manager

Password manager extensions (Bitwarden, 1Password…) cannot fill the token: they do not run on a `data:` page, nor on the page opened as a local file. Copy the token from the manager instead: the token field has the focus when the page opens, so paste it, then press <kbd>Enter</kbd> to read GitHub at once.

Managers that type into any window, such as KeePass or KeePassXC Auto-Type, can fill it: the tab is titled after the profile (`Ouromark · personal`). In the token's entry, set the window to match to `Ouromark · personal*` and the sequence to `{PASSWORD}{ENTER}`.

## Update

Ouromark never updates itself: the code that sees your token only changes when you choose to. To update, open the installer again and replace your bookmark with the new one. The version is shown at the bottom of the page, in the installer and in the Ouromark page.
