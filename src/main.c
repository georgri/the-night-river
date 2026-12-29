// Night River: 4k executable graphics.
// The whole picture is one fragment shader (scene.frag) drawn on a fullscreen quad.
// Its only input is uniform int t (milliseconds), assumed to live at location 0.

#define XRES 1920
#define YRES 1080

#if __has_include(<windows.h>)
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <mmsystem.h>
#include <GL/gl.h>
#else
#include "win32_min.h"
#endif

#include "../shader.inl"
#include "synth.h"

#define GL_FRAGMENT_SHADER 0x8B30
typedef GLuint(APIENTRY *PFNGLCREATESHADERPROGRAMVPROC)(GLenum, GLsizei, const char *const *);
typedef void(APIENTRY *PFNGLUSEPROGRAMPROC)(GLuint);
typedef void(APIENTRY *PFNGLUNIFORM1IPROC)(int, int);

static PIXELFORMATDESCRIPTOR pfd = {0, 0, PFD_SUPPORT_OPENGL | PFD_DOUBLEBUFFER};

static DEVMODEA dm = {
	{0}, 0, 0, sizeof(dm), 0, DM_PELSWIDTH | DM_PELSHEIGHT, {0}, 0, 0, 0, 0, 0, {0}, 0, 0, XRES, YRES};

static MSG msg;
static short audio[SAMPLES];
static WAVEFORMATEX wfx = {WAVE_FORMAT_PCM, 1, RATE, RATE * 2, 2, 16, 0};
static WAVEHDR hdr = {(char *)audio, sizeof(audio)};

void entrypoint(void)
{
	HWAVEOUT wo;
	synth(audio);
	ChangeDisplaySettingsA(&dm, CDS_FULLSCREEN);
	HDC dc = GetDC(CreateWindowExA(0, "static", 0, WS_POPUP | WS_VISIBLE | WS_MAXIMIZE, 0, 0, 0, 0, 0, 0, 0, 0));
	SetPixelFormat(dc, ChoosePixelFormat(dc, &pfd), &pfd);
	wglMakeCurrent(dc, wglCreateContext(dc));
	ShowCursor(0);
	((PFNGLUSEPROGRAMPROC)wglGetProcAddress("glUseProgram"))(
		((PFNGLCREATESHADERPROGRAMVPROC)wglGetProcAddress("glCreateShaderProgramv"))(GL_FRAGMENT_SHADER, 1, &scene_frag));
	waveOutOpen(&wo, WAVE_MAPPER, &wfx, 0, 0, CALLBACK_NULL);
	waveOutPrepareHeader(wo, &hdr, sizeof(hdr));
	waveOutWrite(wo, &hdr, sizeof(hdr));
	DWORD start = GetTickCount();
	do {
		PeekMessageA(&msg, 0, 0, 0, PM_REMOVE);
		((PFNGLUNIFORM1IPROC)wglGetProcAddress("glUniform1i"))(0, GetTickCount() - start);
		glRects(-1, -1, 1, 1);
		SwapBuffers(dc);
	} while (!GetAsyncKeyState(VK_ESCAPE) && GetTickCount() - start < SECONDS * 1000);
	ExitProcess(0);
}
