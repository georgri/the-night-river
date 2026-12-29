@echo off
rem Build on Windows from an "x86 Native Tools Command Prompt for VS" (Crinkler only links 32-bit code).
rem Expects shader_minifier.exe and Crinkler.exe in tools\ (same layout the Makefile downloads).

tools\shader_minifier.exe --format c-variables -o shader.inl scene.frag || exit /b 1
if not exist build mkdir build
cl /nologo /c /O1 /Oi /GS- /Gs9999999 /fp:fast /Fobuild\main.obj src\main.c || exit /b 1
tools\crinkler\crinkler30b\Win32\Crinkler.exe /ENTRY:entrypoint /SUBSYSTEM:WINDOWS /COMPMODE:SLOW /ORDERTRIES:4000 ^
	/HASHSIZE:200 /UNSAFEIMPORT /REPORT:build\report.html ^
	/EXPORT:NvOptimusEnablement=1 /EXPORT:AmdPowerXpressRequestHighPerformance=1 ^
	/OUT:night-river.exe build\main.obj kernel32.lib user32.lib gdi32.lib opengl32.lib winmm.lib
