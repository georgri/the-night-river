// Renders the intro soundtrack to a .wav on the build machine, for the browser preview.
#include <stdio.h>
#include "../src/synth.h"

static short pcm[SAMPLES];

static void u32(FILE *f, unsigned v) { fwrite(&v, 4, 1, f); }
static void u16(FILE *f, unsigned v) { fwrite(&v, 2, 1, f); }

int main(int argc, char **argv)
{
	FILE *f = fopen(argc > 1 ? argv[1] : "night-river.wav", "wb");
	if (!f) return 1;
	synth(pcm);
	fwrite("RIFF", 4, 1, f); u32(f, 36 + sizeof(pcm));
	fwrite("WAVEfmt ", 8, 1, f); u32(f, 16); u16(f, 1); u16(f, 1); u32(f, RATE); u32(f, RATE * 2); u16(f, 2); u16(f, 16);
	fwrite("data", 4, 1, f); u32(f, sizeof(pcm));
	fwrite(pcm, sizeof(pcm), 1, f);
	return fclose(f);
}
