# The Night River

**Windows 4K intro · 3876 bytes · 109 seconds**

Two trains cross a bridge above the navigation lights. From the riverbank, a handheld camera follows their reflections until the phone hits the pavement and the title comes up.

![The Night River: two trains pass over the river at night](night-river.png)

[Download the ZIP](the-night-river.zip?raw=1) · [Watch the 1080p render on YouTube](https://youtu.be/mjtmwwECoGM)

## Edit and rebuild

Open [`river.4k.json`](river.4k.json) in [4K Demo Studio](https://github.com/georgri/4k-demo-studio) for visual editing, single-frame seeking and the Crinkler size report. The editable project was reconstructed from this release. The EXE and screenshot match the party release. The text file in the local ZIP points to this repository.

The project contains the editable GLSL scene, camera, train cues and integer synthesizer parameters. [Shader Minifier 1.6.1](https://github.com/laurentlb/Shader_Minifier) compacts the fragment shader. LLVM Clang compiles the Win32 C player, `llvm-dlltool` creates import libraries and [Crinkler 3.0b](https://github.com/runestubbe/Crinkler) links the 3876-byte program. The intro uses OpenGL and WinMM. The editor previews the shader through WebGL 2.

Check out the two repositories next to each other. Run this command from `4k-demo-studio` to compare the rebuilt file byte for byte with this release. The reference build used LLVM 23.1.6 and Wine 11 on macOS, with Mono for Shader Minifier.

```sh
python3 studio.py build ../the-night-river/river.4k.json --against ../the-night-river/night-river.exe
```

## From a photograph to 3876 bytes

| [Train on the bridge](reference-train.jpg) | [Frame from the intro](night-river.png) |
| --- | --- |
| [![Train crossing the river at night, photographed from the embankment](reference-train.jpg)](reference-train.jpg) | [![The bridge and railing rendered by the fragment shader](night-river.png)](night-river.png) |

[Original reference photograph](reference.jpg) · [Full train photograph](reference-train.jpg)

The fragment shader draws the bridge, the reflections and the railing. Both photographs are kept here as references. All the animation and sound run from the EXE alone.

## Experience 2026

**12th of 16 in the Democompo · 109 points**

[Download the Windows party release (ZIP)](https://files.scene.org/view/parties/2026/experience26/demo/the-night-river.zip) · [Pouët entry](https://www.pouet.net/prod.php?which=107620) · [Demozoo entry](https://demozoo.org/productions/401945/) · [Compo results](https://demozoo.org/parties/5729/)

## Archive contents

| File | What it is |
| --- | --- |
| `night-river.exe` | The intro. 3876 bytes. |
| `night-river.png` | Screenshot, 1920×1080, taken at the moment the trains pass above the semaphores. |
| `night-river.txt` | Title, platform, requirements, credits. |

The competition category is **PC 4k intro**.

## Running it

On Windows, double-click `night-river.exe`. It switches the display to 1920×1080 fullscreen, plays for 109 seconds and exits. Esc quits early.

It needs a GPU with OpenGL 4.1 and a working audio device. It asks Windows for the high-performance GPU on dual-GPU laptops. There is no windowed mode and no installer.

## Preview on macOS

The picture and the soundtrack can both be checked without Windows. The preview plays the same shader, and the soundtrack is rendered by the same C code the exe uses.

Run these commands from `the-night-river/`.

```bash
brew install mono llvm
make tools      # Shader Minifier, Crinkler, and a local Wine build
make preview    # writes build/night-river.wav and serves http://localhost:8642/preview/
```

Open that page and click **play from start with sound**. Add `?t=70` to freeze the picture at 70 seconds.

`make -B` rebuilds `night-river.exe` from source. Shader Minifier runs under Mono, Clang targets 32-bit Windows and Crinkler runs under Wine. On Windows itself, build from an **x86** Native Tools prompt with `build.bat`.

## Files in this folder

- `scene.frag` — the whole picture, one fragment shader.
- `src/main.c` — fullscreen OpenGL window, passes the time, plays the soundtrack, exits at the end.
- `src/synth.h` — an integer-only soundtrack with traffic, train rumble, wheel clacks and the landing thud.
- `src/win32_min.h`, `src/libs/*.def` — just enough of the Windows API to compile without the Windows SDK.
- `preview/index.html` — the browser preview.
- `reference.jpg` — the original reference photo.
- `reference-train.jpg` — the train passing the tower, seen from the railing.
- `Makefile`, `build.bat` — macOS cross-build and Windows build.

Crinkler's size report is written to `build/report.html`.

## Credits

georgri. Shader Minifier by Laurent Le Brun and the Shader Minifier contributors. Crinkler by Aske Simon Christensen and Rune Stubbe.
