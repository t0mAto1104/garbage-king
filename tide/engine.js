'use strict';
const $ = (id) => document.getElementById(id),
  icon = (id) => '<svg><use href="#' + id + '"/></svg>';
const key = 'tide.harbor.1',
  configKey = 'tide.options.1';
let noStore = false;
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
function write(k, obj) {
  try {
    localStorage.setItem(k, JSON.stringify(obj));
  } catch {
    noStore = true;
    $('notice').hidden = false;
    $('notice').textContent = '浏览器禁止保存，本次进度只在当前页面保留';
  }
}
let prefs = { mute: false, shake: true, music: true, ...read(configKey) },
  ctx,
  master;
let soundClock = 0,
  bar = 0;
function wake() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    master.gain.value = prefs.mute ? 0 : 0.39;
  }
  if (ctx.state === 'suspended') ctx.resume();
}
function tone(a, b, d, v = 0.22, w = 'sine', lag = 0) {
  if (!ctx || prefs.mute) return;
  const osc = ctx.createOscillator(),
    env = ctx.createGain(),
    now = ctx.currentTime + lag;
  osc.type = w;
  osc.frequency.setValueAtTime(a, now);
  osc.frequency.exponentialRampToValueAtTime(b, now + d);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(v, now + 0.009);
  env.gain.exponentialRampToValueAtTime(0.0001, now + d);
  osc.connect(env);
  env.connect(master);
  osc.start(now);
  osc.stop(now + d + 0.01);
}
function chime(n = 1) {
  [392, 493.88, 587.33, 784]
    .slice(0, n)
    .forEach((f, i) => tone(f, f * 1.005, 0.36, 0.17, 'sine', i * 0.073));
}
function beat(t) {
  if (!ctx || !prefs.music || prefs.mute || t < soundClock) return;
  const bass = [130.81, 110, 87.31, 98][Math.floor(bar / 8) % 4],
    f = bass * [2, 3, 4, 4.5, 6, 8, 6, 4][bar % 8];
  if (bar % 4 === 0) tone(bass, bass, 0.94, 0.108, 'triangle');
  if (bar % 3 !== 2) tone(f, f * 0.995, 0.46, 0.055);
  if (bar % 2 === 1) tone(4600, 640, 0.037, 0.017, 'triangle');
  if (bar % 4 === 0 || bar % 8 === 5) tone(105, 36, 0.25, 0.16);
  soundClock = t + (game.chapter === 4 ? 0.162 : 0.224);
  bar++;
}
const materials = [0xffe579, 0x8efff3, 0xff8351, 0xf6ffff, 0x375669];
const effects = [],
  sparks = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 550),
  dummy = new T.Object3D();
sparks.frustumCulled = false;
sparks.count = 0;
scene.add(sparks);
const circleShape = new T.RingGeometry(0.92, 1, 64).rotateX(-PI / 2);
const circles = Array.from({ length: 48 }, () => {
  const m = new T.Mesh(
    circleShape,
    new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false }),
  );
  scene.add(m);
  m.visible = false;
  return m;
});
let circleId = 0;
function ripple(pos, r = 1.5, color = 0xd0ffff, d = 0.46, alpha = 0.8, start = 0.22) {
  const m = circles[circleId++ % circles.length];
  m.visible = true;
  m.material.color.set(color);
  m.position.set(pos.x, 0.143 + rnd(0, 0.025), pos.z);
  m.userData = { start, r, d, age: 0, alpha };
  m.scale.setScalar(start);
  m.material.opacity = alpha;
}
function burst(pos, n = 16, power = 5, colors = materials) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      v = rnd(1, power),
      life = rnd(0.28, 0.69);
    effects.push({
      p: pos.clone(),
      v: V(Math.sin(a) * v, rnd(2, power * 1.55), Math.cos(a) * v),
      c: pick(colors),
      s: rnd(0.05, 0.165),
      life,
      max: life,
      rot: a,
    });
  }
  if (effects.length > 550) effects.splice(0, effects.length - 550);
}
function fx(dt) {
  for (let m of circles) {
    if (!m.visible) continue;
    const a = m.userData;
    let k = (a.age += dt) / a.d;
    m.visible = k < 1;
    m.scale.setScalar(mix(a.start, a.r, 1 - (1 - k) ** 2));
    m.material.opacity = a.alpha * (1 - k);
  }
  let i = 0;
  for (let j = effects.length - 1; j >= 0; j--) {
    const e = effects[j];
    e.p.addScaledVector(e.v, dt);
    e.v.y -= 21 * dt;
    e.life -= dt;
    if (e.p.y < 0 || e.life < 0) {
      effects.splice(j, 1);
      continue;
    }
    const s = e.s * Math.sqrt(e.life / e.max);
    dummy.position.copy(e.p);
    dummy.rotation.set(e.rot, e.life * 9, e.life * 16);
    dummy.scale.set(s, s, s * 2.8);
    dummy.updateMatrix();
    sparks.setMatrixAt(i, dummy.matrix);
    sparks.setColorAt(i++, new T.Color(e.c));
  }
  sparks.count = i;
  sparks.instanceMatrix.needsUpdate = true;
  if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
}
const stats = [
  [1, 6],
  [2, 12],
  [1, 8],
  [5, 36],
  [3, 22],
  [3, 20],
  [4, 30],
  [3, 22],
  [4, 32],
];
const templates = scrapModels.map((m) => m.children[0].geometry);
const batches = templates.map((geo) => {
  const b = new T.InstancedMesh(geo, paint, 128);
  b.count = 0;
  b.frustumCulled = false;
  scene.add(b);
  return b;
});
const shadows = new T.InstancedMesh(
  plane,
  new T.MeshBasicMaterial({
    map: soft,
    color: 0x003d52,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  }),
  1152,
);
shadows.count = 0;
shadows.frustumCulled = false;
scene.add(shadows);
function expand(m) {
  if (m.count < m.instanceMatrix.count) return;
  if (m.instanceColor) {
    const color = m.instanceColor;
    m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(color.count * 6), 3);
    m.instanceColor.array.set(color.array);
  }
  const old = m.instanceMatrix;
  m.instanceMatrix = new T.InstancedBufferAttribute(new Float32Array(old.count * 32), 16);
  m.instanceMatrix.array.set(old.array);
}
let objects = [],
  waves = [],
  time = 0,
  playTime = 0,
  impact = 0,
  quake = 0,
  combo = 0,
  streak = 0,
  wakeTimer = 0,
  swim = 0,
  magTime = 0,
  autoTimer = 0;
const hero = pilot.position,
  vel = V(),
  aim = V(0, 0, -1),
  target = V(),
  keys = new Set(),
  stick = V(),
  follow = V();
let movingTo = false,
  holding = false,
  manualAim = false,
  holdId = null,
  strikeId = null,
  aimTimer = 0,
  invulnerable = 0,
  swing = 0,
  dash = 0,
  cd = [0, 0, 0, 0],
  phase = 'home',
  clock = 0,
  bossHP = 0,
  bossPhase = 0,
  bossTimer = 0,
  hitBoss = 0,
  shipTime = 0,
  guide = null;
const fresh = () => ({
  version: 1,
  chapter: 0,
  coins: 0,
  hp: 6,
  energy: 0,
  total: 0,
  levels: [0, 0, 0, 0, 0],
  progress: 0,
  flags: [],
  records: [],
  decision: '',
  end: '',
  elapsed: 0,
  feed: 0,
  pending: 'intro',
  cargo: [],
  position: [0, 6],
  boss: 100,
});
let stored = read(key),
  game = fresh();
function validSave(s) {
  return (
    s?.version === 1 &&
    Number.isInteger(s.chapter) &&
    s.chapter >= 0 &&
    s.chapter <= 5 &&
    ['hp', 'coins', 'total', 'elapsed', 'boss', 'energy', 'feed', 'progress'].every(
      (k) => Number.isFinite(s[k]) && s[k] >= 0,
    ) &&
    Array.isArray(s.flags) &&
    Array.isArray(s.records) &&
    s.records.every((id) => typeof id === 'string') &&
    Array.isArray(s.position) &&
    s.position.length === 2 &&
    s.position.every(Number.isFinite) &&
    Array.isArray(s.levels) &&
    s.levels.length === 5 &&
    s.levels.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) &&
    Array.isArray(s.cargo) &&
    s.cargo.every(
      (a) => Array.isArray(a) && a.length === 10 && a.every(Number.isFinite) && stats[a[0]] && a[3] > 0,
    )
  );
}
if (!validSave(stored)) stored = null;
function save() {
  if (!active) return;
  game.position = [hero.x, hero.z];
  game.boss = bossHP;
  game.shieldPosts = shieldPosts.map((m) => (m.visible ? m.userData.hp : 0));
  game.cargo = objects.map((o) => [
    o.k,
    o.p.x,
    o.p.z,
    o.hp,
    o.angle,
    o.air,
    o.v.x,
    o.v.z,
    o.v.y,
    o.belt,
  ]);
  stored = game;
  write(key, game);
}
let active = false;
function add(k, x, z, drop = false, via = false) {
  const a = rnd(-1.18, 1.18),
    speed = rnd(4, 13);
  const o = {
    k,
    p: V(x, 0, z),
    hp: stats[k][0],
    angle: rnd(0, TAU),
    v: V(),
    air: 0,
    belt: via ? 1.8 : 0,
    flash: 0,
  };
  if (drop) {
    o.air = via ? 1.78 : 4;
    o.v.set(Math.sin(a) * speed, 2, Math.cos(a) * speed);
  }
  objects.push(o);
  return o;
}
function loadField() {
  objects = [];
  effects.length = 0;
  waves.length = 0;
  for (let c of circles) c.visible = false;
  hero.set(game.position[0], 0, game.position[1]);
  follow.copy(hero);
  vel.setScalar(0);
  pilot.rotation.y = PI;
  game.cargo.forEach(([k, x, z, h, a, air, vx, vz, vy, b]) => {
    let o = add(k, x, z);
    o.hp = h;
    o.angle = a;
    o.air = air;
    o.v.set(vx, vy, vz);
    o.belt = b;
  });
  bossHP = game.boss;
  bossTimer = 3;
  bossPhase = 0;
  cd.fill(0);
  swing = dash = magTime = streak = combo = 0;
  invulnerable = 1;
  if (!game.started) {
    seedField();
    game.started = true;
  }
  chapterLook();
  if (game.shield) shieldUp(game.shieldPosts);
  drawCargo();
}
function seedField() {
  const base = [
    [0, 0, 3],
    [0, -2, 4],
    [1, 2, 3],
    [2, -3, 1],
    [0, 3, 1],
    [5, -4, -2],
    [0, 5, -3],
    [2, 1, -3],
    [4, 7, 3],
    [0, -7, 3],
    [5, -9, -5],
    [2, 8, -7],
    [1, -8, 9],
    [0, 7, 10],
    [2, -4, -7],
    [0, -1, -6],
  ];
  base.forEach(([k, x, z]) => add(k, x, z));
  if (game.chapter > 0) for (let i = 0; i < 11; i++) add(pick([3, 4, 5, 6]), rnd(-14, 14), rnd(-12, 13));
  if (game.chapter === 3) for (let i = 0; i < 9; i++) add(7, rnd(-11, 11), rnd(-12, 4));
}
function renderItem(o, t) {
  const b = batches[o.k];
  expand(b);
  let i = b.count++,
    s = o.k < 3 ? 0.84 : 1;
  dummy.position.copy(o.p);
  dummy.position.y = o.belt ? 1.62 : o.air + 0.36 + Math.sin(t * 2.6 + o.angle) * 0.097;
  if (o.k > 2) dummy.position.y += 0.17;
  dummy.rotation.set(
    o.k < 3 ? 1.38 + Math.sin(o.angle + t) * 0.13 : 0.12 * Math.sin(t + o.angle),
    o.angle,
    Math.cos(o.angle + t) * 0.09,
  );
  dummy.scale.set(s, s * (0.65 + (0.35 * o.hp) / stats[o.k][0]), s);
  dummy.updateMatrix();
  b.setMatrixAt(i, dummy.matrix);
  b.setColorAt(i, new T.Color().setScalar(o.flash > 0 ? 3.6 : 1));
  if (o.belt) return;
  expand(shadows);
  dummy.position.y = 0.117;
  dummy.scale.setScalar(o.k < 3 ? 1.72 : 2.8);
  dummy.rotation.set(-PI / 2, 0, 0);
  dummy.updateMatrix();
  shadows.setMatrixAt(shadows.count++, dummy.matrix);
}
function drawCargo() {
  batches.forEach((m) => (m.count = 0));
  shadows.count = 0;
  for (const o of objects) renderItem(o, time);
  for (const m of [...batches, shadows]) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
function confine(p, v) {
  for (const [axis, max] of [
    ['x', 18.8],
    ['z', 16.8],
  ])
    if (Math.abs(p[axis]) > max) {
      p[axis] = Math.sign(p[axis]) * max;
      v[axis] *= -0.42;
    }
  if (p.z < -7.64 && Math.abs(p.x) < 1.65) {
    p.z = -7.64;
    v.z = Math.abs(v.z) * 0.6;
  }
}
function cargoStep(dt) {
  game.feed += dt * (1 + game.levels[2] * 0.38);
  if (game.feed >= 1) {
    game.feed--;
    let k = pick(
      game.chapter === 0
        ? [0, 0, 0, 1, 2, 5]
        : [0, 1, 2, 3, 4, 5, 6, game.chapter >= 3 && game.chapter <= 4 ? 7 : 1],
    );
    add(k, 0, -14.55, true, true);
  }
  if (game.levels[4] && (autoTimer += dt) > 4 / game.levels[4]) {
    autoTimer = 0;
    game.coins += 9;
    floatText(bot.position, '+9', '#ffdf69');
    updateHUD();
  }
  const grid = new Map();
  for (const o of objects) {
    if (o.belt > 0) {
      o.belt = Math.max(0, o.belt - dt);
      o.p.z = -7.55 - o.belt * 3.89;
      continue;
    }
    o.flash -= dt;
    const dx = hero.x - o.p.x,
      dz = hero.z - o.p.z,
      d = Math.hypot(dx, dz);
    if (magTime > 0 && d < 9 + game.levels[1] * 1.8 && d > 1.32) {
      o.v.x += (dx / d) * dt * 59;
      o.v.z += (dz / d) * dt * 59;
    }
    if (game.chapter >= 3 && game.chapter <= 4 && o.k >= 7 && d < 7 && d > 1.1) {
      o.v.x += (dx / d) * dt * 3.1;
      o.v.z += (dz / d) * dt * 3.1;
    }
    o.p.x += dt * o.v.x;
    o.p.z += dt * o.v.z;
    if (o.air > 0 || o.v.y > 0) {
      o.air += dt * o.v.y;
      o.v.y -= 18 * dt;
      if (o.air <= 0) {
        o.air = 0;
        o.v.y = Math.abs(o.v.y) * 0.32;
        if (o.v.y < 1) o.v.y = 0;
        else ripple(o.p, 1.3);
        o.v.x *= 0.72;
        o.v.z *= 0.72;
      }
    }
    const drag = Math.exp(-dt * (o.air > 0 ? 0.18 : magTime > 0 ? 4 : 1.24));
    o.v.x *= drag;
    o.v.z *= drag;
    o.angle += dt * (o.v.x * 0.62 + o.v.z * 0.29);
    const k = Math.floor(o.p.x * 1.2) * 128 + Math.floor(o.p.z * 1.2),
      other = grid.get(k);
    grid.set(k, o);
    if (other) {
      const x = o.p.x - other.p.x,
        z = o.p.z - other.p.z,
        l = Math.hypot(x, z) || 0.1;
      if (l < 0.88) {
        const f = Math.min(0.11, (0.88 - l) * dt * 4) / l;
        o.p.x += x * f;
        o.p.z += z * f;
        other.p.x -= x * f;
        other.p.z -= z * f;
      }
    }
    confine(o.p, o.v);
  }
}
function project(p) {
  const q = p.clone().project(cam);
  return { x: ((1 + q.x) * innerWidth) / 2, y: ((1 - q.y) * innerHeight) / 2 };
}
function floatText(p, txt, color = '#fff9e4') {
  if ($('floats').childElementCount >= 26) return;
  const e = document.createElement('b'),
    q = project(p);
  e.textContent = txt;
  e.style.left = q.x + 'px';
  e.style.top = q.y - 24 + 'px';
  e.style.color = color;
  $('floats').append(e);
  e.onanimationend = () => e.remove();
}
function aimAt(x, z) {
  if (!x && !z) return;
  aim.set(x, 0, z).normalize();
}
function nearest(range) {
  let best = null;
  for (const o of objects) {
    if (o.belt || o.air > 1.8) continue;
    const d = hero.distanceTo(o.p);
    if (d < range) {
      best = o.p;
      range = d;
    }
  }
  if (sentinel.visible && hero.distanceTo(sentinel.position) < range + 2) return sentinel.position;
  return best;
}
function damage(o, power) {
  if (o.hp <= 0 || o.belt) return;
  o.hp -= power;
  o.flash = 0.085;
  if (o.hp <= 0) {
    combo = streak > 0 ? combo + 1 : 1;
    streak = 2.48;
    const gain = Math.round(stats[o.k][1] * (1 + Math.min(combo - 1, 10) * 0.07));
    game.coins += gain;
    game.total++;
    game.energy = Math.min(100, game.energy + 10 + (combo > 2 ? 3 : 0));
    floatText(o.p, '+' + gain, '#ffe772');
    burst(o.p, 12, 4.7);
    ripple(o.p, 1.9, white);
    tone(540 + (combo % 9) * 46, 1210, 0.2, 0.13, 'sine', 0.032);
    onSalvage(o.k);
  } else {
    floatText(o.p, '−' + power);
    burst(o.p, 5, 3);
    o.v.addScaledVector(o.p.clone().sub(hero).normalize(), 2.8);
  }
}
function hit(radius, power, radial = false) {
  let n = 0;
  for (const o of objects) {
    if (o.belt || o.air > 2.1 || o.hp <= 0) continue;
    const d = o.p.clone().sub(hero),
      r = d.length();
    if (r <= radius && (radial || r < 1.76 || d.normalize().dot(aim) > -0.1)) {
      damage(o, power);
      n++;
    }
  }
  if (
    sentinel.visible &&
    bossHP > 0 &&
    hitBoss <= 0 &&
    hero.distanceTo(sentinel.position) < radius + 2.1 &&
    bossShield === 0
  ) {
    const amount = radial ? power * 1.5 : power;
    bossHP = Math.max(0, bossHP - amount);
    hitBoss = 0.18;
    burst(sentinel.position, 29, 8);
    floatText(sentinel.position, '−' + amount);
    n++;
    if (bossHP <= 53 && !game.broken && bossHP > 0) shieldUp();
    if (!bossHP) {
      quake = 0.68;
      burst(sentinel.position, 140, 12);
      sentinel.visible = false;
      waves.length = 0;
      onBossDown();
    }
  }
  if (bossShield > 0)
    for (const m of shieldPosts) {
      if (!m.visible || hero.distanceTo(m.position) > radius + 1) continue;
      m.userData.hp -= power;
      n++;
      burst(m.position, 14, 6, [light, white]);
      floatText(m.position, '−' + power);
      if (m.userData.hp <= 0) {
        m.visible = false;
        bossShield--;
        chime(3);
        if (!bossShield) {
          game.broken = true;
          game.shield = false;
          notify('核心暴露！');
          wave(sentinel.position, 24, 7);
        }
      }
    }
  objects = objects.filter((o) => o.hp > 0);
  if (n) {
    impact = 0.042;
    quake = Math.max(quake, 0.13 + Math.min(n, 5) * 0.025);
    tone(157, 32, 0.23, 0.47, 'triangle');
    tone(820, 60, 0.09, 0.088, 'square');
  }
  updateHUD();
}
function use(i) {
  if (phase !== 'play') return;
  if (tuning && i === 0) {
    tuneHit();
    return;
  }
  if (cd[i] > 0) return;
  if (i === 0) {
    const close = nearest(3.65);
    if (close && !manualAim) aimAt(close.x - hero.x, close.z - hero.z);
    cd[0] = 0.435 - game.levels[0] * 0.027;
    swing = 0.38;
    pilot.rotation.y = Math.atan2(aim.x, aim.z);
    tone(198, 42, 0.142, 0.23, 'triangle');
  } else if (i === 1) {
    if (vel.length() > 0.85) aimAt(vel.x, vel.z);
    dash = 0.185;
    cd[1] = 1.52;
    invulnerable = Math.max(invulnerable, 0.34);
    tone(780, 85, 0.27, 0.27, 'triangle');
    ripple(hero, 2.2);
    hit(2.25, 1, true);
  } else if (i === 2) {
    magTime = 1.35;
    cd[2] = 5 - game.levels[1] * 0.55;
    tone(86, 690, 1.22, 0.16, 'triangle');
    tone(98, 770, 1.22, 0.12);
    ripple(hero, 9 + game.levels[1] * 1.8, light, 0.48);
  } else {
    if (game.energy < 100) {
      notify('超载充能  ' + game.energy + '%');
      return;
    }
    game.energy = 0;
    cd[3] = 1.2;
    ripple(hero, 10, yellow, 0.65);
    ripple(hero, 9, white, 0.46);
    burst(hero, 85, 10);
    hit(9, 7 + game.levels[0], true);
    quake = 0.49;
    impact = 0.09;
    tone(82, 24, 0.9, 0.69);
    chime(4);
  }
}
function hurt() {
  if (invulnerable > 0 || phase !== 'play') return;
  game.hp--;
  invulnerable = 1.46;
  quake = 0.36;
  combo = streak = 0;
  burst(hero, 16, 4, [orange, yellow]);
  tone(310, 64, 0.43, 0.35, 'sawtooth');
  updateHUD();
  if (game.hp <= 0) rescue();
}
function playerStep(dt) {
  for (let i = 0; i < 4; i++) cd[i] = Math.max(0, cd[i] - dt);
  invulnerable -= dt;
  magTime -= dt;
  streak -= dt;
  aimTimer -= dt;
  if (aimTimer <= 0 && !holding) manualAim = false;
  if (streak <= 0) combo = 0;
  const moving = V(
    +keys.has('KeyD') - keys.has('KeyA') + +keys.has('ArrowRight') - keys.has('ArrowLeft'),
    0,
    +keys.has('KeyS') - keys.has('KeyW') + +keys.has('ArrowDown') - keys.has('ArrowUp'),
  ).add(stick);
  if (moving.lengthSq() > 0.01) movingTo = false;
  if (movingTo) {
    moving.copy(target).sub(hero);
    moving.y = 0;
    if (moving.length() < 0.45) {
      movingTo = false;
      moving.setScalar(0);
    }
  }
  if (moving.length() > 0.1 && swing <= 0 && !manualAim && dash <= 0) aimAt(moving.x, moving.z);
  if (!tuning && (holding || keys.has('KeyJ'))) use(0);
  if (dash > 0) {
    dash -= dt;
    vel.copy(aim).multiplyScalar(25);
    burst(hero, 3, 3, [light, white]);
    if (dash <= 0) {
      hit(2.55, 2, true);
      vel.multiplyScalar(0.36);
    }
  } else vel.lerp(moving.normalize().multiplyScalar(7.8), 1 - Math.exp(-dt * 15));
  hero.addScaledVector(vel, dt);
  confine(hero, vel);
  hero.y = 0;
  let diff = Math.atan2(aim.x, aim.z) - pilot.rotation.y;
  pilot.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 22));
  if (swing > 0) {
    const old = swing;
    swing = Math.max(0, swing - dt);
    if (old > 0.235 && swing <= 0.235) {
      const p = hero.clone().addScaledVector(aim, 1.93);
      ripple(p, 2.25, 0xffe9a2, 0.26);
      burst(p, 9, 3, [white, light]);
      hit(3.47, 2 + game.levels[0]);
    }
  }
  if ((wakeTimer -= dt) <= 0) {
    wakeTimer = vel.length() > 1 ? 0.106 : 0.81;
    ripple(hero, vel.length() > 1 ? 1.44 : 1.1, white, 0.63, 0.5);
    if (magTime > 0) ripple(hero, 1, light, 0.36, 0.94, 6.85);
  }
  if (game.chapter >= 3 && game.chapter <= 4)
    for (const o of objects)
      if (o.k >= 7 && !o.belt && hero.distanceTo(o.p) < 1.28) {
        hurt();
        o.v.copy(o.p).sub(hero).normalize().multiplyScalar(13);
      }
  pilot.visible = invulnerable < 0 || Math.floor(invulnerable * 12) % 3 !== 1;
  swim = mix(swim, Math.min(vel.length() / 7, 1), 0.23);
  pose(playTime, swim, swing / 0.38, dash > 0 ? 1 : 0, false);
  bot.position.lerp(
    V(hero.x + 1.48, 2.86 + 0.19 * Math.sin(time * 3), hero.z + 0.83),
    1 - Math.exp(-dt * 5),
  );
  bot.rotation.y = -0.5 + 0.22 * Math.sin(time);
}
function wave(at, max, speed) {
  waves.push({ p: at.clone(), r: 0.6, max, speed, hit: false });
  tone(108, 405, 0.54, 0.18, 'triangle');
}
function dangerStep(dt) {
  hitBoss -= dt;
  if (sentinel.visible) {
    sentinel.position.y = 1.1 + 0.16 * Math.sin(time * 2);
    spokes.rotation.y += dt * (bossHP < 45 ? 2.6 : 1.15);
    eye.rotation.y = Math.atan2(hero.x - sentinel.position.x, hero.z - sentinel.position.z);
    if (hitBoss > 0) sentinel.scale.setScalar(1 + hitBoss * 0.48);
    else sentinel.scale.setScalar(1);
    if ((bossTimer -= dt) < 0) {
      bossTimer = bossHP < 45 ? 2.45 : 3.6;
      bossPhase++;
      wave(sentinel.position, 28, bossHP < 45 ? 8.6 : 7);
      if (bossPhase % 2 === 0)
        for (let i = 0; i < 3; i++) {
          const a = (i * TAU) / 3 + time;
          add(8, Math.sin(a) * 6, -3 + Math.cos(a) * 6);
        }
    }
    const away = hero.clone().sub(sentinel.position);
    away.y = 0;
    if (away.length() < 2.86) hero.addScaledVector(away.normalize(), 2.86 - away.length());
  }
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.r += dt * w.speed;
    const d = Math.hypot(hero.x - w.p.x, hero.z - w.p.z);
    if (!w.hit && Math.abs(d - w.r) < 0.49) {
      w.hit = true;
      hurt();
      if (phase !== 'play') return;
    }
    if (w.r > w.max) waves.splice(i, 1);
  }
}
const waveMeshes = Array.from({ length: 8 }, () => {
  let m = new T.Mesh(
    new T.RingGeometry(0.953, 1, 80).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: 0xff4421, transparent: true, opacity: 0.89, side: T.DoubleSide }),
  );
  m.visible = false;
  scene.add(m);
  return m;
});
function positionCamera(dt) {
  const portrait = cam.aspect < 1;
  follow.lerp(hero.clone().addScaledVector(vel, 0.15), 1 - Math.exp(-dt * 6.7));
  const look = follow.clone();
  look.x = clamp(look.x, -15, 15);
  look.z = clamp(look.z - 1.75, -12, 14);
  const k = portrait ? Math.min(1.65, 1.02 / cam.aspect) : 1;
  const dist = game.chapter === 4 ? 1.22 : 1;
  cam.position.copy(look).add(V(0, 9.1 * k * dist, 14.45 * k * dist));
  if (prefs.shake && quake > 0)
    cam.position.add(V(rnd(-quake, quake), rnd(-quake, quake), rnd(-quake, quake)));
  cam.lookAt(look);
  cam.updateMatrixWorld();
  quake = Math.max(0, quake - dt * 1.7);
}
function clearInputs() {
  keys.clear();
  holding = manualAim = movingTo = false;
  stick.setScalar(0);
  $('pad').firstElementChild.style.transform = '';
  holdId = null;
}
const ray = new T.Raycaster(),
  floor = new T.Plane(V(0, 1, 0), 0);
function point(e) {
  ray.setFromCamera(
    new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2),
    cam,
  );
  return ray.ray.intersectPlane(floor, V());
}
$('sea').onpointerdown = (e) => {
  if (phase !== 'play') return;
  const p = point(e);
  if (!p) return;
  if (e.button === 2 || e.pointerType === 'touch') {
    target.copy(p);
    movingTo = true;
    ripple(p, 1.25, yellow);
    return;
  }
  manualAim = true;
  aimTimer = 0.42;
  aimAt(p.x - hero.x, p.z - hero.z);
  holding = true;
  strikeId = e.pointerId;
  use(0);
  $('sea').setPointerCapture(e.pointerId);
};
$('sea').onpointermove = (e) => {
  if (holding) {
    const p = point(e);
    if (p) {
      aimAt(p.x - hero.x, p.z - hero.z);
      manualAim = true;
      aimTimer = 0.34;
    }
  }
};
for (const event of ['pointerup', 'pointercancel'])
  addEventListener(event, (e) => {
    if (strikeId === e.pointerId) {
      holding = false;
      strikeId = null;
    }
  });
$('sea').oncontextmenu = (e) => e.preventDefault();
const pad = $('pad');
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  holdId = e.pointerId;
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (e.pointerId !== holdId) return;
  const r = pad.getBoundingClientRect();
  stick
    .set(e.clientX - r.x - r.width / 2, 0, e.clientY - r.y - r.height / 2)
    .clampLength(0, r.width * 0.36);
  pad.firstElementChild.style.transform = 'translate(' + stick.x + 'px,' + stick.z + 'px)';
  stick.normalize();
};
pad.onlostpointercapture = () => {
  stick.setScalar(0);
  holdId = null;
  pad.firstElementChild.style.transform = '';
};
