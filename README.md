# The Last Clue - web version

**The Mystery of the Missing Diamond**: a detective game that runs in any browser
(phone, tablet or computer). No install, no download, nothing to compile.

This is the browser version of the C++ / SFML 2.6.1 game. The game rules, story,
characters, clues, scoring (+100 right, -20 wrong, never below 0) and the look of
every screen are the same as the original.

## Play it locally (optional)

Double-click `index.html`. It opens in your browser and works offline.

## Publish it (one link for everyone)

See **PUBLISH-ON-GITHUB.md** (very short, step by step).

## What is in this folder

| File / folder | What it is |
|---|---|
| `index.html` | The page that starts the game |
| `js/model.js` | The game logic: Person, Detective, Suspect, Witness, Evidence, Fingerprint, CCTVFootage, DocumentEvidence, Case, Interrogation, ScoreManager, SaveManager, GameManager (same classes as the C++ `Project.h/.cpp`) |
| `js/draw.js` | Drawing helpers, colours, fonts, artwork (the C++ `Draw.cpp` + `Theme.hpp`) |
| `js/ui.js`, `js/screens.js` | The screens and controls (the C++ `GameUI.cpp` + `Widgets.cpp`) |
| `js/main.js` | Connects the game to the web page (touch, mouse, keyboard) |
| `assets/fonts/` | The same DejaVu fonts as the desktop game |
| `.github/workflows/deploy.yml` | Automatic publishing to GitHub Pages |

## Controls

Mouse or touch: tap the buttons, tabs and cards. Tap anywhere in the interview or the
lab report to show the next line.
Keyboard: `1`-`6` tabs, arrows to move, `Enter` open, `Space` next line, `Esc` back, `S` save.

## Saving

Progress is saved in the browser of the device you play on (the same two values the
desktop game wrote to `save.txt`: score and stage). Use **SAVE** (or `S`) and then
**CONTINUE** on the title screen.

## Fonts

DejaVu fonts, free license, see `assets/fonts/FONT-LICENSE.txt`.
