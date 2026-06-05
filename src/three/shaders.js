// ============================================================
//  GLSL shaders — premium morphing sphere + subtle particle halo
//  Pure-black, monochrome + red. Restrained & cinematic.
// ============================================================

// ---- 3D simplex noise (Ashima / Stefan Gustavson) ----
const SNOISE3 = /* glsl */ `
  vec4 mod289(vec4 x){ return x - floor(x*(1.0/289.0))*289.0; }
  vec3 mod289(vec3 x){ return x - floor(x*(1.0/289.0))*289.0; }
  vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute( permute( permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
`;

// ---- Morphing sphere ----
export const sphereVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisp;
  ${SNOISE3}

  void main(){
    vec3 pos = position;
    float t = uTime * 0.18;
    // layered flowing noise — smoother, more liquid morph (less spiky)
    float n  = snoise(pos * 0.95 + vec3(0.0, t, 0.0));
    n += 0.45 * snoise(pos * 2.0 + vec3(t * 0.6, 0.0, t * 0.35));
    n += 0.12 * snoise(pos * 3.8 - vec3(t * 0.5));
    float disp = n * (uAmp + uScroll * 0.22);
    vec3 displaced = pos + normal * disp;
    vDisp = disp;

    // recompute an approximate normal via neighbor offset
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const sphereFragment = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisp;
  uniform float uTime;

  void main(){
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    // Premium dark liquid-chrome: graphite body, crisp silver rim,
    // and only a whisper of deep restrained crimson in the crests.
    vec3 deep  = vec3(0.012, 0.012, 0.016);   // near-black graphite core
    vec3 steel = vec3(0.205, 0.215, 0.255);   // cool brushed-metal mid
    vec3 rim   = vec3(0.82, 0.84, 0.92);      // cool silver fresnel rim
    vec3 ember = vec3(0.42, 0.015, 0.085);    // deep, desaturated crimson

    float crest = smoothstep(-0.10, 0.42, vDisp);
    // metal body: deep core climbing to brushed steel on the crests
    vec3 col = mix(deep, steel, crest * 0.55);
    // restrained ember undertone, only where the form swells
    col = mix(col, ember, crest * 0.20);
    // the chrome highlight — a clean cool rim, this sells the premium look
    col = mix(col, rim, fres * 0.92);
    // a faint warm kiss on the very edge, extremely subtle
    col += ember * fres * 0.10;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ---- Subtle particle halo ----
export const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2  uMouse;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aSpeed;
  varying float vAlpha;
  varying float vAccent;

  void main(){
    vec3 pos = position;
    float t = uTime * aSpeed;
    pos.y += sin(t + pos.x) * 0.25;
    pos.x += cos(t * 0.6 + pos.z) * 0.25;
    pos.xy += uMouse * (0.2 + pos.z * 0.02);
    pos.y -= uScroll * 1.4 * aSpeed;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (aScale * 10.0 * uPixelRatio) / -mv.z;
    vAlpha = clamp(1.0 - (-mv.z / 30.0), 0.0, 0.7);
    vAccent = step(0.9, fract(aSpeed * 11.0));
  }
`;

export const pointsFragment = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying float vAccent;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if(d > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, d);
    vec3 col = mix(vec3(0.58, 0.59, 0.64), vec3(0.45, 0.03, 0.10), vAccent);
    gl_FragColor = vec4(col, soft * vAlpha * (vAccent > 0.5 ? 0.45 : 0.30));
  }
`;
