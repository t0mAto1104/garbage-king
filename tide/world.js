'use strict';
const T = THREE,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  PI = Math.PI,
  TAU = 2 * PI,
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (n, a, b) => Math.max(a, Math.min(n, b)),
  rnd = (a = 0, b = 1) => mix(a, b, Math.random()),
  pick = (a) => a[Math.floor(Math.random() * a.length)];
const ink = 0x182f42,
  dark = 0x29485c,
  iron = 0x50727a,
  cream = 0xffefd0,
  white = 0xffffed,
  orange = 0xfa5021,
  yellow = 0xffb41d,
  teal = 0x00c6bd,
  light = 0x75ffff;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(43, 1, 0.12, 260),
  renderer = new T.WebGLRenderer({
    canvas: document.querySelector('#sea'),
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const sun = new T.DirectionalLight(0xffefd2, 2.28),
  hemi = new T.HemisphereLight(0xfffeff, 0x93c7ec, 1.66);
sun.position.set(-16, 26, 13);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 85 });
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.022;
sun.shadow.bias = -0.00025;
scene.add(sun, hemi, sun.target);
scene.fog = new T.FogExp2(0x9ddfdc, 0.018);
const group = (parent = scene, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};
const paint = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.73,
    metalness: 0.09,
    flatShading: true,
  }),
  neon = new T.MeshBasicMaterial({ vertexColors: true });
const shapes = new Map();
function shape(key, fn) {
  if (!shapes.has(key)) shapes.set(key, fn());
  return shapes.get(key);
}
function part(p, geo, c, x, y, z, rx = 0, ry = 0, rz = 0, lit = false) {
  const m = new T.Mesh(geo, lit ? neon : paint);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.userData.color = c;
  p.add(m);
  return m;
}
function box(p, c, x, y, z, w, h, d, r = 0, rz = 0, ry = 0, lit = false) {
  const geo = shape([w, h, d, r].join('/'), () => {
    const g = new T.BoxGeometry(w, h, d, r ? 3 : 1, r ? 3 : 1, r ? 3 : 1);
    if (r) {
      const a = g.attributes.position,
        v = V(),
        u = V(),
        e = V(w / 2 - r, h / 2 - r, d / 2 - r);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i);
        u.copy(v).clamp(e.clone().negate(), e);
        v.sub(u).normalize().multiplyScalar(r).add(u);
        a.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
    }
    return g;
  });
  return part(p, geo, c, x, y, z, 0, ry, rz, lit);
}
function cyl(p, c, x, y, z, r, h, n = 12, rx = 0, rz = 0, b = r, lit = false) {
  return part(
    p,
    shape('c' + [r, h, n, b], () => new T.CylinderGeometry(r, b, h, n)),
    c,
    x,
    y,
    z,
    rx,
    0,
    rz,
    lit,
  );
}
function tor(p, c, x, y, z, r, tube, rx = 0, lit = false) {
  return part(
    p,
    shape('t' + [r, tube], () => new T.TorusGeometry(r, tube, 6, 48)),
    c,
    x,
    y,
    z,
    rx,
    0,
    0,
    lit,
  );
}
function ball(p, c, x, y, z, r, sy = 1, sz = 1, detail = 0) {
  const m = part(
    p,
    shape('b' + detail, () => new T.IcosahedronGeometry(1, detail)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(r, r * sy, r * sz);
  return m;
}
function rod(p, c, a, b, r, n = 8) {
  const d = b.clone().sub(a),
    m = cyl(p, c, ...a.clone().lerp(b, 0.5).toArray(), r, d.length(), n);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
// Bake each rigid assembly into two draw calls. Articulated subgroups keep their own transforms.
function bake(p, shadow = true) {
  for (const mat of [paint, neon]) {
    const pos = [],
      col = [],
      normal = [],
      idx = [];
    for (const m of [...p.children]) {
      if (!m.isMesh || m.material !== mat || m.userData.color === undefined) continue;
      m.updateMatrix();
      const g = m.geometry,
        a = g.attributes.position,
        b = g.attributes.normal,
        c = new T.Color(m.userData.color),
        v = V(),
        nm = new T.Matrix3().getNormalMatrix(m.matrix),
        start = pos.length / 3;
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m.matrix);
        pos.push(v.x, v.y, v.z);
        col.push(c.r, c.g, c.b);
        v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize();
        normal.push(v.x, v.y, v.z);
      }
      if (g.index) for (const i of g.index.array) idx.push(start + i);
      else for (let i = 0; i < a.count; i++) idx.push(start + i);
      p.remove(m);
    }
    if (!pos.length) continue;
    const geo = new T.BufferGeometry();
    for (const [name, data] of [
      ['position', pos],
      ['color', col],
      ['normal', normal],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    geo.setIndex(idx);
    const m = new T.Mesh(geo, mat);
    m.castShadow = shadow && mat === paint;
    m.receiveShadow = shadow;
    p.add(m);
  }
  return p;
}
const palettes = [
  [0x318eca, 0xfff4c6, 0x1179a3, 0x29c9bb, 0xc1ede5, 0xffedc2],
  [0x7358ac, 0xffc399, 0x364482, 0x9772ae, 0xfed6b1, 0xffbb87],
  [0x19426f, 0x98d2d6, 0x07395c, 0x147e92, 0x82d6db, 0xc4efff],
  [0x46367b, 0xff9394, 0x332957, 0xa04976, 0xffb1b1, 0xffb589],
  [0x317cbf, 0xffe7a3, 0x086893, 0x1ebeb3, 0xaee7dc, 0xffecc5],
];
const uniforms = {
  time: { value: 0 },
  topC: { value: new T.Color() },
  edge: { value: new T.Color() },
  deep: { value: new T.Color() },
  aqua: { value: new T.Color() },
  foam: { value: new T.Color() },
  disk: { value: new T.Color() },
};
function climate(i) {
  const a = palettes[i];
  ['topC', 'edge', 'deep', 'aqua', 'foam', 'disk'].forEach((k, j) => uniforms[k].value.set(a[j]));
  scene.fog.color.set(a[4]);
  sun.color.set(a[5]);
  sun.intensity = i === 2 ? 1.15 : 2.14;
  hemi.intensity = i === 2 ? 1.1 : 1.55;
  hemi.color.set(i === 2 ? 0xbddcff : 0xfffdff);
}
climate(0);
const common = 'uniform float time;uniform vec3 topC,edge,deep,aqua,foam,disk; varying vec3 wp;';
const sky = new T.Mesh(
  new T.SphereGeometry(195, 40, 20),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader:
      common +
      `void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      common +
      `void main(){vec3 d=normalize(wp);float h=max(d.y,0.);vec3 color=mix(edge,topC,pow(smoothstep(-.04,.52,h),.52));
float l=distance(d,normalize(vec3(-.3,.215,-1.)));color+=disk*(.24*exp(-l*5.)+.38*exp(-l*17.));color=mix(color,disk*1.3,1.-smoothstep(.092,.094,l));
gl_FragColor=vec4(color,1.);
#include <colorspace_fragment>
}`,
  }),
);
scene.add(sky);
const water = new T.Mesh(
  new T.PlaneGeometry(320, 320, 152, 152).rotateX(-PI / 2),
  new T.ShaderMaterial({
    uniforms,
    vertexShader:
      common +
      `void main(){wp=position;wp.y=.072*sin(wp.x*.8+time*1.6+wp.z*.52)+.035*sin(wp.z*1.48-time*2.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:
      common +
      `
 float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(13.87,71.13)))*1735.15);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec2 p=wp.xz; float d=length(cameraPosition-wp);float t=time*.38;
 float w=noise(p*vec2(.46,1.5)+t)+.48*noise(p*vec2(1.2,4.)-t);
 float s=noise(p*.13+w*.15);float f=clamp(.8-d*.011+s*.32+.06*floor(5.*w)-.17,.0,1.);
 vec3 col=mix(deep,aqua,f);col*=.87+.13*smoothstep(.46,.5,s);
 float lines=smoothstep(1.13,1.18,w);float glitter=smoothstep(.85,.88,noise(vec2(p.x*1.4,p.y*8.+t)+w*.4));float path=exp(-.5*abs(p.x-cameraPosition.x+.3*d));
 col=mix(col,foam,lines*.45+glitter*(.28+.66*path));col+=disk*path*(.06+glitter*.55);col=mix(col,foam,smoothstep(32.,128.,d)*.8);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  }),
);
scene.add(water);
function ringTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.34, '#ffffffad');
  g.addColorStop(1, '#ffffff00');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}
const soft = ringTexture(),
  plane = new T.PlaneGeometry(1, 1);
function halo(p, color, x, y, z, size, alpha = 0.5) {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color,
      transparent: true,
      opacity: alpha,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  m.position.set(x, y, z);
  m.scale.set(size, size, 1);
  p.add(m);
  return m;
}
function shade(p, w, d, x = 0, z = 0) {
  const m = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: soft,
      color: 0x002946,
      opacity: 0.79,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.position.set(x, 0.105, z);
  m.scale.set(w, d, 1);
  m.rotation.x = -PI / 2;
  p.add(m);
  return m;
}
function stamp(p, str, x, y, z, w, h, color = '#fff7da', rot = 0) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 1000 158px Arial';
  ctx.fillText(str, 256, 103, 500);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  m.position.set(x, y, z);
  m.scale.set(w, h, 1);
  m.rotation.y = rot;
  p.add(m);
}
// Stable silhouettes on every visit. Gameplay randomness remains independent.
let landscapeSeed = 104;
function land(a, b) {
  landscapeSeed = (landscapeSeed * 16807) % 2147483647;
  return mix(a, b, landscapeSeed / 2147483647);
}
const env = group(),
  windmills = [],
  gulls = [],
  clouds = [],
  floaters = [];
function cliff(x, z, w, h) {
  const g = group(env, x, -1, z);
  for (let i = 0; i < 10; i++) {
    let r = land(0.23, 0.59) * w,
      a = land(0, TAU),
      l = land(0, 0.53) * w,
      H = h * land(0.52, 1.1);
    const X = Math.sin(a) * l,
      Z = Math.cos(a) * l;
    cyl(g, pick([0x324f64, 0x3a5566, 0x486275]), X, H * 0.5, Z, r * 0.76, H, 6, 0, 0, r);
    cyl(g, 0x63957b, X, H, Z, r * 0.7, 0.28, 6, 0, 0, r * 0.78);
  }
  bake(g, false);
}
function turbine(x, z, h) {
  const g = group(env, x, 0, z),
    blades = group(g, 0, h, 0);
  cyl(g, cream, 0, h * 0.5, 0, 0.24, h, 10, 0, 0, 0.63);
  cyl(g, orange, 0, 1.8, 0, 0.7, 2);
  cyl(g, ink, 0, h, 0, 0.69, 2, 10, PI / 2);
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3;
    for (let k = 0; k < 2; k++) {
      let l = h * (k ? 0.425 : 0.2);
      box(
        blades,
        k ? orange : cream,
        -Math.sin(a) * l,
        Math.cos(a) * l,
        1,
        0.49,
        h * (k ? 0.07 : 0.39),
        0.19,
        0,
        a,
      );
    }
  }
  cyl(blades, yellow, 0, 0, 1.1, 0.52, 0.68, 10, PI / 2);
  bake(g, false);
  bake(blades, false);
  windmills.push(blades);
}
function crane(x, z, k, angle) {
  const g = group(env, x, 0, z);
  g.scale.setScalar(k);
  g.rotation.y = angle;
  for (const s of [-1, 1]) {
    box(g, dark, s * 1.7, 3, 0, 0.75, 6.8, 1.8, 0, s * 0.25);
    box(g, yellow, s * 1.7, 3.4, 0, 0.79, 1, 1.88, 0, s * 0.25);
  }
  box(g, ink, 0, 6.6, 0, 5.6, 0.8, 3.8);
  box(g, orange, 0, 7.6, 0, 4, 1.4, 2.5);
  box(g, cream, -1.45, 9, 0, 1.7, 1.8, 2);
  box(g, dark, -1.45, 9.2, 0, 1.76, 1, 2.05);
  for (const s of [-1, 1]) {
    rod(g, yellow, V(-4, 8, s * 0.56), V(8, 13, s * 0.56), 0.24);
    rod(g, orange, V(-4, 9, s * 0.56), V(8, 14, s * 0.56), 0.21);
    for (let i = 0; i < 12; i++)
      rod(g, yellow, V(i - 4, 8 + i * 0.416, s * 0.56), V(i - 3, 9.4 + i * 0.416, s * 0.56), 0.11);
  }
  rod(g, ink, V(8, 13, 0), V(8, 5, 0), 0.055);
  box(g, ink, 8, 5, 0, 0.67, 0.9, 0.74);
  box(g, yellow, 8, 5.1, 0, 0.75, 0.35, 0.8);
  box(g, dark, -3, 7.8, 0, 2, 2.3, 3.1);
  bake(g, false);
}
function buoy(x, z, scale = 1) {
  const g = group(env, x, 0, z);
  g.scale.setScalar(scale);
  for (const [h, r, y, c] of [
    [0.55, 0.96, 0.32, ink],
    [0.7, 0.76, 0.79, orange],
    [0.55, 0.41, 1.36, cream],
    [1, 0.28, 2, orange],
    [0.24, 0.52, 2.55, dark],
    [0.59, 0.26, 2.86, yellow],
    [0.15, 0.33, 3.21, ink],
  ])
    cyl(g, c, 0, y, 0, r, h);
  tor(g, white, 0, 0.12, 0, 1.22, 0.053, PI / 2);
  bake(g);
  halo(g, 0xffb740, 0, 2.89, 0, 2.6);
  floaters.push(g);
}
function pier(x, z, rot) {
  const g = group(env, x, 0, z);
  g.rotation.y = rot;
  for (let i = -4; i <= 4; i++) {
    box(g, i % 2 ? 0x9e5d3b : 0xcb8046, i * 1.18, 0.85, 0, 1.14, 0.38, 4.5, 0.055);
    if (i % 2 === 0)
      for (let k of [-1, 1]) {
        cyl(g, dark, i * 1.18, 0.66, k * 1.96, 0.25, 2.6);
        cyl(g, cream, i * 1.18, 1.83, k * 1.96, 0.26, 0.22);
      }
  }
  for (let i = -1; i <= 1; i++) {
    let m = i === 1 ? orange : teal;
    box(g, m, i * 2.9, 2.11, 0, 2.7, 2, 2, 0.08);
    for (let j = -2; j <= 2; j++) box(g, m, i * 2.9 + j * 0.47, 2.11, 1.03, 0.15, 1.94, 0.13);
  }
  bake(g);
}
function lighthouse(x, z) {
  const g = group(env, x, 0, z);
  for (let i = 0; i < 5; i++)
    cyl(
      g,
      i % 2 ? orange : cream,
      0,
      1.4 + 2.8 * i,
      0,
      2.5 - (i + 1) * 0.26,
      2.82,
      12,
      0,
      0,
      2.5 - i * 0.26,
    );
  for (let i = 0; i < 4; i++) box(g, ink, 0, 3.4 + i * 2.8, 2.2 - i * 0.26, 0.53, 1, 0.28);
  cyl(g, ink, 0, 14, 0, 2.18, 0.48);
  cyl(g, yellow, 0, 15.1, 0, 1.27, 2);
  cyl(g, orange, 0, 16.9, 0, 0.12, 1.8, 12, 0, 0, 2);
  for (let i = 0; i < 8; i++)
    cyl(g, ink, Math.sin((i * PI) / 4) * 1.26, 15, Math.cos((i * PI) / 4) * 1.26, 0.09, 2.18);
  cyl(g, dark, 0, 18.3, 0, 0.07, 2);
  halo(g, 0xffbf62, 0, 15, 1.5, 6);
  bake(g, false);
}
for (let i = 0; i < 23; i++) {
  let a = i * 2.4,
    d = land(54, 88);
  cliff(Math.sin(a) * d, Math.cos(a) * d, land(6, 13), land(3, 10));
}
for (let i = 0; i < 31; i++) {
  const g = group(env, land(-95, 95), land(12, 36), land(-115, -52));
  for (let j = 0; j < 8; j++)
    ball(g, white, land(-11, 11), land(-1, 2), land(-2, 2), land(2.5, 6), land(0.36, 0.82), 0.9, 1);
  clouds.push(bake(g, false));
}
for (let i = 0; i < 12; i++) {
  const g = group(env);
  for (let s of [-1, 1]) {
    box(g, white, s * 0.34, 0, 0, 0.78, 0.085, 0.28, 0, s * 0.3);
    box(g, ink, s * 0.83, 0.035, 0, 0.43, 0.079, 0.21, 0, -s * 0.36);
  }
  bake(g, false);
  gulls.push(g);
}
for (const [x, z, h] of [
  [-32, -33, 16],
  [-21, -42, 23],
  [10, -44, 20],
  [32, -23, 17],
  [37, 9, 22],
  [-39, 2, 22],
])
  turbine(x, z, h);
cliff(22, -34, 7, 6);
lighthouse(22, -34);
crane(-19, -31, 1.16, 0.18);
crane(25, -15, 1.3, 2.72);
crane(-27, 11, 1.6, -0.5);
for (const s of [-1, 1]) {
  pier(s * 23, 4, s * 0.94);
  pier(s * 16, -19, s * -0.38);
  for (let j = -1; j <= 1; j++) buoy(20 * s, j * 12, 1.12);
}
for (let i = -2; i <= 2; i++) buoy(i * 8, 18.5, 0.8);
const portal = group(scene, 0, 0.2, -15),
  wheel = group(portal, 0, 3.85, 0);
for (let s of [-1, 1]) {
  box(portal, ink, s * 3.55, 1.1, 0, 1.35, 2.8, 2.7, 0.14);
  box(portal, orange, s * 3.55, 1.7, 0, 1.45, 1.1, 2.83, 0.12);
  box(portal, cream, s * 3.55, 1.6, 1.45, 0.99, 0.3, 0.04);
}
tor(portal, ink, 0, 3.85, 0, 3.55, 0.58);
tor(portal, light, 0, 3.85, 0.44, 3.28, 0.115, 0, true);
for (let i = 0; i < 20; i++) {
  let a = (i * PI) / 10;
  box(
    wheel,
    i % 5 ? iron : yellow,
    -Math.sin(a) * 3.65,
    Math.cos(a) * 3.65,
    0.05,
    0.98,
    0.73,
    1.15,
    0.1,
    a,
  );
  box(
    wheel,
    i % 5 ? light : white,
    -Math.sin(a) * 3.64,
    Math.cos(a) * 3.64,
    0.65,
    0.48,
    0.13,
    0.08,
    0,
    a,
    0,
    true,
  );
}
bake(portal);
bake(wheel);
halo(portal, 0x34faff, 0, 3.8, 0.6, 12, 0.58);
const vortex = new T.Mesh(
  new T.CircleGeometry(3.32, 64),
  new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader:
      common +
      `void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      common +
      `void main(){float r=length(wp.xy)/3.32;float a=atan(wp.x,wp.y);float f=sin(a*5.+r*25.-time*3.+sin(a*3.+time)*1.5);vec3 color=mix(deep,vec3(.07,.96,.94),pow(r,3.)+.15*step(.45,f));color+=vec3(.39,.91,1.)*(smoothstep(.9,1.,r)+.9*pow(1.-r,9.));gl_FragColor=vec4(color,1.);
#include <colorspace_fragment>
}`,
  }),
);
vortex.position.y = 3.85;
portal.add(vortex);
const conveyor = group(portal, 0, 0.53, 3.35);
for (let i of [-1, 1]) {
  box(conveyor, yellow, i * 1.34, 0.04, 0, 0.26, 0.48, 7);
  for (let j = 0; j < 10; j++)
    box(conveyor, ink, i * 1.34, 0.3, j * 0.67 - 3, 0.282, 0.05, 0.32, 0, 0, 0.23);
}
box(conveyor, ink, 0, 0, 0, 2.62, 0.34, 7);
bake(conveyor);
const rollers = group(conveyor);
for (let i = 0; i < 12; i++) cyl(rollers, iron, 0, 0.22, i * 0.58 - 3.5, 0.22, 2.35, 10, 0, PI / 2);
bake(rollers);
function seascape(t) {
  uniforms.time.value = t;
  sky.position.copy(cam.position);
  wheel.rotation.z = t * 0.18;
  rollers.position.z = (t * 3.6) % 0.58;
  windmills.forEach((g, i) => (g.rotation.z = t * (0.27 + i * 0.016) + i * 2));
  floaters.forEach((g, i) => {
    g.position.y = Math.sin(t * 1.6 + i) * 0.12;
    g.rotation.z = Math.sin(t + i) * 0.063;
  });
  gulls.forEach((g, i) => {
    let a = i * 0.37 + t * 0.1;
    g.position.set(Math.sin(a) * 23, 8 + i * 0.68 + Math.cos(t + i) * 0.48, -22 + Math.cos(a) * 12);
    g.rotation.set(Math.sin(i + t) * 0.18, a + PI / 2, Math.sin(t + i) * 0.3);
  });
  clouds.forEach((g, i) => (g.position.x += Math.sin(i) * 0.003));
}

const pilot = group(),
  body = group(pilot, 0, 1.51, 0),
  head = group(body, 0, 0.83, 0.09),
  arms = [],
  legs = [];
shade(pilot, 4, 3);
box(body, ink, 0, 0, 0, 1.4, 1.12, 1, 0.21);
box(body, orange, 0, 0.07, 0.28, 1.45, 0.86, 0.81, 0.19);
box(body, yellow, 0, 0.26, 0.66, 1.13, 0.29, 0.13, 0.045);
box(body, dark, 0, -0.28, 0.65, 0.95, 0.28, 0.18, 0.06);
for (let i = -2; i <= 2; i++) box(body, ink, 0.159 * i, -0.28, 0.76, 0.083, 0.18, 0.06, 0, -0.17);
box(body, teal, 0, 0.09, -0.79, 1.73, 1.4, 0.68, 0.15);
box(body, ink, 0, 0.12, -1.1, 1.44, 1.09, 0.23, 0.09);
stamp(body, '07', 0, 0.18, -1.23, 1.05, 0.67, '#ffe6b1', PI);
cyl(body, ink, 0, 0.59, 0, 0.55, 0.4);
for (let s of [-1, 1]) {
  cyl(body, cream, s * 0.73, 0.23, -0.93, 0.184, 1.26);
  cyl(body, ink, s * 0.73, 0.98, -0.93, 0.23, 0.31);
  cyl(body, light, s * 0.73, 1.14, -0.93, 0.14, 0.04, 10, 0, 0, 0.14, true);
  const a = group(body, s * 0.99, 0.29, 0);
  arms.push(a);
  cyl(a, ink, 0, -0.31, 0, 0.255, 0.93);
  box(a, orange, 0, 0.03, 0, 0.66, 0.63, 1, 0.14);
  box(a, cream, 0, 0.07, 0.02, 0.675, 0.15, 1.017, 0.03);
  cyl(a, dark, 0, -0.55, 0, 0.29, 0.68, 12, 0, PI / 2);
  cyl(a, yellow, 0, -0.56, 0, 0.17, 0.74, 8, 0, PI / 2);
  box(a, ink, 0, -0.92, 0.19, 0.68, 0.78, 0.82, 0.15);
  box(a, s === 1 ? teal : yellow, 0, -0.83, 0.23, 0.724, 0.55, 0.88, 0.1);
  box(a, cream, 0, -0.72, 0.226, 0.74, 0.105, 0.907, 0.02);
  for (let k = -1; k <= 1; k++) box(a, dark, k * 0.204, -1.34, 0.34, 0.18, 0.36, 0.51, 0.06);
  box(a, ink, -s * 0.28, -1.31, 0.58, 0.26, 0.36, 0.28, 0.05);
  bake(a);
  const l = group(pilot, s * 0.43, 1.13, 0);
  legs.push(l);
  cyl(l, ink, 0, -0.39, 0, 0.238, 0.95);
  cyl(l, cream, 0, -0.4, 0, 0.26, 0.28);
  box(l, orange, 0, -0.66, 0.06, 0.69, 0.65, 0.8, 0.12);
  box(l, ink, 0, -0.95, 0.14, 0.78, 0.31, 1.14, 0.082);
  box(l, yellow, 0, -0.79, 0.4, 0.77, 0.32, 0.69, 0.08);
  for (let k = -1; k <= 1; k++) box(l, iron, 0, -1.1, 0.14 + k * 0.32, 0.7, 0.11, 0.17);
  box(l, dark, 0, -0.55, 0.45, 0.44, 0.26, 0.14, 0.055);
  bake(l);
}
box(head, orange, 0, 0.38, 0, 1.85, 1.33, 1.47, 0.26);
box(head, yellow, 0, 0.68, 0.02, 1.89, 0.83, 1.54, 0.19);
box(head, ink, 0, 0.4, 0.55, 1.81, 1, 0.76, 0.205);
box(head, 0x0b283e, 0, 0.42, 0.74, 1.51, 0.719, 0.478, 0.176);
box(head, 0x274c5c, 0, 0.61, 0.971, 1.03, 0.031, 0.012, 0.005);
for (let s of [-1, 1]) {
  box(head, light, s * 0.31, 0.372, 0.995, 0.13, 0.305, 0.061, 0.03, 0, 0, true);
  halo(head, 0x17ecff, s * 0.31, 0.38, 1, 0.67, 0.47);
  cyl(head, ink, s * 0.93, 0.33, 0.02, 0.441, 0.27, 16, 0, PI / 2);
  cyl(head, cream, s * 1.073, 0.33, 0.02, 0.345, 0.13, 12, 0, PI / 2);
  cyl(head, orange, s * 1.148, 0.33, 0.02, 0.211, 0.047, 12, 0, PI / 2);
  box(head, cream, s * 0.76, 0.02, 0.84, 0.12, 0.077, 0.08);
}
box(head, orange, 0, 0.973, 0.57, 1.91, 0.2, 0.93, 0.087);
box(head, cream, 0, 1.082, 0.574, 0.34, 0.027, 0.91);
box(head, ink, 0, 1.08, -0.2, 0.88, 0.12, 0.54, 0.055);
for (let i = -2; i <= 2; i++) box(head, iron, i * 0.143, 1.145, -0.2, 0.064, 0.05, 0.36);
rod(head, ink, V(0.75, 0.72, -0.5), V(0.95, 1.78, -0.62), 0.034);
ball(head, orange, 0.95, 1.78, -0.62, 0.135, 1, 1, 1);
stamp(head, '07', -1.023, 0.88, -0.3, 0.53, 0.265, '#132e46', -PI / 2);
bake(body);
bake(head);
const hammer = group(arms[0], 0, -1.29, 0.38);
cyl(hammer, ink, 0, 0, 0.49, 0.082, 2.1, 10, PI / 2);
cyl(hammer, iron, 0, 0, 0.7, 0.113, 0.96, 10, PI / 2);
for (let z of [-0.54, 0.33, 1.03]) cyl(hammer, yellow, 0, 0, z, 0.152, 0.16, 10, PI / 2);
box(hammer, dark, 0, 0, 1.45, 1.06, 0.82, 0.77, 0.105);
for (let s of [-1, 1]) {
  box(hammer, yellow, 0.47 * s, 0, 1.45, 0.29, 0.95, 0.96, 0.085);
  box(hammer, ink, 0.67 * s, 0, 1.45, 0.17, 0.92, 0.89, 0.059);
  box(hammer, light, 0.77 * s, 0, 1.45, 0.048, 0.65, 0.61, 0.018, 0, 0, true);
}
for (let i = -1; i <= 1; i++) box(hammer, cream, 0.2 * i, 0, 1.85, 0.095, 0.49, 0.04, 0, -0.38);
bake(hammer);
const bot = group(),
  prop = group(bot, 0, 0.46, 0);
box(bot, cream, 0, 0, 0, 0.92, 0.66, 0.7, 0.148);
box(bot, ink, 0, 0, 0.24, 0.82, 0.46, 0.37, 0.11);
box(bot, light, 0, 0.02, 0.433, 0.43, 0.117, 0.03, 0.012, 0, 0, true);
for (let s of [-1, 1]) {
  cyl(bot, orange, s * 0.48, 0.06, 0, 0.185, 0.16, 10, 0, PI / 2);
  box(bot, ink, s * 0.23, -0.37, 0, 0.084, 0.18, 0.19);
}
cyl(bot, ink, 0, 0.4, 0, 0.057, 0.26);
box(prop, yellow, 0, 0, 0, 1.17, 0.037, 0.107);
box(prop, yellow, 0, 0, 0, 0.107, 0.037, 1.17);
bake(bot);
bake(prop);
const raft = group(scene, 0, 0.05, 0);
cyl(raft, ink, 0, 0.23, 0, 3.83, 0.76, 12);
cyl(raft, orange, 0, 0.38, 0, 3.86, 0.33, 12);
cyl(raft, dark, 0, 0.65, 0, 3.72, 0.3, 12);
cyl(raft, iron, 0, 0.81, 0, 3.44, 0.09, 12);
for (let i = 0; i < 12; i++) {
  let a = (i * PI) / 6;
  box(
    raft,
    i % 3 ? cream : yellow,
    Math.sin(a) * 3.55,
    0.83,
    Math.cos(a) * 3.55,
    1.34,
    0.12,
    0.29,
    0,
    0,
    a,
  );
  box(raft, ink, Math.sin(a) * 3.22, 0.84, Math.cos(a) * 3.22, 0.34, 0.085, 0.12, 0, 0, a);
}
tor(raft, cream, 0, 0.86, 0, 2.71, 0.035, PI / 2);
tor(raft, white, 0, 0.09, 0, 4.02, 0.063, PI / 2);
bake(raft);
function pose(t, step, swing, dash, home) {
  const beat = Math.sin(t * 12),
    bounce = Math.sin(t * 2.6),
    s = Math.sin(Math.pow(swing, 0.68) * PI),
    strike = Math.sin(Math.pow(swing, 1.5) * PI);
  body.position.y = 1.51 + 0.046 * bounce + Math.abs(beat) * step * 0.086 - strike * 0.19;
  body.rotation.set(
    0.07 * step + 0.39 * dash + 0.12 * strike,
    home ? 0.04 * bounce : -s * 0.79,
    0.037 * bounce - 0.19 * s,
  );
  head.rotation.y = home ? 0.22 + 0.14 * Math.sin(t * 0.86) : 0.12 * s;
  head.rotation.x = 0.047 * Math.cos(t * 2) + 0.13 * strike;
  for (let i = 0; i < 2; i++) {
    const k = i ? 1 : -1;
    legs[i].rotation.x = k * (beat * step * 0.68 + dash * 0.53);
    legs[i].position.y = 1.13 + Math.max(0, -k * beat) * step * 0.28;
    arms[i].rotation.set(
      i
        ? -0.27 + beat * step * 0.44 + strike * 0.37
        : -0.57 - beat * step * 0.33 - s * 1.69 + strike * 0.73,
      0,
      k * (0.136 + 0.052 * bounce + (i ? 0.27 : 0.47) * s),
    );
  }
  hammer.rotation.x = home ? -0.2 : -0.11 + strike * 0.39;
  prop.rotation.y = t * 29;
}
function scrapTemplate(kind) {
  const p = new T.Group(),
    color = [0xf34326, 0xffc123, 0x28bbad, 0xe7e5ce, 0x728999, 0x966449, 0xff6f36, 0x394a68, 0x323252][
      kind
    ];
  if (kind < 3) {
    cyl(p, color, 0, 0, 0, 0.34, 0.98, 12);
    for (let s of [-1, 1]) {
      cyl(p, cream, 0, 0.49 * s, 0, 0.306, 0.084, 12);
      tor(p, iron, 0, 0.53 * s, 0, 0.284, 0.029, PI / 2);
    }
    cyl(p, iron, 0, 0.547, 0, 0.105, 0.013, 8);
    for (let i = 0; i < 8; i++) {
      let a = (i * PI) / 4;
      box(
        p,
        white,
        0.327 * Math.sin(a),
        Math.sin(a) * 0.21,
        0.327 * Math.cos(a),
        0.275,
        0.154,
        0.02,
        0,
        -0.33 * Math.cos(a),
        a,
      );
    }
  } else if (kind === 3) {
    box(p, cream, 0, 0, 0, 1.36, 1.52, 1.1, 0.13);
    box(p, iron, 0, 0.49, 0.55, 1.18, 0.25, 0.07);
    cyl(p, ink, 0, -0.15, 0.57, 0.49, 0.14, 16, PI / 2);
    cyl(p, teal, 0, -0.15, 0.66, 0.364, 0.06, 16, PI / 2);
    box(p, orange, 0.43, 0.49, 0.6, 0.14, 0.13, 0.02);
  } else if (kind === 4) {
    cyl(p, iron, 0, 0, 0, 0.57, 1.44);
    for (let y of [-0.59, 0, 0.59]) cyl(p, y === 0 ? yellow : ink, 0, y, 0, 0.595, y === 0 ? 0.32 : 0.1);
    box(p, ink, 0, 0, 0.61, 0.24, 0.26, 0.04, 0, PI / 4);
  } else if (kind === 5) {
    box(p, 0xa9693a, 0, 0, 0, 1.26, 1.24, 1.26, 0.065);
    for (let s of [-1, 1]) {
      box(p, 0xf1b55b, 0, s * 0.49, 0, 1.32, 0.16, 1.32);
      box(p, dark, s * 0.455, 0, 0, 0.12, 1.32, 1.33);
    }
    box(p, cream, 0, 0, 0.65, 0.45, 0.45, 0.045, 0, PI / 4);
  } else if (kind === 6) {
    box(p, orange, 0, 0, 0, 1.3, 0.84, 0.79, 0.13);
    box(p, cream, 0, 0.47, 0, 1.02, 0.13, 0.41);
    box(p, ink, 0, 0, 0.39, 1.22, 0.46, 0.052);
    box(p, yellow, 0.21, 0, 0.45, 0.46, 0.17, 0.04);
    cyl(p, dark, -0.36, 0, 0.47, 0.18, 0.13, 10, PI / 2);
  } else {
    ball(p, ink, 0, 0, 0, 0.83, 1, 1, 1);
    tor(p, kind === 7 ? orange : teal, 0, 0, 0, 0.807, 0.128, PI / 2);
    for (let i = 0; i < 6; i++) {
      let a = (i * PI) / 3;
      cyl(p, dark, Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85, 0.205, 0.48, 6, PI / 2).rotation.order =
        'YXZ';
      p.children.at(-1).rotation.y = a;
    }
    cyl(p, orange, 0, 0.53, 0, 0.52, 0.43);
    cyl(p, yellow, 0, 0.78, 0, 0.33, 0.1, 10, 0, 0, 0.33, true);
  }
  return bake(p);
}
const scrapModels = Array.from({ length: 9 }, (_, i) => scrapTemplate(i));
const harbor = group();
for (const [i, x, z] of [
  [0, -2, 1],
  [1, -2.48, 0.42],
  [2, 1.76, 1.52],
  [5, 1.92, -0.95],
  [0, 2.12, -0.88],
  [4, -2.15, -1.14],
]) {
  let m = scrapModels[i].clone();
  harbor.add(m);
  m.position.set(x, i === 5 ? 1.49 : i === 4 ? 1.59 : i === 0 && x > 0 ? 2.49 : 1.22, z);
  m.rotation.set(i < 3 ? PI / 2 : 0, x * 1.4, 0);
}
const sentinel = group(),
  spokes = group(sentinel),
  eye = group(sentinel);
cyl(sentinel, ink, 0, 0, 0, 2.05, 1.8, 12, 0, 0, 2.45);
cyl(sentinel, orange, 0, 0.67, 0, 2.29, 0.59);
cyl(sentinel, iron, 0, 1.16, 0, 1.8, 0.64, 12, 0, 0, 2.09);
cyl(eye, ink, 0, 1.7, 0, 1.34, 0.83);
cyl(eye, orange, 0, 2.17, 0, 1.56, 0.32);
cyl(eye, yellow, 0, 1.71, 1.26, 0.51, 0.22, 12, PI / 2);
cyl(eye, white, 0, 1.71, 1.4, 0.32, 0.09, 12, PI / 2, 0, 0.32, true);
halo(eye, 0xff4411, 0, 1.65, 1.59, 3.6);
for (let i = 0; i < 8; i++) {
  let a = (i * PI) / 4;
  for (let [r, h, c, w] of [
    [2.55, 0.18, dark, 1.08],
    [3.3, -0.08, yellow, 0.77],
    [3.93, -0.2, ink, 0.68],
  ])
    box(spokes, c, Math.sin(a) * r, h, Math.cos(a) * r, w, 1, 1.12, 0.13, 0, a);
}
bake(sentinel);
bake(eye);
bake(spokes);
sentinel.visible = false;
shade(sentinel, 9, 8).position.y = -0.85;
function titleShot(t) {
  let portrait = cam.aspect < 1;
  let distance = portrait ? Math.max(10, 6.1 / cam.aspect) : Math.max(9.2, 12.7 / cam.aspect);
  let aim = portrait ? V(0, 3.98, 0) : V(-distance * cam.aspect * 0.145, 2.53, 0);
  cam.position
    .copy(aim)
    .add(V(0.18 * distance + Math.sin(t * 0.23) * 0.46, distance * (portrait ? 0.31 : 0.215), distance));
  cam.lookAt(aim);
  pilot.position.set(0.16, 0.87 + Math.sin(t * 1.5) * 0.036, 0.22);
  pilot.rotation.y = -0.32 + 0.046 * Math.sin(t * 0.86);
  pose(t, 0, 0, 0, true);
  bot.position.set(1.92, 3.84 + 0.16 * Math.sin(t * 2), -0.38);
  bot.rotation.y = -0.55;
  harbor.rotation.y = 0;
  raft.position.y = 0.05 + Math.sin(t * 1.5) * 0.036;
  harbor.position.y = raft.position.y - 0.05;
}
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3900000 / innerWidth / innerHeight)));
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();

// Flooded street furniture marks the old shoreline.
const relief = group();
function trawler(x, z, angle, main) {
  const g = group(relief, x, 0, z);
  g.rotation.y = angle;
  g.scale.setScalar(0.78);
  box(g, ink, 0, 0.43, 0, 3.35, 1.35, 6.4, 0.42);
  box(g, main, 0, 0.72, 0, 3.45, 0.69, 6.54, 0.26);
  box(g, cream, 0, 1.15, 0, 3.4, 0.24, 6.49, 0.105);
  box(g, iron, 0, 1.3, 0, 2.92, 0.08, 5.98);
  box(g, cream, 0, 2, -0.66, 2.54, 1.57, 2.94, 0.18);
  box(g, ink, 0, 2.5, -0.66, 2.59, 0.73, 2.96, 0.09);
  box(g, main, 0, 2.98, -0.66, 2.95, 0.27, 3.21, 0.105);
  for (let s of [-1, 1]) {
    box(g, cream, 0.75 * s, 2.5, 0.84, 0.11, 0.77, 0.05);
    cyl(g, ink, s * 1.15, 1.67, 2, 0.1, 0.96);
    for (let k of [-1, 1]) tor(g, ink, s * 1.69, 0.85, k * 1.78, 0.43, 0.14).rotation.y = PI / 2;
  }
  cyl(g, ink, 0, 3.83, -0.9, 0.08, 1.76);
  box(g, cream, 0, 4.57, -0.9, 1.72, 0.17, 0.19);
  cyl(g, yellow, 0, 4.89, -0.9, 0.13, 0.42);
  tor(g, orange, 0, 1.81, 0.867, 0.39, 0.11);
  box(g, yellow, 0, 1.58, 2, 0.99, 0.51, 0.66, 0.08);
  bake(g);
  floaters.push(g);
}
trawler(-17, -7, 0.7, orange);
trawler(17, 7, -1.12, teal);
for (const [x, z] of [
  [-13, 14],
  [14, -13],
  [-17, 6],
  [17, -5],
]) {
  const g = group(relief, x, 0, z);
  g.rotation.y = x * 0.05;
  cyl(g, iron, 0, 1.63, 0, 0.096, 4.3);
  box(g, ink, 0, 3.48, 0, 1.53, 1.53, 0.16, 0.02, PI / 4);
  box(g, yellow, 0, 3.48, 0.092, 1.38, 1.38, 0.051, 0.02, PI / 4);
  box(g, ink, 0, 3.66, 0.15, 0.19, 0.6, 0.06);
  box(g, ink, 0, 3.12, 0.15, 0.19, 0.18, 0.06);
  tor(g, white, 0, 0.15, 0, 0.55, 0.03, PI / 2);
  bake(g);
}
const shieldPosts = [-1, 1].map((s) => {
  const g = group(scene, s * 8, 0, -4);
  cyl(g, ink, 0, 0.43, 0, 1.23, 0.89);
  cyl(g, orange, 0, 0.96, 0, 1, 0.4);
  cyl(g, light, 0, 2.27, 0, 0.6, 2.34, 8, 0, 0, 0.6, true);
  for (let j of [-1, 1]) cyl(g, ink, j * 0.78, 2.22, 0, 0.125, 2.7);
  tor(g, yellow, 0, 3.58, 0, 0.82, 0.15, PI / 2);
  halo(g, 0x5aeaff, 0, 2.4, 0, 4, 0.74);
  bake(g);
  g.visible = false;
  return g;
});
const bubble = new T.Mesh(
  new T.IcosahedronGeometry(4.28, 2),
  new T.MeshBasicMaterial({
    color: 0x52fbff,
    transparent: true,
    opacity: 0.19,
    wireframe: true,
    depthWrite: false,
  }),
);
bubble.position.set(0, 1.16, -3);
scene.add(bubble);
bubble.visible = false;
const ferry = group();
box(ferry, ink, 0, 0.39, 0, 1.56, 0.59, 2.15, 0.22);
box(ferry, yellow, 0, 0.69, 0, 1.55, 0.37, 2.16, 0.14);
box(ferry, cream, 0, 0.96, -0.13, 1.1, 0.39, 1.3, 0.1);
box(ferry, teal, 0, 1.19, -0.3, 0.88, 0.36, 0.52, 0.07);
cyl(ferry, ink, 0, 1.6, -0.6, 0.044, 1);
ball(ferry, yellow, 0, 2.14, -0.6, 0.13);
bake(ferry);
ferry.visible = false;
shade(ferry, 3, 3);
const canopy = group(body);
for (const s of [-1, 1]) {
  box(canopy, cream, s * 0.87, 0.54, -0.24, 0.54, 0.22, 0.83, 0.07);
  box(canopy, teal, s * 0.87, 0.62, -0.24, 0.38, 0.14, 0.64, 0.04);
}
bake(canopy);
canopy.visible = false;
const coils = group(hammer);
for (let i = 0; i < 3; i++) {
  let r = group(coils);
  tor(r, light, 0, 0, 0.51 + i * 0.19, 0.161, 0.038, 0, true);
  bake(r);
}
coils.visible = false;

const beacons = sitesForLights();
function sitesForLights() {
  return [
    [-11, -8],
    [12, 3],
    [-4, 12],
  ].map(([x, z]) => {
    const g = group(scene, x, 0, z);
    cyl(g, ink, 0, 0.36, 0, 0.95, 0.78);
    cyl(g, cream, 0, 1.44, 0, 0.42, 1.7, 10, 0, 0, 0.69);
    cyl(g, orange, 0, 1.33, 0, 0.616, 0.43);
    cyl(g, ink, 0, 2.42, 0, 0.79, 0.19);
    cyl(g, 0xfff5ad, 0, 2.86, 0, 0.51, 0.84, 10, 0, 0, 0.51, true);
    cyl(g, orange, 0, 3.45, 0, 0.02, 0.55, 10, 0, 0, 0.79);
    halo(g, 0xffc54c, 0, 2.83, 0, 5.35, 0.9);
    bake(g);
    g.visible = false;
    return g;
  });
}
const bridge = group(scene, 0, 0, -14.6);
for (let s of [-1, 1]) {
  for (let i = 0; i < 9; i++) box(bridge, 0xd78e4c, s * 2.79, 0.82, i * 0.76, 2.41, 0.22, 0.72, 0.055);
  for (let i = 0; i < 4; i++) {
    cyl(bridge, ink, s * 3.99, 0.92, i * 2, 0.118, 2.46);
    cyl(bridge, yellow, s * 3.99, 2.17, i * 2, 0.143, 0.19, 8, 0, 0, 0.143, true);
  }
  rod(bridge, cream, V(s * 4, 1.91, 0), V(s * 4, 1.91, 6), 0.048);
}
bake(bridge);
bridge.visible = false;
const garden = group(scene, 0, 0, -14);
for (let i = 0; i < 15; i++) {
  const x = land(-3, 3),
    z = land(-0.2, 1.3),
    h = land(0.85, 2.42);
  cyl(garden, orange, x, 0.78, z, 0.45, 1.34, 10, 0, 0, 0.33);
  for (let s of [-1, 1]) {
    rod(garden, 0x338f65, V(x, 1.36, z), V(x + s * 0.27, h + 1.19, z), 0.039);
    ball(garden, s < 0 ? 0x78c648 : 0x2faf6c, x + s * 0.39, h + 1.18, z, 0.39, 0.43, 0.7, 1).rotation.z =
      s * 0.5;
  }
}
bake(garden);
garden.visible = false;
