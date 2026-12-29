// Just enough of windows.h and GL/gl.h to build main.c without the Windows SDK
// (used when cross-compiling from macOS/Linux with clang --target=i686-pc-windows-msvc).
#pragma once

#define WINAPI __stdcall
#define APIENTRY __stdcall
#define IMP __declspec(dllimport)

typedef unsigned char BYTE;
typedef unsigned short WORD;
typedef unsigned long DWORD;
typedef void *HWND, *HDC, *HGLRC, *HMENU, *HINSTANCE;
typedef unsigned int GLuint, GLenum;
typedef int GLsizei;

typedef struct {
	WORD nSize, nVersion;
	DWORD dwFlags;
	BYTE iPixelType, cColorBits, cRedBits, cRedShift, cGreenBits, cGreenShift, cBlueBits, cBlueShift, cAlphaBits,
		cAlphaShift, cAccumBits, cAccumRedBits, cAccumGreenBits, cAccumBlueBits, cAccumAlphaBits, cDepthBits,
		cStencilBits, cAuxBuffers, iLayerType, bReserved;
	DWORD dwLayerMask, dwVisibleMask, dwDamageMask;
} PIXELFORMATDESCRIPTOR;

typedef struct {
	BYTE dmDeviceName[32];
	WORD dmSpecVersion, dmDriverVersion, dmSize, dmDriverExtra;
	DWORD dmFields;
	struct { long a, b, c, d; } dmUnion;
	short dmColor, dmDuplex, dmYResolution, dmTTOption, dmCollate;
	BYTE dmFormName[32];
	WORD dmLogPixels;
	DWORD dmBitsPerPel, dmPelsWidth, dmPelsHeight, dmDisplayFlags, dmDisplayFrequency, dmICMMethod, dmICMIntent,
		dmMediaType, dmDitherType, dmReserved1, dmReserved2, dmPanningWidth, dmPanningHeight;
} DEVMODEA;

typedef struct { DWORD d[7]; } MSG;
typedef void *HWAVEOUT;
typedef struct {
	WORD wFormatTag, nChannels;
	DWORD nSamplesPerSec, nAvgBytesPerSec;
	WORD nBlockAlign, wBitsPerSample, cbSize;
} WAVEFORMATEX;
typedef struct wavehdr_tag {
	char *lpData;
	DWORD dwBufferLength, dwBytesRecorded, dwUser, dwFlags, dwLoops;
	struct wavehdr_tag *lpNext;
	DWORD reserved;
} WAVEHDR;

_Static_assert(sizeof(PIXELFORMATDESCRIPTOR) == 40, "PIXELFORMATDESCRIPTOR layout");
_Static_assert(sizeof(DEVMODEA) == 156, "DEVMODEA layout");

#define PFD_DOUBLEBUFFER 0x1
#define PFD_SUPPORT_OPENGL 0x20
#define DM_PELSWIDTH 0x80000
#define DM_PELSHEIGHT 0x100000
#define CDS_FULLSCREEN 0x4
#define WS_POPUP 0x80000000
#define WS_VISIBLE 0x10000000
#define WS_MAXIMIZE 0x01000000
#define PM_REMOVE 0x1
#define VK_ESCAPE 0x1B
#define WAVE_FORMAT_PCM 1
#define WAVE_MAPPER ((unsigned)-1)
#define CALLBACK_NULL 0

IMP long WINAPI ChangeDisplaySettingsA(DEVMODEA *, DWORD);
IMP HWND WINAPI CreateWindowExA(DWORD, const char *, const char *, DWORD, int, int, int, int, HWND, HMENU, HINSTANCE, void *);
IMP HDC WINAPI GetDC(HWND);
IMP int WINAPI ShowCursor(int);
IMP int WINAPI PeekMessageA(MSG *, HWND, unsigned, unsigned, unsigned);
IMP short WINAPI GetAsyncKeyState(int);
IMP int WINAPI ChoosePixelFormat(HDC, const PIXELFORMATDESCRIPTOR *);
IMP int WINAPI SetPixelFormat(HDC, int, const PIXELFORMATDESCRIPTOR *);
IMP int WINAPI SwapBuffers(HDC);
IMP HGLRC WINAPI wglCreateContext(HDC);
IMP int WINAPI wglMakeCurrent(HDC, HGLRC);
IMP void *WINAPI wglGetProcAddress(const char *);
IMP void APIENTRY glRects(short, short, short, short);
IMP void WINAPI ExitProcess(unsigned);
IMP DWORD WINAPI GetTickCount(void);
IMP unsigned WINAPI waveOutOpen(HWAVEOUT *, unsigned, const WAVEFORMATEX *, DWORD, DWORD, DWORD);
IMP unsigned WINAPI waveOutPrepareHeader(HWAVEOUT, WAVEHDR *, unsigned);
IMP unsigned WINAPI waveOutWrite(HWAVEOUT, WAVEHDR *, unsigned);
