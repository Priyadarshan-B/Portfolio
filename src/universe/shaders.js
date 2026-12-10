// GLSL used by the 3D universe. Kept in one module so it lands in the lazy "universe" chunk only.

export const noiseGLSL = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                 mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                 mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 5; i++){ s += a * vnoise(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 3; i++){ s += a * vnoise(p); p = p * 2.1 + 7.3; a *= .5; } return s; }
`

export const planetVert = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vW; 
void main(){
  vObj = normalize(position);
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

// uType: 0 earth-like, 1 gas giant, 2 lava, 3 ice, 4 desert
export const planetFrag = /* glsl */ `
precision highp float;
uniform float uTime, uType, uSeed;
uniform vec3 uC1, uC2, uC3, uAtmo;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
${noiseGLSL}
void main(){
  vec3 p = vObj; vec3 q = p * 2.2 + uSeed;
  vec3 col; float emissive = 0.0; float spec = 0.0;
  if (uType < .5) {                      // EARTH-LIKE
    float h = fbm(q * 1.15);
    float land = smoothstep(.5, .54, h);
    vec3 ocean = mix(uC1, uC2, smoothstep(.2, .5, h));
    float lat = abs(p.y);
    vec3 ground = mix(uC3, vec3(.92, .95, 1.), smoothstep(.55, .62, h + lat * .35));
    col = mix(ocean, ground, land);
    spec = (1. - land) * .6;
    float cl = smoothstep(.52, .78, fbm(p * 3.2 + vec3(uTime * .02, 0., uSeed)));
    col = mix(col, vec3(1.), cl * .75);
  } else if (uType < 1.5) {              // GAS GIANT
    vec3 w = vec3(p.x * 1.2, p.y * 6., p.z * 1.2);
    float warp = fbm3(vec3(p.x * 3. + uTime * .03, p.y * 9., p.z * 3.) + uSeed);
    float b = sin((p.y + warp * .22) * 16. + uSeed) * .5 + .5;
    b = mix(b, fbm3(w * 4. + uSeed), .35);
    col = mix(uC1, uC2, b); col = mix(col, uC3, smoothstep(.55, .95, fbm3(w * 8. - uTime * .03)));
    float storm = smoothstep(.1, .0, length((p - normalize(vec3(.7, -.25, .65))) * vec3(1., 2.4, 1.)));
    col = mix(col, uC3 * 1.25, storm * .9);
  } else if (uType < 2.5) {              // LAVA
    float n = fbm(q * 1.6);
    float crack = 1. - smoothstep(.0, .09, abs(n - .5));
    float crack2 = 1. - smoothstep(.0, .06, abs(fbm(q * 3.4 + 4.) - .5));
    float glow = clamp(crack + crack2 * .6, 0., 1.);
    col = mix(uC1 * (.35 + n * .5), mix(uC2, uC3, fbm3(q * 4. + uTime * .08)), glow);
    emissive = glow * 1.15;
  } else if (uType < 3.5) {              // ICE
    float n = fbm(q * 1.4);
    float vein = 1. - smoothstep(.0, .07, abs(fbm(q * 2.6 + 3.) - .5));
    col = mix(uC1, uC2, n); col = mix(col, uC3, vein * .9 + smoothstep(.62, .85, n) * .5);
    spec = .55;
  } else {                               // DESERT
    float dunes = sin((p.y + fbm3(q * 1.5) * .35) * 24.) * .5 + .5;
    float n = fbm(q * 1.8);
    col = mix(uC1, uC2, n); col = mix(col, uC3, dunes * .45 * smoothstep(.3, .7, n));
    col *= .85 + .3 * fbm3(q * 7.);
  }
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(-vW);                // the core sits at the origin
  float ndl = max(dot(N, L), 0.);
  float lit = smoothstep(-.05, .6, dot(N, L));
  vec3 H = normalize(L + V);
  float s = pow(max(dot(N, H), 0.), 48.) * spec * ndl;
  float fres = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 c = col * (.05 + lit * 1.25) + s * .8;
  c += col * emissive * (1.3 - lit * .5);
  c += uAtmo * fres * (.25 + lit * .9);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`

export const atmoFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor; uniform float uPower;
varying vec3 vN; varying vec3 vW;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  float f = pow(1. - max(dot(normalize(vN), V), 0.), uPower);
  float lit = smoothstep(-.4, .6, dot(normalize(vN), normalize(-vW)));
  gl_FragColor = vec4(uColor, f * (.25 + lit * .85));
  #include <colorspace_fragment>
}`

export const sunFrag = /* glsl */ `
precision highp float;
uniform float uTime;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
${noiseGLSL}
void main(){
  vec3 p = vObj * 2.4;
  float n = fbm(p + vec3(0., uTime * .12, 0.)) ;
  float n2 = fbm(p * 2. - vec3(uTime * .1, 0., uTime * .06));
  float heat = clamp(n * 1.2 + n2 * .5, 0., 1.4);
  vec3 col = mix(vec3(.75, .1, .02), vec3(1., .55, .08), smoothstep(.2, .7, heat));
  col = mix(col, vec3(1., .93, .65), smoothstep(.75, 1.2, heat));
  float spots = smoothstep(.62, .7, fbm3(p * .9 + 5.)) * .35; col *= 1. - spots;
  vec3 V = normalize(cameraPosition - vW);
  float fres = pow(1. - max(dot(normalize(vN), V), 0.), 2.2);
  col += vec3(1., .5, .15) * fres * .9;
  gl_FragColor = vec4(col * 1.35, 1.);
  #include <colorspace_fragment>
}`

export const coronaFrag = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec3 uColor;
varying vec3 vN; varying vec3 vW;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  float f = pow(1. - max(dot(normalize(vN), V), 0.), 2.6);
  gl_FragColor = vec4(uColor, f * (.8 + .2 * sin(uTime * 2.)));
  #include <colorspace_fragment>
}`

export const nebulaVert = /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
export const nebulaFrag = /* glsl */ `
precision highp float;
uniform float uTime; varying vec3 vDir;
${noiseGLSL}
void main(){
  vec3 d = vDir;
  float a = fbm3(d * 2.2 + vec3(uTime * .004, 0., 0.));
  float b = fbm3(d * 4.5 - 3.1);
  float dust = smoothstep(.42, .85, a) * smoothstep(.3, .8, b);
  vec3 c = vec3(.012, .014, .04);
  c += vec3(.28, .12, .6) * smoothstep(.45, .9, a) * .55;
  c += vec3(.0, .35, .5) * smoothstep(.5, .95, b) * .35 * smoothstep(.3, .7, a);
  c += vec3(.55, .15, .45) * dust * .25;
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`

export const starVert = /* glsl */ `
attribute float aSize; attribute float aPhase; attribute vec3 aColor;
uniform float uTime; uniform float uPx; varying vec3 vC; varying float vA;
void main(){
  vC = aColor;
  float tw = .65 + .35 * sin(uTime * (1. + aPhase) + aPhase * 40.);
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
  vec3 c = mix(vec3(1., .45, .15), vec3(.85, 1., 1.), vH * vH);
  gl_FragColor = vec4(c, a * vA);
  #include <colorspace_fragment>
}`

export const ringFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor; uniform float uInner; uniform float uOuter; varying vec2 vUv; varying vec3 vP;
float h(float x){ return fract(sin(x * 127.1) * 43758.5453); }
void main(){
  float r = (length(vP.xy) - uInner) / (uOuter - uInner);
  float bands = .45 + .55 * h(floor(r * 46.));
  float gap = smoothstep(.0, .04, r) * smoothstep(1., .94, r) * (1. - smoothstep(.62, .64, r) * (1. - smoothstep(.66, .68, r)) * .85);
  gl_FragColor = vec4(uColor * (.55 + bands * .6), bands * gap * .85);
  #include <colorspace_fragment>
}`
export const ringVert = /* glsl */ `varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
