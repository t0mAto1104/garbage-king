'use strict';
const chapters = [
  '罐头里的潮声',
  '无人认领的明天',
  '把灯一盏盏叫醒',
  '暴雨撤回令',
  '海底的另一座城',
  '潮汐回收站',
];
const sites = [
  [
    [-10, 1, '浮标 01'],
    [9, -6, '浮标 02'],
    [2, 11, '浮标 03'],
  ],
  [
    [-11, -8, '西堤'],
    [12, 3, '水闸'],
    [-4, 12, '医院'],
  ],
  [
    [-12, 6, '电台'],
    [7, -10, '起重机'],
    [14, 11, '灯船'],
  ],
];
const scenes = {
  intro: [
    ['小破', '晚上好，七号。潮水退了四十厘米，你的仓库还剩一个屋顶。好消息是，屋顶上有台能开的机器。'],
    [
      '阿岚',
      '那场事故之后，我第一次把义肢接上神经接口。手指没有动，港口尽头那台四吨重的家伙，却向我挥了挥手。',
    ],
    ['小破', '欢迎接入七号打捞机。先把脚边的八件废品拆掉。那只红罐里，好像有人在敲门。'],
  ],
  first: [
    ['罐中录音', '“这里是东堤小学。水已经漫过二楼。今天是……明年六月十七日。”'],
    ['阿岚', '这是我小时候念书的地方。大堤十年前就建好了。小破，查一下这个罐子的出厂日期。'],
    ['小破', '明年。传送门把未来的垃圾，连同求救信号一起倒给了我们。海面有三只浮标还在发报，靠近它们。'],
  ],
  signal0: [
    ['童声', '“我们用汽水罐装信。老师说，铝不会被海水吃掉。收到的话，请敲两下。”'],
    ['阿岚', '我用铁锤轻轻敲了两下。耳机里突然爆出一片欢呼。'],
  ],
  signal1: [['老周', '“泵站没坏。是公司把电卖给了转运门。你去查配电柜，保险丝还在。”']],
  signal2: [['林医生', '“有人听见吗？医院还有十二台呼吸机。要是只能救一条线路，先送电来。”']],
  route: [
    ['小破', '一道电流只能先去一个地方。先接医院，医生能为七号加装护甲。先接泵站，老周能给锤头加压。'],
    ['阿岚', '另一条线路我会亲自修好。现在，第一根线接去哪里？'],
  ],
  hospital: [
    ['林医生', '接通了。那十二盏小绿灯，我一盏盏数过。你的护甲也上线了。去把三座中继站接起来吧。'],
  ],
  pump: [['老周', '泵开了！锤子的压力阀我也替你放开了。赶紧修好三座中继站，医院等着呢。']],
  relay0: [['老周', '西堤恢复供电。你听，那些鸟以前把窝搭在红绿灯上，现在又飞回来了。']],
  relay1: [['小破', '水闸启动。查到一条奇怪的工单，转运门把整座城都标成了“待回收资产”。']],
  relay2: [['林医生', '医院的备用电够用了。阿岚，你那双手的第一版控制程序，也是从这扇门里捡来的。']],
  storm: [
    ['小破', '有人从另一端下了撤回令。所有带未来编号的东西都要被收走。包括我。'],
    ['阿岚', '那就把你从库存里划掉。先拆掉六颗追踪雷，再去起重机旁找黑匣子。'],
    ['小破', '橙色的刺球会追人。它们怕锤子，也怕你开着四吨重的铁皮朝它们冲。'],
  ],
  blackbox: [
    ['黑匣子 · 录音', '“七号机已沉没。最后一位操作员，阿岚。她将自己的神经接口留给了回收站。”'],
    ['阿岚', '原来门那头的我，没能等到救援。小破，你从什么时候开始认识我的？'],
    ['小破', '从你第一次教我敲两下开始。我往回送了四千三百封信。今天，终于有人回信。'],
  ],
  boss: [
    ['调度系统', '回收对象已确认。编号 07。执行清场。'],
    ['小破', '它的红色脉冲会撕开装甲。迎着红圈冲刺，贴近机身敲碎它的外壳！'],
  ],
  ending: [
    ['小破', '调度系统停了。我可以把门封死，未来不会再淹过东堤。也可以把它变成一座双向码头。'],
    [
      '阿岚',
      '封门以后，我会留下那只最早的罐子。假如开门，我想先把那群孩子接过来，看看这里是怎么涨潮的。',
    ],
  ],
  sealed: [
    [
      '一年后 · 东堤',
      '六月十七日，晴。孩子们走过干燥的操场。那只红罐被放在窗台，长出两片嫩绿的薄荷叶。',
    ],
    ['小破', '下午三点零七分，风吹响罐子。我还是习惯敲两下。'],
  ],
  bridge: [
    [
      '一年后 · 双向码头',
      '六月十七日，两座东堤的孩子第一次见面。他们交换了汽水、旧课本，还有彼此不一样的明天。',
    ],
    ['小破', '第一批跨时空货物已登记。四十八张手绘明信片，一枚贝壳。回收价值，拒绝估算。'],
  ],
};
const upgrades = [
  ['液压锤', '伤害 +1 · 挥击更快', [42, 125, 260]],
  ['引潮线圈', '吸力范围扩大 · 冷却缩短', [58, 145, 295]],
  ['传送带', '供货速度 +38%', [48, 115, 240]],
  ['装甲舱', '耐久 +1 · 补满装甲', [65, 165, 355]],
  ['自动回收艇', '独立回收，每级 +9 / 4 秒', [110, 245, 420]],
];
const attacks = [
  ['hammer', '重击', 'J'],
  ['dash', '冲刺', '空格'],
  ['mag', '磁吸', 'E'],
  ['bolt', '超载', 'F'],
];
const maxHP = () => 6 + game.levels[3] + (game.decision === 'hospital' ? 2 : 0);
const price = (i) => upgrades[i][2][game.levels[i]];
const markers = [];
for (let i = 0; i < 3; i++) {
  let g = group(),
    pointer = group(g, 0, 3.23, 0);
  cyl(g, ink, 0, 0.29, 0, 1.16, 0.68);
  cyl(g, yellow, 0, 0.69, 0, 0.96, 0.34);
  cyl(g, ink, 0, 1, 0, 0.7, 0.52);
  cyl(g, light, 0, 1.56, 0, 0.28, 0.85, 8, 0, 0, 0.28, true);
  tor(g, white, 0, 0.13, 0, 2.24, 0.065, PI / 2, true);
  tor(g, teal, 0, 0.16, 0, 2.39, 0.046, PI / 2, true);
  cyl(pointer, yellow, 0, 0.28, 0, 0, 0.71, 4, 0, 0, 0.48, true);
  cyl(pointer, yellow, 0, -0.28, 0, 0.48, 0.56, 4, 0, 0, 0, true);
  bake(pointer);
  bake(g);
  halo(g, 0x24edff, 0, 1.5, 0, 3.6);
  g.visible = false;
  markers.push({ g, pointer });
}
const objectiveRing = new T.Mesh(
  new T.TorusGeometry(1.37, 0.047, 6, 48).rotateX(-PI / 2),
  new T.MeshBasicMaterial({ color: 0xffda45 }),
);
scene.add(objectiveRing);
objectiveRing.visible = false;
const arc = new T.Mesh(
  new T.RingGeometry(2.1, 3.32, 36, 1, 0.03, PI - 0.06).rotateX(-PI / 2),
  new T.MeshBasicMaterial({
    color: 0xffef9f,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  }),
);
scene.add(arc);
arc.visible = false;
const rainArray = new Float32Array(3 * 2 * 380);
for (let i = 0; i < rainArray.length; i += 6) {
  rainArray[i] = rnd(-24, 24);
  rainArray[i + 1] = rnd(0, 21);
  rainArray[i + 2] = rnd(-22, 22);
}
const rainGeo = new T.BufferGeometry();
rainGeo.setAttribute('position', new T.BufferAttribute(rainArray, 3));
const rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({ color: 0xc1fafa, transparent: true, opacity: 0.54 }),
);
scene.add(rain);
rain.visible = false;
rain.frustumCulled = false;
let page = 0,
  storyName = '',
  back = 'home',
  notifyTime = 0,
  saveTick = 0,
  activeSite = -1;
function notify(str, d = 2.3) {
  $('message').textContent = str;
  notifyTime = d;
}
function chapterLook() {
  const i = game.chapter;
  tuning = false;
  $('tuner').hidden = true;
  if (i !== 4) {
    bossShield = 0;
    bubble.visible = false;
    shieldPosts.forEach((m) => (m.visible = false));
  }
  climate([0, 1, 2, 3, 3, 4][i]);
  sentinel.visible = i === 4 && bossHP > 0;
  sentinel.position.set(0, 1.1, -3);
  rain.visible = i === 3;
  portal.visible = true;
  vortex.visible = game.end !== 'sealed';
  bridge.visible = game.end === 'bridge';
  garden.visible = game.end === 'sealed';
  beacons.forEach((m, j) => (m.visible = i > 2 || (i === 2 && game.flags.includes(j))));
  wheel.scale.setScalar(i === 4 ? 1.09 : 1);
  for (let j = 0; j < 3; j++) {
    const m = markers[j].g;
    const site = sites[i - 1]?.[j];
    m.visible = !!site && !game.flags.includes(j) && (i !== 3 || (game.progress >= 6 && j === 1));
    if (site) m.position.set(site[0], 0, site[1]);
  }
  updateHUD();
}
function updateHUD() {
  const c = game.chapter,
    p = game.progress;
  $('zone').textContent = '0' + (c + 1) + '　' + chapters[c];
  const [label, n, total] = [
    ['回收漂流物', p, 8],
    ['找回罐中信', game.flags.length, 3],
    ['修复中继站', game.flags.length, 3],
    p < 6 ? ['拆除追踪雷', p, 6] : ['打捞黑匣子', 0, 1],
    ['击破清场机', 100 - bossHP, 100],
    ['自由打捞', game.total, 0],
  ][c];
  $('task').innerHTML = label + '<b>' + Math.floor(n) + (total ? ' / ' + total : '') + '</b>';
  $('track').firstElementChild.style.width = (total ? (100 * n) / total : 100) + '%';
  $('shop').innerHTML = icon('nut') + game.coins + ' <b>改装</b>';
  $('hp').innerHTML = Array.from(
    { length: maxHP() },
    (_, i) => '<i class="' + (i < game.hp ? 'on' : '') + '"></i>',
  ).join('');
  $('fuel').firstElementChild.style.width = game.energy + '%';
  $('boss').hidden = !sentinel.visible;
  $('boss').firstElementChild.textContent = '清场机 · 归零';
  $('boss').querySelector('i').style.width = bossHP + '%';
}
function renderHUD(dt) {
  if ((notifyTime -= dt) <= 0) $('message').textContent = '';
  $('combo').textContent = combo >= 2 ? '×' + combo : '';
  let t = game.elapsed,
    desc = '';
  $('tuner').hidden = !tuning;
  if (tuning) $('tuner').querySelector('b').style.left = 50 + Math.sin(tuneTimer * 2.55) * 48 + '%';
  if (tuning) desc = '';
  else if (game.chapter === 2 && game.progress < 4)
    desc = '为下一座中继站回收 ' + (4 - game.progress) + ' 件材料';
  else if (activeSite >= 0)
    desc =
      '靠近信标　' + (game.chapter === 2 ? '修复' : '接收') + ' ' + Math.floor(shipTime * 100) + '%';
  else if (game.chapter === 0 && t < 8) desc = 'WASD 移动　·　按住 J 或鼠标左键挥锤';
  else if (t < 16 && game.chapter === 0) desc = 'E 磁吸　·　空格冲刺　·　F 超载';
  else if (game.energy >= 100 && game.chapter !== 4) desc = 'F　释放超载';
  else if (game.chapter === 4) desc = bossShield ? '击破两侧护盾桩' : '迎着红圈冲刺';
  if (matchMedia('(pointer:coarse)').matches) {
    if (t < 16 && game.chapter === 0) desc = '左侧移动　·　按住重击';
    else if (game.energy >= 100 && game.chapter !== 2 && game.chapter !== 4) desc = '超载就绪';
  }
  $('hint').hidden = !desc;
  $('hint').textContent = desc;
  const times = [0.435 - game.levels[0] * 0.027, 1.52, 5 - game.levels[1] * 0.55, 1.2];
  [...$('skills').children].forEach((b, i) => {
    const v = i === 3 ? 100 - game.energy : (cd[i] * 100) / times[i];
    b.style.setProperty('--cd', v + '%');
    b.querySelector('span').textContent =
      i === 3 && v > 0 ? game.energy + '%' : cd[i] > 0.4 ? cd[i].toFixed(1) + 's' : attacks[i][1];
  });
  const loc = $('locator');
  loc.hidden = !guide || activeSite >= 0 || hero.distanceTo(guide.p) < 2.6;
  if (guide) {
    const q = project(guide.p.clone().add(V(0, 2.4, 0)));
    if (guide.p.z > cam.position.z - 0.5) {
      q.y = innerHeight;
      q.x = innerWidth / 2 + (guide.p.x - hero.x) * 26;
    }
    loc.style.left = clamp(q.x, 65, innerWidth - 65) + 'px';
    loc.style.top = clamp(q.y, innerHeight * 0.17, innerHeight * 0.77) + 'px';
    loc.lastElementChild.textContent = guide.name + ' ' + Math.round(hero.distanceTo(guide.p)) + 'm';
  }
}
function onSalvage(k) {
  if (game.chapter === 0 && ++game.progress >= 8) {
    game.progress = 8;
    queueStory('first');
  } else if (game.chapter === 2) game.progress = Math.min(4, game.progress + 1);
  else if (game.chapter === 3 && k >= 7 && game.progress < 6) {
    game.progress++;
    if (game.progress === 6) {
      chapterLook();
      notify('黑匣子信号恢复');
    }
  }
}
function onBossDown() {
  queueStory('ending');
}
function queueStory(name) {
  if (!game.pending) game.pending = name;
}
let tuning = false,
  tuneTimer = 0,
  tuneCD = 0,
  bossShield = 0;
function tuneHit() {
  if (tuneCD > 0) return;
  tuneCD = 0.26;
  if (Math.abs(Math.sin(tuneTimer * 2.55)) < 0.34) {
    shipTime = 1.1;
    tuning = false;
    chime(3);
    ripple(hero, 4, light);
  } else {
    tone(142, 76, 0.15);
    notify('金色指针进入青色区域时重击', 1.4);
  }
}
function shieldUp(saved) {
  game.shield = true;
  bossShield = 0;
  shieldPosts.forEach((m, i) => {
    m.userData.hp = saved ? saved[i] : 9;
    m.visible = m.userData.hp > 0;
    if (m.visible) bossShield++;
  });
  bubble.visible = bossShield > 0;
  notify('核心锁定　·　击破两侧护盾桩', 3);
  tone(104, 442, 0.47);
}
function mission(dt) {
  tuneCD -= dt;
  guide = null;
  activeSite = -1;
  objectiveRing.visible = false;
  let d = Infinity;
  function locate(p, name) {
    let dist = hero.distanceTo(p);
    if (dist < d) {
      d = dist;
      guide = { p, name };
    }
  }
  for (let i = 0; i < 3; i++) {
    const m = markers[i];
    if (!m.g.visible) continue;
    m.pointer.position.y = 3.1 + Math.sin(time * 2.48 + i) * 0.25;
    m.pointer.rotation.y = time;
    let label = sites[game.chapter - 1][i][2];
    const r = hero.distanceTo(m.g.position);
    locate(m.g.position, game.chapter === 3 ? '黑匣子' : label);
    if (r < 2.42 && (game.chapter !== 2 || game.progress >= 4)) activeSite = i;
  }
  if (game.chapter === 3 && game.progress < 6) {
    for (const o of objects) if (o.k >= 7 && !o.belt) locate(o.p, '追踪雷');
    if (!guide) add(7, 8, -5);
    else {
      objectiveRing.position.copy(guide.p);
      objectiveRing.position.y = 0.14;
      objectiveRing.visible = true;
    }
  }
  if (game.chapter === 4 && sentinel.visible) {
    if (bossShield) {
      for (const m of shieldPosts) if (m.visible) locate(m.position, '护盾桩');
    } else if (hero.distanceTo(sentinel.position) > 8) locate(sentinel.position, '清场机');
  }
  if (activeSite < 0) {
    shipTime = 0;
    tuning = false;
    return;
  }
  if (game.chapter === 2 && shipTime < 1) {
    if (!tuning) {
      tuning = true;
      tuneTimer = -0.54;
      holding = false;
      tuneCD = 0.16;
    }
    tuneTimer += dt;
    return;
  }
  shipTime += dt * 1.28;
  if (shipTime >= 1) {
    let i = activeSite;
    shipTime = 0;
    game.flags.push(i);
    burst(markers[i].g.position, 52, 7);
    chime(4);
    if (game.chapter === 2) game.progress = 0;
    queueStory(game.chapter === 1 ? 'signal' + i : game.chapter === 2 ? 'relay' + i : 'blackbox');
    chapterLook();
  }
}
function setChapter(n) {
  game.chapter = n;
  game.flags = [];
  game.progress = 0;
  game.hp = maxHP();
  bossHP = 100;
  bossTimer = 3;
  game.boss = 100;
  if (n === 3)
    for (let i = 0; i < 8; i++) {
      let a = (i * PI) / 4;
      add(7, Math.sin(a) * 11, Math.cos(a) * 11);
    }
  chapterLook();
  chime(4);
  $('wipe').animate([{ opacity: 0.74 }, { opacity: 0 }], { duration: 640 });
}
let savedFacing = 0;
function cinema() {
  const low = cam.aspect < 1,
    lead = scenes[storyName][page][0] === '小破',
    side = lead ? 0.84 : -0.42;
  const center = V(hero.x + side, low ? 1.1 : 1.66, hero.z);
  const off = V(1.84 + Math.sin(time * 0.35) * 0.43, low ? 2.62 : 1.89, low ? 10.4 : 7.86);
  cam.position.copy(center).add(off);
  cam.lookAt(center);
  cam.updateMatrixWorld();
  bot.position.copy(hero).add(V(1.86, 3.31 + Math.sin(time * 2.3) * 0.16, 0.16));
  bot.rotation.y = -0.38;
  pilot.rotation.y = 0.14 + 0.06 * Math.sin(time);
  pose(time, 0, 0, 0, true);
  pilot.visible = true;
  prop.rotation.y = time * 29;
}
function cinematicVisibility(on) {
  for (const m of [...batches, shadows, relief]) m.visible = !on;
  for (const m of markers) if (on) m.g.visible = false;
  if (on) {
    objectiveRing.visible = false;
    sentinel.visible = false;
    beacons.forEach((m) => (m.visible = false));
  }
}
function story(name) {
  cinematicVisibility(true);
  savedFacing = pilot.rotation.y;
  $('floats').replaceChildren();
  $('message').textContent = '';
  notifyTime = 0;
  clearInputs();
  phase = 'story';
  $('gearBtn').hidden = true;
  page = 0;
  storyName = game.pending = name;
  if (!game.records.includes(name)) game.records.push(name);
  $('hud').hidden = true;
  $('dialog').hidden = false;
  drawPage();
  save();
}
function drawPage() {
  const [who, line] = scenes[storyName][page],
    last = page === scenes[storyName].length - 1,
    choose = last && ['route', 'ending'].includes(storyName);
  $('dialog').innerHTML = '<strong>' + who + '</strong><p>' + line + '</p><div class="actions"></div>';
  const actions = $('dialog').lastElementChild;
  function option(label, fn, alt = false) {
    let b = document.createElement('button');
    b.className = 'choice' + (alt ? ' alt' : '');
    b.textContent = label;
    b.onclick = fn;
    actions.append(b);
  }
  if (choose) {
    let path = storyName === 'route';
    option(path ? '先接医院' : '封存传送门', () => finishPage(path ? 'hospital' : 'sealed'), true);
    option(path ? '先接泵站' : '建双向码头', () => finishPage(path ? 'pump' : 'bridge'));
  } else {
    if (!last)
      option(
        '跳过',
        () => {
          page = scenes[storyName].length - 1;
          if (['route', 'ending'].includes(storyName)) drawPage();
          else finishPage();
        },
        true,
      );
    option(last ? (storyName === 'intro' ? '出港' : '继续') : '下一句  ›', advance);
  }
  tone(560, 778, 0.085, 0.067);
}
function advance() {
  if (phase !== 'story') return;
  if (page < scenes[storyName].length - 1) {
    page++;
    drawPage();
  } else if (!['route', 'ending'].includes(storyName)) finishPage();
}
function finishPage(choice) {
  cinematicVisibility(false);
  chapterLook();
  pilot.rotation.y = savedFacing;
  positionCamera(1);
  drawCargo();
  $('message').textContent = '';
  notifyTime = 0;
  const id = storyName;
  $('gearBtn').hidden = false;
  game.pending = '';
  $('dialog').hidden = true;
  phase = 'play';
  $('hud').hidden = false;
  activeSite = -1;
  shipTime = 0;
  guide = null;
  if (id === 'first') setChapter(1);
  if (id.startsWith('signal') && game.flags.length === 3) return story('route');
  if (id === 'route') {
    game.decision = choice;
    if (choice === 'pump') {
      game.levels[0] = Math.min(3, game.levels[0] + 1);
      game.coins += 42;
    }
    setChapter(2);
    return story(choice);
  }
  if (id.startsWith('relay') && game.flags.length === 3) {
    setChapter(3);
    return story('storm');
  }
  if (id === 'blackbox') return story('boss');
  if (id === 'boss') {
    hero.set(0, 0, 7);
    follow.copy(hero);
    vel.setScalar(0);
    setChapter(4);
    positionCamera(1);
  }
  if (id === 'ending') {
    game.end = choice;
    setChapter(5);
    hero.set(0, 0, 1);
    follow.copy(hero);
    return story(choice);
  }
  if (id === 'sealed' || id === 'bridge') {
    save();
    return credits();
  }
  updateHUD();
  save();
}
function credits() {
  modal(
    '<h2>' +
      (game.end === 'sealed' ? '结局 · 薄荷的夏天' : '结局 · 往返信笺') +
      '</h2><p>打捞 ' +
      game.total +
      ' 件　·　航行 ' +
      Math.floor(game.elapsed / 60) +
      ' 分 ' +
      Math.floor(game.elapsed % 60) +
      ' 秒</p><p>七号和小破将继续值守。你可以回到港口，或在航海日志中重读这段航程。</p><button class="primary" id="free">自由打捞</button>',
  );
  $('free').onclick = resume;
  chime(4);
}
function rescue() {
  game.hp = maxHP();
  hero.set(0, 0, 12);
  vel.setScalar(0);
  invulnerable = 3;
  waves.length = 0;
  bossTimer = 3;
  game.energy = Math.max(50, game.energy);
  save();
  modal(
    '<h2>小破把你捞了起来</h2><p>“下次记得，红圈到了脚边再冲。”</p><p>装甲已修复。打捞进度与清场机损伤已保留。</p><button id="retry" class="primary">重新下水</button>',
    false,
  );
  $('retry').onclick = resume;
}
function modal(html, close = true) {
  if (phase !== 'sheet') back = phase;
  phase = 'sheet';
  clearInputs();
  $('sheet').hidden = false;
  $('sheet').innerHTML =
    '<article>' +
    (close ? '<button class="x" aria-label="关闭">' + icon('close') + '</button>' : '') +
    html +
    '</article>';
  if (close) $('sheet').querySelector('.x').onclick = resume;
}
function resume() {
  $('sheet').hidden = true;
  phase = back;
  clearInputs();
  if (phase === 'play') {
    updateHUD();
    save();
  }
}
function row(title, desc, right, id) {
  return (
    '<button class="row" id="' +
    id +
    '"><span>' +
    title +
    (desc ? '<small>' + desc + '</small>' : '') +
    '</span><b>' +
    right +
    '</b></button>'
  );
}
function workshop() {
  modal(
    '<h2>改装坞　⚙ ' +
      game.coins +
      '</h2>' +
      upgrades
        .map(([name, desc], i) =>
          row(name + '　' + game.levels[i] + '/3', desc, price(i) ?? '已满', 'buy' + i),
        )
        .join('') +
      '<button id="launch" class="primary">返航</button>',
  );
  upgrades.forEach((u, i) => {
    let b = $('buy' + i);
    b.disabled = price(i) == null || game.coins < price(i);
    b.onclick = () => {
      const cost = price(i);
      if (cost == null || game.coins < cost) return;
      game.coins -= cost;
      game.levels[i]++;
      if (i === 3) game.hp = maxHP();
      chime(3);
      updateHUD();
      save();
      workshop();
    };
  });
  $('launch').onclick = resume;
}
function journal() {
  const records = stored?.records ?? [];
  modal(
    '<h2>航海日志</h2>' +
      (records.length
        ? records
            .map((id, i) =>
              row(
                String(i + 1).padStart(2, '0') + '　' + scenes[id][0][0],
                scenes[id][0][1].slice(0, 17) + '…',
                '›',
                'log' + i,
              ),
            )
            .join('')
        : '<p>第一封信还漂在海上。出港后，收到的录音会保存在这里。</p>') +
      '<button id="done" class="primary">返回</button>',
  );
  records.forEach(
    (id, i) =>
      ($('log' + i).onclick = () => {
        modal(
          '<h2>录音 ' +
            (i + 1) +
            '</h2>' +
            scenes[id]
              .map(([name, line]) => '<p><strong>' + name + '</strong><br>' + line + '</p>')
              .join('') +
            '<button class="primary" id="logs">全部记录</button>',
        );
        $('logs').onclick = journal;
      }),
  );
  $('done').onclick = resume;
}
function preferences() {
  const playing = phase === 'play' || (phase === 'sheet' && back === 'play');
  modal(
    '<h2>' +
      (playing ? '暂停' : '设置') +
      '</h2>' +
      row('背景音乐', '', prefs.music ? '开' : '关', 'music') +
      row('镜头震动', '', prefs.shake ? '开' : '关', 'shake') +
      row('航海日志', '', '›', 'log') +
      row('操作方式', '', '›', 'control') +
      (playing ? row('保存并回港', '', '›', 'homeBtn') : '') +
      (stored ? row('重新开始', '', '›', 'reset') : '') +
      '<button class="primary" id="return">' +
      (playing ? '继续航行' : '返回') +
      '</button>',
  );
  for (let k of ['music', 'shake'])
    $(k).onclick = () => {
      prefs[k] = !prefs[k];
      write(configKey, prefs);
      preferences();
    };
  $('return').onclick = resume;
  $('log').onclick = journal;
  $('control').onclick = () => {
    modal(
      '<h2>操作方式</h2><p>WASD / 方向键移动，右键点地移动。按住左键朝指针挥锤，或按住 J 自动朝向附近目标。</p><p>空格冲刺并短暂无敌，E 吸附，F 消耗满格能量超载。B 改装，Esc 暂停。靠近发光浮标停留即可接入。</p><p>触屏使用左侧摇杆和右侧技能键。按住重击可以连续挥锤。</p><button class="primary" id="controlsBack">返回</button>',
    );
    $('controlsBack').onclick = preferences;
  };
  if (playing)
    $('homeBtn').onclick = () => {
      save();
      showHome();
    };
  if (stored)
    $('reset').onclick = () => {
      modal(
        '<h2>重新开始航程？</h2><p>当前浏览器里的航程和日志会被清空。</p><div class="actions"><button id="keep" class="choice alt">取消</button><button id="erase" class="choice">确认重开</button></div>',
      );
      $('keep').onclick = preferences;
      $('erase').onclick = () => {
        stored = null;
        start();
      };
    };
}
function showHome() {
  $('gearBtn').hidden = false;
  active = false;
  phase = 'home';
  canopy.visible = coils.visible = bubble.visible = ferry.visible = false;
  hammer.scale.setScalar(1);
  shieldPosts.forEach((m) => (m.visible = false));
  clearInputs();
  $('sheet').hidden = $('dialog').hidden = $('hud').hidden = true;
  $('home').hidden = false;
  $('gearBtn').innerHTML = icon('gear');
  $('playBtn').querySelector('span').textContent = stored ? '继续航程' : '开始冒险';
  garden.visible = bridge.visible = false;
  beacons.forEach((m) => (m.visible = false));
  harbor.visible = raft.visible = pilot.visible = portal.visible = vortex.visible = true;
  sentinel.visible = rain.visible = arc.visible = objectiveRing.visible = false;
  markers.forEach((m) => (m.g.visible = false));
  waveMeshes.forEach((m) => (m.visible = false));
  effects.length = 0;
  circles.forEach((m) => (m.visible = false));
  objects = [];
  drawCargo();
  climate(0);
  titleShot(time);
}
function start() {
  $('message').textContent = '';
  notifyTime = 0;
  impact = quake = autoTimer = swim = 0;
  aim.set(0, 0, -1);
  wake();
  $('gearBtn').hidden = false;
  clearInputs();
  active = true;
  game = stored || fresh();
  phase = 'play';
  waves = [];
  bossShield = 0;
  shieldPosts.forEach((m) => (m.visible = false));
  shipTime = 0;
  guide = null;
  activeSite = -1;
  harbor.visible = raft.visible = false;
  $('home').hidden = $('dialog').hidden = $('sheet').hidden = true;
  $('hud').hidden = false;
  $('gearBtn').innerHTML = icon('pause');
  loadField();
  bot.position.copy(hero).add(V(1.48, 2.8, 0.8));
  pilot.visible = true;
  positionCamera(1);
  chime(3);
  save();
  if (game.pending) story(game.pending);
}
function soundButton() {
  $('soundBtn').innerHTML = icon(prefs.mute ? 'off' : 'sound');
  if (master) master.gain.value = prefs.mute ? 0 : 0.39;
}
$('soundBtn').onclick = () => {
  wake();
  prefs.mute = !prefs.mute;
  write(configKey, prefs);
  soundButton();
  chime();
};
$('gearBtn').onclick = () => {
  if (phase === 'story') return;
  preferences();
};
$('logBtn').onclick = journal;
$('playBtn').onclick = start;
$('shop').onclick = workshop;
attacks.forEach(([sym, name, k], i) => {
  const b = document.createElement('button');
  b.innerHTML = icon(sym) + '<span>' + name + '</span><kbd>' + k + '</kbd>';
  b.setAttribute('aria-label', name);
  b.onpointerdown = (e) => {
    e.preventDefault();
    if (i === 0) {
      manualAim = false;
      holding = true;
      strikeId = e.pointerId;
    }
    use(i);
  };
  b.onclick = (e) => {
    if (e.detail === 0) use(i);
  };
  $('skills').append(b);
});
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Escape') {
    if (phase === 'sheet') resume();
    else if (phase === 'play') preferences();
    return;
  }
  if (phase === 'story') {
    if (['Space', 'Enter'].includes(e.code) && !$('dialog').contains(document.activeElement)) {
      e.preventDefault();
      advance();
    }
    return;
  }
  if (phase !== 'play') return;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'KeyB') workshop();
  let i = ['KeyJ', 'Space', 'KeyE', 'KeyF'].indexOf(e.code);
  if (i >= 0) {
    if (!i) manualAim = false;
    use(i);
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => {
  clearInputs();
  if (phase === 'play') {
    save();
    preferences();
  }
});
addEventListener('pagehide', save);
function step(dt) {
  playTime += dt;
  game.elapsed += dt;
  beat(playTime);
  playerStep(dt);
  cargoStep(dt);
  dangerStep(dt);
  mission(dt);
  if (game.pending && phase === 'play') story(game.pending);
  if ((saveTick += dt) > 3) {
    saveTick = 0;
    save();
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - clock) / 1000, 0, 0.1);
  clock = now;
  if (phase !== 'sheet') time += dt;
  if (!active) {
    titleShot(time);
  } else {
    if (phase === 'play') {
      if (impact > 0) impact -= dt;
      else {
        accumulator = Math.min(accumulator + dt, 0.125);
        while (accumulator >= 1 / 60 && phase === 'play') {
          step(1 / 60);
          accumulator -= 1 / 60;
        }
      }
      positionCamera(dt);
      renderHUD(dt);
      drawCargo();
    } else if (phase === 'story') {
      arc.visible = false;
      cinema();
    }
    bubble.visible = bossShield > 0;
    bubble.rotation.y = time * 0.26;
    ferry.visible = game.levels[4] > 0;
    ferry.position.set(
      -6 + Math.sin(time * 0.38) * 5,
      0.08 * Math.sin(time * 3),
      -8 + Math.cos(time * 0.38) * 3,
    );
    ferry.rotation.y = time * 0.38 + PI / 2;
    canopy.visible = game.levels[3] > 0 || game.decision === 'hospital';
    coils.visible = game.levels[0] > 0;
    hammer.scale.setScalar(1 + 0.075 * game.levels[0]);
    if (rain.visible && phase === 'play') {
      for (let i = 0; i < rainArray.length; i += 6) {
        rainArray[i + 1] -= dt * 21;
        if (rainArray[i + 1] < 0) rainArray[i + 1] = 20;
        rainArray[i + 3] = rainArray[i] + 0.22;
        rainArray[i + 4] = rainArray[i + 1] + 0.79;
        rainArray[i + 5] = rainArray[i + 2];
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
    waveMeshes.forEach((m, i) => {
      let w = waves[i];
      m.visible = !!w && phase !== 'story';
      if (w) {
        m.position.set(w.p.x, 0.21, w.p.z);
        m.scale.setScalar(w.r);
      }
    });
    arc.visible = phase === 'play' && swing > 0.08 && swing < 0.32;
    if (arc.visible) {
      arc.position.copy(hero);
      arc.position.y = 0.34;
      arc.rotation.y = pilot.rotation.y + PI;
      arc.material.opacity = 0.7 * Math.sin(((swing - 0.08) / 0.24) * PI);
    }
  }
  if (phase !== 'sheet') {
    fx(dt);
    seascape(time);
  }
  renderer.render(scene, cam);
}
if (
  stored &&
  (!stored.records.every((id) => Object.hasOwn(scenes, id)) ||
    (stored.pending && !Object.hasOwn(scenes, stored.pending)))
)
  stored = null;
let accumulator = 0;
soundButton();
showHome();
requestAnimationFrame(frame);
