#version 130
out vec4 o;
uniform int t;

vec3 N, G;
float T, M, Z, A, B, C;

float hs(vec2 p)
{
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5);
}

float ns(vec2 p)
{
	vec2 i = floor(p), f = fract(p);
	f *= f * (3. - 2. * f);
	return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.), f.x), f.y);
}

// u runs along the railing, v is height above the granite curb
float rail(float u, float v)
{
	float q = u - 6.5, pu = mod(q + 1.2, 2.4) - 1.2;
	if (v < 0. || mod(q + .3, 9.6) < .6) return 0.;
	if (abs(pu) < .03 && v < 1. || length(vec2(pu, v - 1.07)) < .055) return 1.;
	if (v < .04 || v > .7 && v < .74 || v > .906 && v < 1.) return 1.;
	if (v < .7) {
		float x = mod(u, .4), y = v - .37;
		return step(min(abs(length(vec2(x, y)) - .3), abs(length(vec2(x - .4, y)) - .3)), .016)
			+ step(length(vec2(x - .2, y * .45)), .03);
	}
	if (v < .906)
		return float((524669055 >> (int(mod(u * 30., 6.)) + 6 * int((v - .74) * 30.))) & 1);
	return 0.;
}

void bx(vec3 ro, vec3 rd, vec3 c, vec3 b, float m)
{
	vec3 i = 1. / rd, k = (c - ro) * i, h = abs(i) * b, a = k - h;
	float n = max(max(a.x, a.y), a.z);
	if (n < min(min(k.x + h.x, k.y + h.y), k.z + h.z) && n > 0. && n < T) {
		T = n;
		M = m;
		N = -sign(rd) * step(a.yzx, a) * step(a.zxy, a);
	}
}

void lt(vec3 ro, vec3 rd, vec3 p, vec3 c, float r, float s)
{
	vec3 q = p - ro;
	float t = dot(q, rd);
	if (t > 0. && t < T) {
		q -= rd * t;
		q.y *= s;
		float d = dot(q, q);
		G += c * (r * r / (d + r * r) + .006 * exp(-sqrt(d) / t * 60.));
	}
}

void hit(vec3 ro, vec3 rd)
{
	T = 1e4;
	M = 0.;
	float t = -ro.y / rd.y;
	vec3 p = ro + rd * t;
	if (t > 0. && p.x > .3) { T = t; M = 2.; N = vec3(0, 1, 0); }
	t = (-1.3 - ro.y) / rd.y;
	p = ro + rd * t;
	if (t > 0. && t < T && p.x < 0.) { T = t; M = 1.; N = vec3(0, 1, 0); }
	t = -ro.x / rd.x;
	p = ro + rd * t;
	if (t > 0. && t < T && rail(p.z, p.y - .15) > 0.) { T = t; M = 3.; N = vec3(sign(ro.x), 0, 0); }
	bx(ro, rd, vec3(0, -.6, 0), vec3(.3, .75, 1e4), 4.);
	bx(ro, rd, vec3(0, 1.15, 0), vec3(.05, .05, 1e4), 3.);
	for (int i = 0; i < 40; i++)
		bx(ro, rd, vec3(0, .6, 6.5 + 9.6 * float(i)), vec3(.28, .62, .28), 4.);
	bx(ro, rd, vec3(-710, 9.8, 120), vec3(790, 1.8, 6), 5.);
	bx(ro, rd, vec3(A - 100., 13, 117.6), vec3(100, 1.4, 1.3), 6.);
	bx(ro, rd, vec3(C - 100., 13, 117.6), vec3(100, 1.4, 1.3), 6.);
	bx(ro, rd, vec3(B + 100., 13, 121), vec3(100, 1.4, 1.3), 6.);
	for (int i = 0; i < 4; i++)
		bx(ro, rd, vec3(16. - 70. * float(i), 3.3, 120), vec3(5, 4.7, 5), 5.);
	for (int i = 0; i < 22; i++) {
		bx(ro, rd, vec3(-480. + 28. * float(i), 15.5, 113.5), vec3(.2, 4, .2), 3.);
		bx(ro, rd, vec3(7.5, 4, 30. * float(i) + 8.), vec3(.1, 4, .1), 3.);
	}
	bx(ro, rd, vec3(-340, 30, 160), vec3(20, 31.3, 16), 7.);
	bx(ro, rd, vec3(-320, 0, 500), vec3(100, 1.5, 1e3), 8.);
}

vec3 lamps(vec3 p, vec3 n)
{
	vec3 c = vec3(.002), l;
	for (int i = -1; i < 14; i++) {
		l = vec3(7.5, 8, 30. * float(i) + 8.) - p;
		c += vec3(1, .55, .25) * 60. * max(dot(n, normalize(l)), 0.) / dot(l, l);
	}
	l = vec3(-130, 6, 113) - p;
	return c + vec3(.2, .7, 1) * 300. * max(dot(n, normalize(l)), 0.) / dot(l, l);
}

vec3 shade(vec3 ro, vec3 rd, float s)
{
	hit(ro, rd);
	vec3 p = ro + rd * T, c = mix(vec3(.012, .01, .01), vec3(.003, .0025, .003), sqrt(max(rd.y * 5., 0.)));
	if (M == 2.)
		c = lamps(p, N) * vec3(.9, .85, .8) * (.3 + .1 * ns(p.xz * 9.)) * (1. - vec3(.5, .6, .7) * smoothstep(.88, .9, ns(p.xz * 7.)));
	if (M == 3.)
		c = lamps(p, N) * vec3(.04, .05, .065) + vec3(.003, .004, .005);
	if (M == 4.)
		c = lamps(p, N) * (.35 + .1 * ns(p.yz * 20.));
	if (M == 5.)
		c = lamps(p, N) * .4 + .03 * max(-N.z, 0.);
	if (M == 6.) {
		float x = p.z < 119.3 ? (p.x > A - 201. ? A : C) - p.x : p.x - B;
		c = vec3(.01, .02, .04) + step(mod(x, 1.8), 1.1) * step(abs(p.y - 12.9), .6) * step(1.5, mod(x, 22.)) * vec3(.5, .8, 1) * (.5 + hs(floor(vec2(x / 1.8)))) * 2.;
	}
	if (M == 7.) {
		float f = N.x != 0. ? p.z : p.x;
		c = vec3(1, .85, .7) * (step(mod(f, 3.), 1.8) * step(mod(p.y, 3.5), 2.2) * hs(floor(vec2(f / 3., p.y / 3.5))) * 1.5 + step(mod(f, 6.), .4) * .8);
	}
	if (M == 8.)
		c = vec3(.01, .008, .008);
	G = vec3(0);
	for (int i = 0; i < 16; i++)
		lt(ro, rd, vec3(7.5, 8, 30. * float(i) + 8.), vec3(1, .55, .25) * 3., .4, s);
	for (int i = 0; i < 22; i++)
		lt(ro, rd, vec3(-480. + 28. * float(i), 19.5, 113.5), vec3(1, .5, .2) * 3., .5, s);
	for (int i = 0; i < 70; i++) {
		float h = hs(vec2(i, 3)), z = -100. + 14. * float(i);
		lt(ro, rd, vec3(-222. - h * 30., 2. + 9. * hs(vec2(i, 7)), z), mix(vec3(1, .6, .3), vec3(.8, .9, 1), h) * h * 2., .4, s);
		lt(ro, rd, vec3(-200. + 260. * h, 1. + 12. * hs(vec2(i, 9)), 500. + 6. * z), vec3(1, .7, .4) * 3., 1., s);
	}
	lt(ro, rd, vec3(-130, 6, 113), vec3(.2, .7, 1) * 4., 2., s);
	for (int i = 0; i < 6; i++) {
		float d = i / 2 == 1 ? -1. : 1., x = (i < 2 ? A : i < 4 ? B : C) + .3 * d, z = 118.7 - 1.7 * d + 1.2 * float(i & 1);
		lt(ro, rd, vec3(x, 12.2, z), vec3(1, .95, .85) * 6., .18, s);
		lt(ro, rd, vec3(x - 200.6 * d, 12.2, z), vec3(1, .05, .02) * 3., .15, s);
		for (int j = 1; j < 12; j++)
			lt(ro, rd, vec3(x + 3. * d * float(j), 12, z), vec3(1, .95, .85) * .12 / float(j), .8, s);
	}
	for (int i = 0; i < 4; i++) {
		vec2 k = vec2(i & 1, i / 2) * 2. - 1.;
		lt(ro, rd, vec3(-340. + 19. * k.x, 63, 160. + 15. * k.y), vec3(1, .05, .02) * 4. * step(.04, fract(Z / 7.)), .5, s);
		lt(ro, rd, vec3(-89. + k.x * (k.y > 0. ? 28. : 2.5), 7.6, 113.7),
			mix(vec3(.1, 1, .3), vec3(1, .05, .02), abs(step(0., k.y) - step(.5, fract(Z / 30.)))) * 3., .4, s);
	}
	c = mix(c, vec3(.012, .01, .01), 1. - exp(-T * .0008));
	return c + G;
}

const int S[40] = int[](422, 1424, 4102, 6182, 4323, 10630, 8576, 8224, 8411, 16390, 16800, 18470, 21526, 27014, 24960, 24608, 26659, 26835, 28678, 30758, 28899, 33190, 34192, 40966, 41382, 43427, 43203, 42208, 46102, 49552, 50214, 55686, 53632, 53280, 53467, 57350, 57766, 59811, 59587, 58592);

float txt(vec2 p)
{
	float d = 9.;
	for (int i = 0; i < 40; i++) {
		float x = 7. * float(S[i] >> 12);
		vec2 a = vec2(float(S[i] >> 9 & 7) + x, S[i] >> 6 & 7), b = vec2(float(S[i] >> 3 & 7) + x, S[i] & 7) - a;
		a = p - a;
		d = min(d, length(a - b * clamp(dot(a, b) / dot(b, b), 0., 1.)));
	}
	return d;
}

void main()
{
	Z = float(t) * .001;
	float E = Z - 95., k = clamp((E - 2.5) / 1.5, 0., 1.);
	k *= k;
	A = 22. * Z - 890.;
	C = 22. * Z - 1660.;
	B = 216. - 22. * (Z < 57. ? Z + 5. : Z - 55.);
	vec3 c = vec3(0), ro = vec3(1.4 + .6 * k, 1.55 - 1.45 * k, .4 * k),
		f = normalize(mix(vec3(-.616, -.08, .788), vec3(.2, -1, .5), .8 * k)
			+ vec3(sin(Z * 1.1) + .5 * sin(Z * 2.3), sin(Z * 1.7) + .6 * sin(Z * .9), 0) * .004
			+ vec3(sin(Z * 19.), sin(Z * 23.), sin(Z * 17.)) * .04 * smoothstep(0., 2.5, E) * (1. - k)),
		r = normalize(cross(vec3(sin(k * 1.3), cos(k * 1.3), 0), f)), v = cross(f, r), L = vec3((A < 1.4 ? A : C) + .5, 12.2, 117.6) - ro;
	vec2 u, q = gl_FragCoord.xy / vec2(1920, 1080);
	for (int k = 0; k < 2; k++) {
		u = (2. * (gl_FragCoord.xy + .25 + float(k) * .5) - vec2(1920, 1080)) / 1080.;
		vec3 rd = normalize(u.x * r + u.y * v + 1.9 * f);
		vec3 a = shade(ro, rd, 1.);
		if (M == 1.) {
			vec3 p = ro + rd * T;
			vec2 w = p.xz * vec2(.6, 3.) + vec2(Z * .1, Z * .5);
			float h = ns(w);
			rd = reflect(rd, normalize(vec3((ns(w + vec2(.05, 0)) - h) * .8, 1, (ns(w + vec2(0, .05)) - h) * .3)));
			a = vec3(.004, .005, .006) + (.02 + .98 * pow(1. - rd.y, 5.)) * shade(p, rd, .04);
			a = mix(a, vec3(.012, .01, .01), 1. - exp(-length(p - ro) * .0008));
		}
		c += a;
	}
	hit(ro, normalize(L));
	float l = length(L), i = T < l - 1. ? 0. : pow(max(-L.x / l, 0.), 3.) * 150. / l;
	vec2 s = vec2(dot(L, r), dot(L, v)) / dot(L, f) * 1.9, d = u - s;
	c += i * (vec3(.5, .6, 1) * (8. * exp(-abs(d.y) * 150.) + 6. * exp(-abs(d.y) * 800.)) * smoothstep(.9, 0., abs(d.x)) + vec3(1, .9, .8) * .003 / (dot(d, d) + .003)
		+ pow(abs(cos(atan(d.y, d.x) * 6.)), 40.) * exp(-length(d) * 15.));
	for (int g = 1; g < 6; g++)
		c += i * .03 * mix(vec3(.2, .5, 1), vec3(1, .5, .2), fract(float(g) * .37)) * smoothstep(.02 * float(g), .016 * float(g), length(u - s * (1. - .45 * float(g))));
	c = (1. - exp(-c * .6)) * pow(16. * q.x * q.y * (1. - q.x) * (1. - q.y), .25);
	c = mix(c, vec3(.025, .015, .008) * (.6 + .4 * ns(u * 5.)), step(4., E));
	c = c * (1. - smoothstep(4.5, 7.5, E)) + smoothstep(8., 10.5, E) * smoothstep(.3, .12, txt(u / .014 + vec2(51, 3)));
	o = vec4(pow(c, vec3(.45)) + (ns(gl_FragCoord.xy * .4 + hs(vec2(Z)) * 999.) - .5) * .05, 1);
}
