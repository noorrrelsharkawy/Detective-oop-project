# The Last Clue - graphical version

The team's project, with an SFML front end on top. The classes in
`Project.h` / `Project.cpp` are the team's own, unchanged except for the
include name and a `#pragma once`. Everything the game does - suspects,
evidence, scoring, saving - still goes through their classes.

```
Project.h / Project.cpp   the model (Person, Suspect, Evidence, Case, GameManager ...)
main.cpp                  the console version (still works, still the fallback)
gui/                      the SFML front end (window, screens, input, drawing)
assets/                   fonts, plus optional pictures you can add
shots/                    screenshots of every screen
```

## Run it on Linux (what was tested here)

```
cmake -B build -DSFML_DIR=/path/to/SFML-2.6.0/lib/cmake/SFML
cmake --build build
./build/TheLastClue
```

The console version builds with two files and nothing else:

```
g++ -std=c++17 main.cpp Project.cpp -o detective-console
```

## Windows: VS Code + MinGW

You already have MinGW and you build from the VS Code terminal, so start
there. Three things have to match: **64-bit**, **exception model (SEH)**,
and **the compiler family** (GCC with GCC).

### 0. Check what your g++ actually is

```
g++ -v
```

In the output look at two lines:

```
Target: x86_64-w64-mingw32          <- x86_64 means 64-bit, i686 means 32-bit
Thread model: posix
```

and

```
gcc version 13.1.0 (Rev6, Built by MSYS2 project)
```

- `x86_64-w64-mingw32` = 64-bit, exception model SEH. Use the **64-bit SFML** build.
- `i686-w64-mingw32` = 32-bit, exception model DW2. Use the **32-bit SFML** build.

**The trap:** a 32-bit SFML against a 64-bit g++ (or the reverse) links
with errors like `file format not recognized`, `cannot find -lsfml-graphics`
or a wall of `undefined reference to sf::...`. That is not a code problem,
it is a bitness mismatch. DW2 and SEH are the two exception models MinGW
uses; a DW2 library against an SEH compiler fails the same way. Fix it by
installing the SFML build that matches `g++ -v`, not by changing flags.

### 1. Get SFML (easiest path: MSYS2)

If your MinGW came from MSYS2, this gives you a build that matches your
compiler exactly - no bitness question at all:

```
pacman -S mingw-w64-x86_64-sfml
```

Then the headers are in `C:/msys64/mingw64/include/SFML` and the libraries
in `C:/msys64/mingw64/lib`, and `C:/msys64/mingw64/bin` (already on your
PATH) holds the DLLs, so you do not have to copy anything.

### 1b. Or download the prebuilt package

From <https://www.sfml-dev.org/download/sfml/2.6.0/> take the **MinGW
(GCC ...) 64-bit** package that matches your bitness. Unzip it so you have:

```
SFML/include/SFML/...
SFML/SFML-2.6.1/lib/libsfml-graphics.a ...
SFML/SFML-2.6.1/bin/sfml-graphics-2.dll ...
```

The `.a` files are for MinGW; the ones ending in `-d.a` are the debug
builds - the plain ones are what you want.

### 2. Build

`Ctrl+Shift+B` in VS Code runs **build GUI (g++)** from `.vscode/tasks.json`.
It compiles the five GUI files plus `Project.cpp` and links against
`SFML/lib`. The exact flags are in that file if you want to type them
yourself:

```
g++ -std=c++17 -Wall -Wextra -O2 -g -o TheLastClue.exe ^
    gui/main_gui.cpp gui/GameUI.cpp gui/Draw.cpp gui/Assets.cpp gui/Widgets.cpp Project.cpp ^
    -I . -I gui -I SFML/SFML-2.6.1/include -L SFML/SFML-2.6.1/lib ^
    -lsfml-graphics -lsfml-window -lsfml-system
```

### 3. Put the DLLs next to the exe

`TheLastClue.exe` will not start without them. Copy these three from
`SFML/bin` (or from `C:/msys64/mingw64/bin`) into the project folder, next
to the exe:

```
sfml-graphics-2.dll
sfml-window-2.dll
sfml-system-2.dll
```

The **copy SFML DLLs** task does it for you. Without them Windows shows
"The code execution cannot proceed because sfml-graphics-2.dll was not
found".

### 4. Run

`Ctrl+Shift+B` then the **run GUI** task, or double-click the exe. Keep the
`assets` folder next to the exe (the fonts live there). `save.txt` is
written in the folder you run from.

### 5. The CMake route

VS Code with the CMake Tools extension does the same thing:

```
cmake -B build -G "MinGW Makefiles" -DSFML_DIR="${workspaceFolder}/SFML/SFML-2.6.1/lib/cmake/SFML"
cmake --build build
```

CMake also copies `assets` next to the exe and copies the three DLLs when
it can find them.

## Controls

| key | what it does |
| --- | --- |
| 1-6 | jump between the six screens |
| arrows | move the selection |
| ENTER | open / confirm |
| ESC | back to the case file |
| S | save to save.txt |
| mouse | everything above, plus clicking cards |

## Command line

```
TheLastClue                play
TheLastClue --logic        run the game-rule self test (no window needed)
TheLastClue --shots shots  write one screenshot per screen
```
