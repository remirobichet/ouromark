# Design system

The tokens and components live in [`src/theme.css`](../src/theme.css), the logo in [`src/logo.svg`](../src/logo.svg). The build inserts both into both pages, the installer and the tool page, so they share one look.

## Subject

- **What**: a bookmark that commits your bookmarks to a GitHub repository. Its name comes from the ouroboros, the snake that bites its own tail.
- **Who**: people comfortable enough with GitHub to create a repository and a token, who care about keeping their data under their own control.
- **Job**: the tool page is a 30-second routine (paste a token, drop a file, back up). The installer has to earn trust, then get one bookmark into the bookmarks bar.

## Principles

1. **History is a thread.** Both pages lay out their steps on a single vertical line with a node per step, like a commit graph. A node fills in when its step is done. The steps really are a sequence, so the line carries information; it replaces numbered cards.
2. **The loop forms.** The logo is the ouroboros not yet biting its tail. As the page opens, it coils once: the body grows from the tail and the head lands just before it. Then, every 5 seconds, its red tongue flicks at the tail, as if about to bite. Nothing else on the page moves.
3. **One bold thing per page.** On the tool page, the logo coiling as the page opens. On the installer, the bookmark shown in a bookmarks bar, where it will live. Everything else stays quiet.
4. **Calm and credible.** It handles a token: no gradients, no shadows, no decoration. Plain sentences that say what happens.
5. **Light.** The tool page lives in a bookmark's address: system fonts only, no images, compact CSS.

## Color

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--paper` | `#f4f6f3` | `#0f1c1a` | Page background |
| `--sheet` | `#fbfcfa` | `#152623` | Fields, summary, bookmarks bar |
| `--ink` | `#16302b` | `#dfe9e5` | Text |
| `--lichen` | `#5f736d` | `#90a59e` | Secondary text |
| `--rule` | `#d3dcd7` | `#2a3d39` | Lines, borders, empty nodes |
| `--verdigris` | `#23705f` | `#56bfa3` | Actions, progress, success |
| `--madder` | `#a8322a` | `#f07a6f` | Errors, the logo's tongue |
| `--ochre` | `#8a5d00` | `#e0b04a` | Warnings |

Verdigris is the green of oxidized bronze, the color of an old snake ornament. Ink is a deep green-black rather than neutral black. Every text color reaches at least 4.5:1 on its background (WCAG AA).

## Logo

<img src="../src/logo.svg" width="64" height="64" alt="">

A snake ring, drawn as one thick stroke. Its tail is cut in a V, like the end of a ribbon bookmark (the swallowtail); its head is a round dot that waits just before the tail. As the page opens, the snake coils once (1.2 s): the body grows clockwise from the tail and the head rides its tip, down to where it waits. Then, every 5 s, a forked red tongue flicks out toward the tail and back (0.5 s). With reduced motion, the logo is drawn at rest, without its tongue.

- The snake is one color, `currentColor`: verdigris in the pages, `#23705f` when the file is used alone. The tongue is madder, and only shows in the pages: in the file alone, and in the favicon, it stays hidden.
- Inline SVG in the pages, so it needs no image request. Both pages also use it as their favicon, as a `data:` URL; their security policy allows `img-src data:` for that, and nothing else.
- Readable from 16 px: the notch fades out at that size, the open ring and its head remain.
- Next to the name, the word "Ouromark" is set in the serif.

## Type

- **Serif** (`--serif`): Iowan Old Style, Palatino, Book Antiqua. Bookish, for the page title and step titles only.
- **Sans** (`--sans`): the system's interface font, for everything else.
- **Mono** (`--mono`): only for things the person may copy or recognize as code, such as `chrome://bookmarks`.

Scale: 1rem body (16px, line height 1.55), 0.875rem notes, 1.25rem step titles, 2rem page title (1.6rem on the tool page). Sentence case everywhere, no capitals for labels.

## Layout

Single left-aligned column, 36rem wide at most. The thread sits in a 2.25rem left gutter.

```
  ◌ Ouromark  (the logo)
    Backs up profile personal to me/bookmarks

  ●─ Paste your token
  │    [••••••••••••••••••]
  │
  ●─ Drop your bookmarks export
  │    [ bookmarks_17_12_2026.html ]
  │
  ○─ Check and back up
       1,234 bookmarks in 56 folders
       Last backup: 1,230 bookmarks
       [Back up]
```

## Components

| Class | What |
|-------|------|
| `.logo` | The logo, inserted by the build. It coils once as the page opens, then flicks its tongue every 5 s. |
| `.thread`, `.step` | The steps on their line. `.step.done` fills the node, `.step.current` outlines it. |
| `.field` | Text and password inputs. |
| `.drop` | File drop zone. `.over` while dragging, `.filled` once a file is chosen. |
| `.button` | The one primary action of a step. `.button.quiet` for secondary actions. |
| `.facts` | Key and value list (`<dl>`). |
| `.aside` | A secondary task folded under the steps (`<details>`), off the thread, such as restoring. Its `.status` aligns with its content. |
| `.versions` | A list of versions, newest first, each row with its own small `.button.quiet`. It scrolls past about eight rows. |
| `.status` | One-line message under the steps. `.ok`, `.ko` (error), `.warn`. |
| `.note` | Secondary explanation. |
| `kbd` | A key of a keyboard shortcut, such as <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd>. |

Radii follow the role: 0.375rem for fields and buttons, 0.5rem for larger surfaces, fully round for the bookmark and the nodes.

## Words

- The action is **Back up** and its result is **Backed up**, everywhere.
- Errors say what happened and what to do, without apologizing.
- Name things as the person sees them: "your bookmarks export", not "the Netscape file".
