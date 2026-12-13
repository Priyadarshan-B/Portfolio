// Colorful deep-space GLSL shaders for the lazy-loaded Quantum Constellation Universe.

export const noiseGLSL = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                 mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                 mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 3; i++){ s += a * vnoise(p); p = p * 2.1 + 7.3; a *= .5; } return s; }
`

export const portalVert = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
void main(){
  vObj = normalize(position);
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

// Event-horizon shimmer for the central Space Gate Core
export const portalFrag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uColorA, uColorB;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
${noiseGLSL}
void main(){
  vec3 p = vObj * 2.8;
  float n = fbm3(p + vec3(0., uTime * .22, uTime * .14));
  float n2 = fbm3(p * 2.2 - vec3(uTime * .18, 0., uTime * .12));
  float energy = clamp(n * .7 + n2 * .55, 0., 1.);
  vec3 col = mix(vec3(.03, .04, .09), uColorA, smoothstep(.2, .62, energy));
  col = mix(col, uColorB, smoothstep(.65, .95, energy));
  vec3 V = normalize(cameraPosition - vW);
  float fres = pow(1. - max(dot(normalize(vN), V), 0.), 2.4);
  col += mix(uColorA, vec3(1.), .55) * fres * 1.25;
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`

export const nebulaVert = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`

export const nebulaFrag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uBg, uColA, uColB, uColC;
varying vec3 vDir;
${noiseGLSL}
void main(){
  vec3 d = vDir;
  float a = fbm3(d * 2.2 + vec3(uTime * .005, 0., 0.));
  float b = fbm3(d * 4.4 - 2.9);
  float dust = smoothstep(.42, .86, a) * smoothstep(.32, .82, b);
  vec3 c = uBg;
  c += uColA * smoothstep(.42, .9, a) * .42;
  c += uColB * smoothstep(.48, .95, b) * .35 * smoothstep(.28, .72, a);
  c += uColC * dust * .28;
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`

export const starVert = /* glsl */ `
attribute float aSize; attribute float aPhase; attribute vec3 aColor;
uniform float uTime; uniform float uPx; varying vec3 vC; varying float vA;
void main(){
  vC = aColor;
  float tw = .65 + .35 * sin(uTime * (1.1 + aPhase) + aPhase * 40.);
  vA = tw;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  gl_PointSize = aSize * uPx * tw;
  gl_Position = projectionMatrix * mv;
}`

export const starFrag = /* glsl */ `
precision highp float; varying vec3 vC; varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .0, d); a *= a;
  gl_FragColor = vec4(vC, a * vA);
  #include <colorspace_fragment>
}`

export const meteorVert = /* glsl */ `
attribute float aT; attribute float aLife; uniform float uPx; varying float vA; varying float vH;
void main(){
  float k = 1. - aT;
  vA = k * k * aLife; vH = k;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  gl_PointSize = (1.5 + 7. * k * k) * uPx * (.4 + aLife * .6);
  gl_Position = projectionMatrix * mv;
}`

export const meteorFrag = /* glsl */ `
precision highp float; varying float vA; varying float vH;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .0, d);
  vec3 c = mix(vec3(.35, .65, 1.), vec3(.9, 1., 1.), vH * vH);
  gl_FragColor = vec4(c, a * vA);
  #include <colorspace_fragment>
}`
