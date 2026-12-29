// Integer-only soundtrack: brown-noise traffic, two trains (rumble + wheel clacks) whose
// loudness follows their distance to the camera, a thud when the phone lands, then fade-out.
// Train motion must match A/B in scene.frag. Shared by main.c and tools/wav.c.
#pragma once

#define RATE 22050
#define SECONDS 109
#define SAMPLES (SECONDS * RATE)

static int clamp256(int x)
{
	return x < 0 ? 0 : x > 256 ? 256 : x;
}

// Wheel clacks in a ++-++-||-||- rhythm: 12 slots of 2 m per 24 m, | being a quieter echo of +.
static const int bogies[4] = {0, 2000, 6000, 8000};

static int clacks(int x)
{
	int e = 0, k;
	for (k = 0; k < 4; k++) {
		int d = ((x - bogies[k]) % 24000 + 24000) % 24000, m = d % 12000;
		if (m < 600) e += (600 - m) * (d < 12000 ? 3 : 1);
	}
	return e;
}

// Loudness (0..256) of a 200 m train spanning [lo, lo + 200 m] heard from x = 1.4 m, 118 m away.
static int loudness(int lo)
{
	int d = lo > 1400 ? lo - 1400 : lo + 200000 < 1400 ? 1400 - lo - 200000 : 0;
	int q = 118000 * 256 / (d + 118000);
	return q * q >> 8;
}

static void synth(short *out)
{
	unsigned r = 1;
	int brown = 0, rumble = 0, clack = 0, muffled = 0, i;
	for (i = 0; i < SAMPLES; i++) {
		int ms = i * 40 / 882;
		int a = 22 * ms - 890000;
		int c = 22 * ms - 1660000;
		int b = 216000 - 22 * (ms < 57000 ? ms + 5000 : ms - 55000);
		int w, s, e = ms - 95000;
		r = r * 1103515245 + 12345;
		w = (int)(r >> 16) - 32768;
		brown += (w >> 6) - (brown >> 8);
		rumble += (w - rumble) >> 5;
		clack += (w - clack) >> 2;
		s = brown * (160 + (ms / 28 % 500 < 250 ? ms / 28 % 250 : 250 - ms / 28 % 250) / 3) >> 8;
		s += (rumble * 3 + clack / 1800 * clacks(a)) * loudness(a - 200000) * 5 >> 11;
		s += (rumble * 3 + clack / 1800 * clacks(c)) * loudness(c - 200000) * 5 >> 11;
		s += (rumble * 3 + clack / 1800 * clacks(-b)) * loudness(b) * 5 >> 11;
		if (e >= 4000) {
			int t = e - 4000;
			if (t < 150) s += ((i / 400 & 1) * 2 - 1) * (150 - t) * 200;
			muffled += (s - muffled) >> 4;
			s = muffled * clamp256((8000 - e) * 256 / 3500) >> 8;
		}
		out[i] = s > 32767 ? 32767 : s < -32768 ? -32768 : s;
	}
}
