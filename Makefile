# Cross-build the Windows 4k from macOS: Shader Minifier (mono) -> clang (i686 COFF) -> Crinkler (wine).
# On Windows, use build.bat instead.

LLVM     ?= /opt/homebrew/opt/llvm/bin
WINE     ?= tools/wine/Wine\ Devel.app/Contents/Resources/wine/bin/wine
CRINKLER ?= tools/crinkler/crinkler30b/Win32/Crinkler.exe
MINIFIER ?= tools/shader_minifier.exe
export WINEPREFIX := $(CURDIR)/tools/wineprefix
export WINEDEBUG := -all
export WINEDLLOVERRIDES := mscoree,mshtml=

OUT  := night-river.exe
LIBS := build/kernel32.lib build/user32.lib build/gdi32.lib build/opengl32.lib build/winmm.lib

CRFLAGS := /ENTRY:entrypoint /SUBSYSTEM:WINDOWS /COMPMODE:SLOW /ORDERTRIES:4000 /HASHSIZE:200 /UNSAFEIMPORT \
           /REPORT:build/report.html /EXPORT:NvOptimusEnablement=1 /EXPORT:AmdPowerXpressRequestHighPerformance=1

all: $(OUT)

shader.inl: scene.frag
	mono $(MINIFIER) --format c-variables -o $@ $<

build/main.obj: src/main.c src/win32_min.h src/synth.h shader.inl | build
	$(LLVM)/clang --target=i686-pc-windows-msvc -Os -c -ffreestanding -fno-stack-protector -fno-builtin \
		-fno-asynchronous-unwind-tables -fno-unwind-tables -fms-extensions -o $@ $<

build/%.lib: src/libs/%.def | build
	$(LLVM)/llvm-dlltool -m i386 -k -d $< -l $@

$(OUT): build/main.obj $(LIBS)
	$(WINE) $(CRINKLER) $(CRFLAGS) /OUT:$@ build/main.obj $(LIBS)

build:
	mkdir -p build

# One-time setup: brew install mono llvm && make tools
tools:
	curl -sSLo $(MINIFIER) https://github.com/laurentlb/shader-minifier/releases/download/1.6.1/shader_minifier.exe
	curl -sSLo tools/crinkler.zip https://github.com/runestubbe/Crinkler/releases/download/v3.0b/crinkler30b.zip
	unzip -oq tools/crinkler.zip -d tools/crinkler && rm tools/crinkler.zip
	mkdir -p tools/wine && curl -sSL https://github.com/Gcenx/macOS_Wine_builds/releases/download/11.21/wine-devel-11.21-osx64.tar.xz \
		| tar -xJ -C tools/wine

build/night-river.wav: tools/wav.c src/synth.h | build
	clang -O2 -o build/wav tools/wav.c && build/wav $@

preview: build/night-river.wav
	@echo "open http://localhost:8642/preview/" && python3 -m http.server 8642 --bind 127.0.0.1

clean:
	rm -rf build shader.inl $(OUT)

.PHONY: all clean tools preview
