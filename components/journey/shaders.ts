/** GLSL for the galaxy journey. The black hole itself reuses the hero shader (components/brand/BlackHole.tsx). */

/** Galaxy stars: one GPU point each. Differential rotation (inner stars orbit faster) runs in the shader. */
export const STAR_VERT = /* glsl */ `
attribute float aScale;
attribute vec3 aColor;
uniform float uTime;
uniform float uSize;
uniform float uPR;
uniform float uConverge;
uniform float uSpin;
varying vec3 vColor;
varying float vA;
void main(){
  vec3 p = position;
  float r = length(p.xz);
  float a = uTime * uSpin / (r + 6.0);
  float c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  p *= 1.0 - 0.22 * uConverge * smoothstep(0.0, 40.0, r);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float z = max(-mv.z, 0.001);
  float sz = uSize * aScale * uPR * (60.0 / z);
  // Sub-pixel stars stay 1px and fade instead of shrinking, so they shimmer less.
  gl_PointSize = clamp(sz, 1.0, 40.0 * uPR);
  vA = clamp(sz, 0.0, 1.0) * smoothstep(0.6, 4.0, z);
  vColor = aColor;
}`;

export const STAR_FRAG = /* glsl */ `
uniform float uExposure;
varying vec3 vColor;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(1.0 - d, 0.0), 2.2);
  gl_FragColor = vec4(vColor * a * vA * uExposure, 1.0);
}`;

/** Nebulae: camera-facing quads (one draw call), soft fbm clouds that fade as the camera flies through them. */
export const NEB_VERT = /* glsl */ `
attribute vec3 aCenter;
attribute vec2 aCorner;
attribute float aSize;
attribute vec3 aColor;
attribute float aSeed;
varying vec2 vUv;
varying vec3 vColor;
varying float vSeed;
varying float vFade;
void main(){
  vec4 mv = modelViewMatrix * vec4(aCenter, 1.0);
  float dist = length(mv.xyz);
  mv.xy += aCorner * aSize;
  gl_Position = projectionMatrix * mv;
  vUv = aCorner;
  vColor = aColor;
  vSeed = aSeed;
  vFade = smoothstep(aSize * 0.35, aSize * 1.3, dist) * (1.0 - smoothstep(260.0, 420.0, dist));
}`;

export const NEB_FRAG = /* glsl */ `
uniform float uTime;
uniform float uExposure;
uniform float uOctaves;
varying vec2 vUv;
varying vec3 vColor;
varying float vSeed;
varying float vFade;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
void main(){
  float d = length(vUv);
  if (d > 1.0 || vFade < 0.003) discard;
  vec2 p = vUv * 1.7 + vSeed * 13.0 + vec2(uTime * 0.012, -uTime * 0.008);
  float n = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { if (float(i) >= uOctaves) break; n += a * noise(p); p = p * 2.07 + 7.3; a *= 0.5; }
  float body = smoothstep(1.0, 0.05, d);
  float cloud = smoothstep(0.32, 0.9, n + 0.38 * (1.0 - d)) * body;
  vec3 col = vColor * cloud * (0.55 + 0.6 * n) * vFade * uExposure;
  gl_FragColor = vec4(col, 1.0);
}`;

/** Hyperspace streaks: lines in camera space that rush past; their length follows speed. */
export const WARP_VERT = /* glsl */ `
attribute vec3 aSeed;
attribute float aEnd;
uniform float uTravel;
uniform float uLen;
varying float vA;
void main(){
  float z = -202.0 + mod(aSeed.z * 200.0 + uTravel, 200.0);
  z -= aEnd * uLen;
  vec4 mv = vec4(aSeed.xy, z, 1.0);
  gl_Position = projectionMatrix * mv;
  vA = smoothstep(-200.0, -120.0, z) * (1.0 - aEnd * 0.9) * (1.0 - smoothstep(-12.0, -1.0, z));
}`;

export const WARP_FRAG = /* glsl */ `
uniform float uAlpha;
varying float vA;
void main(){
  gl_FragColor = vec4(vec3(0.78, 0.72, 1.0) * vA * uAlpha, 1.0);
}`;

/** Beacons: a few bright named stars (process steps, the binary pair, the core). Brightness per beacon. */
export const BEACON_VERT = /* glsl */ `
attribute float aIdx;
attribute vec3 aColor;
attribute float aSize;
uniform float uB[8];
uniform float uPR;
uniform float uTime;
varying vec3 vColor;
varying float vB;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float b = 0.0;
  for (int i = 0; i < 8; i++) { if (float(i) == aIdx) b = uB[i]; }
  float tw = 0.9 + 0.1 * sin(uTime * 2.0 + aIdx * 1.7);
  gl_PointSize = clamp(aSize * uPR * (60.0 / max(-mv.z, 0.5)) * (0.35 + 0.65 * b) * tw, 0.0, 220.0 * uPR);
  vColor = aColor;
  vB = b;
}`;

export const BEACON_FRAG = /* glsl */ `
uniform float uExposure;
varying vec3 vColor;
varying float vB;
void main(){
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q) * 2.0;
  float core = exp(-d * d * 28.0);
  float halo = exp(-d * 4.5) * 0.35;
  float spike = (exp(-abs(q.x) * 90.0) + exp(-abs(q.y) * 90.0)) * exp(-d * 2.5) * 0.35;
  float a = (core + halo + spike) * max(1.0 - d, 0.0);
  gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.6) * a * (0.15 + 0.85 * vB) * uExposure, 1.0);
}`;
