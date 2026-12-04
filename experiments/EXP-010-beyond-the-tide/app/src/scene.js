import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createWorld } from './world.js';
import { DreamAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const isTouch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio = new DreamAudio();

const chapters = [
  ['序 · 沉睡的海', '寻找一枚仍在呼吸的梦种', '醒梦岸'],
  ['Ⅰ · 生长', '沿着新生的桥，去寻找逆走的钟', '梦芽庭'],
  ['Ⅱ · 失重', '穿过浮石之间，聆听海另一侧的贝壳', '失重屿'],
  ['终 · 门的背面', '沿光桥向北，穿过梦境之门', '记忆滩'],
];
const discoveries = [
  ['Ⅰ · 生长', '树把根伸进星空，\n桥便从一句无声的回答里长出来。'],
  ['Ⅱ · 失重', '当钟不再报告时间，\n石头终于想起自己也曾是鸟。'],
  ['Ⅲ · 记忆', '鲸群游过没有水的天空。\n现在，门认出了你。'],
];
const relicNames = ['梦种', '逆时之钟', '记忆之贝'];
const relicKeys = ['growth', 'gravity', 'memory'];

let renderer;
let composer;
let world;
let camera;
let scene;
let started = false;
let guideOpen = false;
let endingOpen = false;
let finished = false;
let locked = false;
let stage = 0;
let yaw = 0;
let pitch = -0.035;
let pulseAge = 99;
let pulseCooldown = 0;
let elapsed = 0;
let lastWhisper = 0;
let toastTimer = 0;
let whisperTimer = 0;
let currentRelic = -1;
let distanceVisible = 0;
let footstepTime = 0;
let fps = 60;
let firstFrame = true;
const desired = { growth: 0, gravity: 0, memory: 0, open: 0, dawn: 0 };
const player = new THREE.Vector3(0, 2.3, 20);
const pulseOrigin = new THREE.Vector3(0, 0, 20);
const keys = Object.create(null);
const joystick = new THREE.Vector2();
const clock = new THREE.Clock();

function showToast(text, duration = 2300) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), duration);
}

function showWhisper(title, text, duration = 6200) {
  $('#whisper-title').textContent = title;
  $('#whisper-text').textContent = text;
  $('#whisper').classList.add('visible');
  lastWhisper = elapsed;
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => $('#whisper').classList.remove('visible'), duration);
}

function updateChapter() {
  $('#chapter').textContent = chapters[stage][0];
  $('#objective').textContent = chapters[stage][1];
  [...$('#progress').children].forEach((dot, index) => dot.classList.toggle('awake', index < stage));
  document.body.dataset.stage = String(stage);
}

function requestLookControl() {
  if (isTouch || guideOpen || endingOpen || !started) return;
  try {
    const result = renderer.domElement.requestPointerLock?.();
    if (result?.catch) result.catch(() => showToast('拖动画面环视；点击画面可锁定视角'));
  } catch {
    showToast('拖动画面环视；WASD 仍可自由行走');
  }
}

async function startExperience() {
  if (started) return;
  started = true;
  await audio.start();
  $('#intro').classList.add('leaving');
  $('#hud').classList.remove('is-hidden');
  if (isTouch) $('#mobile-controls').classList.remove('is-hidden');
  setTimeout(() => $('#intro').classList.add('is-hidden'), 850);
  player.set(0, (world.groundAt(0, 20, world.state) ?? 0.6) + 1.72, 20);
  yaw = 0;
  pitch = -0.04;
  updateChapter();
  showWhisper('醒梦岸', '你醒来时，海还没有名字。\n远处有什么，正在等你先开口。', 5600);
  requestLookControl();
}

function openGuide() {
  if (!started || endingOpen) return;
  guideOpen = true;
  $('#guide').classList.remove('is-hidden');
  $('#guide-title').textContent = '梦境暂歇。海会继续呼吸。';
  if (document.pointerLockElement) document.exitPointerLock();
  $('#resume').focus();
}

function closeGuide() {
  guideOpen = false;
  $('#guide').classList.add('is-hidden');
  clock.getDelta();
  requestLookControl();
}

function releasePulse() {
  if (!started || guideOpen || endingOpen || pulseCooldown > 0) return;
  pulseAge = 0;
  pulseCooldown = 0.85;
  pulseOrigin.copy(player);
  distanceVisible = 4;
  audio.pulse();
  $('#crosshair').classList.add('active');
  setTimeout(() => $('#crosshair').classList.remove('active'), 260);
  if (currentRelic < 0 && stage < 3) showToast('微光会指向下一个回应；留意海面扩散的涟漪', 1800);
}

function interact() {
  if (!started || guideOpen || endingOpen) return;
  if (currentRelic < 0) {
    if (finished) showToast('水面在你脚下变得坚实。梦已没有边界。');
    else showToast('再靠近一些，直到它认出你。');
    return;
  }
  const relic = world.relics[currentRelic];
  if (relic.awakened) {
    audio.pulse();
    showWhisper(`回响 · ${relicNames[currentRelic]}`, discoveries[currentRelic][1], 4200);
    return;
  }
  if (currentRelic !== stage) {
    audio.blocked();
    showToast('它还在另一种梦里沉睡。先唤醒前一处回应。');
    return;
  }
  const index = stage;
  relic.awakened = true;
  desired[relicKeys[index]] = 1;
  if (index === 2) desired.open = 1;
  stage += 1;
  updateChapter();
  showWhisper(...discoveries[index], 6800);
  audio.awaken(index);
  pulseAge = 0;
  pulseOrigin.copy(relic.position);
  pulseOrigin.y += 1;
  document.body.classList.add('world-responding');
  setTimeout(() => document.body.classList.remove('world-responding'), 900);
}

function finishDream() {
  if (finished) return;
  finished = true;
  endingOpen = true;
  desired.dawn = 1;
  $('#hud').classList.add('is-hidden');
  $('#mobile-controls').classList.add('is-hidden');
  if (document.pointerLockElement) document.exitPointerLock();
  audio.ending();
  setTimeout(() => {
    $('#ending').classList.remove('is-hidden');
    $('#stay').focus();
  }, reducedMotion ? 50 : 1050);
}

function stayInDream() {
  endingOpen = false;
  $('#ending').classList.add('is-hidden');
  $('#hud').classList.remove('is-hidden');
  if (isTouch) $('#mobile-controls').classList.remove('is-hidden');
  $('#chapter').textContent = '尾声 · 无岸之海';
  $('#objective').textContent = '梦已没有边界。水会托住你的脚步。';
  showWhisper('梦的背面', '现在，你可以走到任何一束光里。\n不必急着醒来。', 5600);
  requestLookControl();
}

function toggleSound() {
  const muted = audio.toggle();
  $('#sound').classList.toggle('muted', muted);
  $('#sound').setAttribute('aria-label', muted ? '开启声音' : '关闭声音');
  showToast(muted ? '声音已收起' : '声音已回到梦里', 1300);
}

function setupControls() {
  $('#enter').addEventListener('click', startExperience);
  $('#sound').addEventListener('click', toggleSound);
  $('#help-button').addEventListener('click', openGuide);
  $('#resume').addEventListener('click', closeGuide);
  $('#restart').addEventListener('click', () => location.reload());
  $('#again').addEventListener('click', () => location.reload());
  $('#stay').addEventListener('click', stayInDream);
  $('#pulse-touch').addEventListener('pointerdown', (event) => { event.preventDefault(); releasePulse(); });
  $('#interact-touch').addEventListener('pointerdown', (event) => { event.preventDefault(); interact(); });

  addEventListener('keydown', (event) => {
    keys[event.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code) && started) event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space') releasePulse();
    if (event.code === 'KeyE') interact();
    if (event.code === 'KeyM') toggleSound();
    if (event.code === 'KeyH') guideOpen ? closeGuide() : openGuide();
    if (event.code === 'Escape' && guideOpen) closeGuide();
  });
  addEventListener('keyup', (event) => { keys[event.code] = false; });
  addEventListener('blur', () => {
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    joystick.set(0, 0);
  });
  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === renderer.domElement;
    if (!locked && started && !isTouch && !guideOpen && !endingOpen) openGuide();
  });
  document.addEventListener('mousemove', (event) => {
    if (!locked || guideOpen || endingOpen) return;
    yaw -= event.movementX * 0.00175;
    pitch = THREE.MathUtils.clamp(pitch - event.movementY * 0.00155, -1.2, 1.2);
  });
  renderer.domElement.addEventListener('mousedown', (event) => {
    if (event.button !== 0 || !started || isTouch || guideOpen || endingOpen) return;
    if (locked) releasePulse();
    else requestLookControl();
  });

  let lookPointer = null;
  let lookX = 0;
  let lookY = 0;
  renderer.domElement.addEventListener('pointerdown', (event) => {
    if (!started || !isTouch || guideOpen || endingOpen) return;
    lookPointer = event.pointerId;
    lookX = event.clientX;
    lookY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);
  });
  renderer.domElement.addEventListener('pointermove', (event) => {
    if (event.pointerId !== lookPointer) return;
    yaw -= (event.clientX - lookX) * 0.0041;
    pitch = THREE.MathUtils.clamp(pitch - (event.clientY - lookY) * 0.0036, -1.15, 1.15);
    lookX = event.clientX;
    lookY = event.clientY;
  });
  const endLook = (event) => { if (event.pointerId === lookPointer) lookPointer = null; };
  renderer.domElement.addEventListener('pointerup', endLook);
  renderer.domElement.addEventListener('pointercancel', endLook);

  const pad = $('#joystick');
  const stick = $('#stick');
  let padPointer = null;
  function movePad(event) {
    const rect = pad.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    const radius = rect.width * 0.34;
    const length = Math.hypot(x, y) || 1;
    const scale = Math.min(1, radius / length);
    const sx = x * scale;
    const sy = y * scale;
    joystick.set(sx / radius, sy / radius);
    stick.style.transform = `translate(${sx}px, ${sy}px)`;
  }
  pad.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    padPointer = event.pointerId;
    pad.setPointerCapture(event.pointerId);
    movePad(event);
  });
  pad.addEventListener('pointermove', (event) => { if (event.pointerId === padPointer) movePad(event); });
  const resetPad = (event) => {
    if (event.pointerId !== padPointer) return;
    padPointer = null;
    joystick.set(0, 0);
    stick.style.transform = 'translate(0, 0)';
  };
  pad.addEventListener('pointerup', resetPad);
  pad.addEventListener('pointercancel', resetPad);
}

function nearestInteraction() {
  currentRelic = -1;
  let best = 5.1;
  world.relics.forEach((relic, index) => {
    const dx = player.x - relic.position.x;
    const dz = player.z - relic.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < best) {
      best = distance;
      currentRelic = index;
    }
  });
  const visible = currentRelic >= 0 && started && !guideOpen && !endingOpen;
  $('#interaction').classList.toggle('is-hidden', !visible);
  $('#crosshair').classList.toggle('active', visible);
  if (visible) {
    const relic = world.relics[currentRelic];
    $('#interaction-text').textContent = relic.awakened ? `聆听 · ${relicNames[currentRelic]} 的回响` : `触碰 · ${relicNames[currentRelic]}`;
  }
}

function updatePlayer(dt) {
  const active = started && !guideOpen && !endingOpen;
  let forward = active ? ((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joystick.y) : 0;
  let strafe = active ? ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joystick.x) : 0;
  const magnitude = Math.hypot(forward, strafe);
  if (magnitude > 1) { forward /= magnitude; strafe /= magnitude; }
  const moving = Math.hypot(forward, strafe) > 0.03;
  const speed = (keys.ShiftLeft || keys.ShiftRight ? 7.2 : 4.8) * (finished ? 1.12 : 1);
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const dx = (-sin * forward + cos * strafe) * speed * dt;
  const dz = (-cos * forward - sin * strafe) * speed * dt;
  if (moving) {
    let moved = false;
    const groundX = world.groundAt(player.x + dx, player.z, world.state);
    if (groundX !== null) { player.x += dx; moved = true; }
    const groundZ = world.groundAt(player.x, player.z + dz, world.state);
    if (groundZ !== null) { player.z += dz; moved = true; }
    if (!moved && (Math.abs(dx) + Math.abs(dz) > 0.005)) {
      if (elapsed - updatePlayer.lastBoundary > 3.2) {
        showToast(finished ? '光正在替你铺路。' : '梦在这里还没有路。试着唤醒附近的回应。', 1800);
        updatePlayer.lastBoundary = elapsed;
      }
    }
    footstepTime += dt * (keys.ShiftLeft ? 1.5 : 1);
  }
  const ground = world.groundAt(player.x, player.z, world.state);
  const groundY = ground === null ? player.y - 1.72 : ground;
  const bob = moving && !reducedMotion ? Math.sin(footstepTime * 9) * 0.026 : 0;
  player.y = THREE.MathUtils.lerp(player.y, groundY + 1.72 + bob, 1 - Math.exp(-dt * 12));
  camera.position.copy(player);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  camera.fov = THREE.MathUtils.lerp(camera.fov, keys.ShiftLeft && moving ? 58 : 55, 1 - Math.exp(-dt * 4));
  camera.updateProjectionMatrix();

  if (stage === 3 && !finished && world.state.open > 0.7 && player.z < -48.5 && Math.abs(player.x) < 5.6) finishDream();

  let place = '醒梦岸';
  if (finished) place = '无岸之海';
  else if (player.x < -31) place = '失重屿';
  else if (player.x > 31) place = '记忆滩';
  else if (player.z < -34) place = '梦境之门';
  else if (player.z < -6) place = '北岸浅滩';
  else if (player.x < -7) place = '梦芽庭';
  $('#place').textContent = place;
  distanceVisible = Math.max(0, distanceVisible - dt);
  if (distanceVisible > 0 && stage < 4) {
    const target = world.targetPositions[stage];
    const d = Math.round(Math.hypot(player.x - target.x, player.z - target.z));
    $('#distance').textContent = `${d} m 外的微光`;
  } else $('#distance').textContent = '';
}
updatePlayer.lastBoundary = -10;

function resize() {
  if (!renderer || !camera) return;
  const width = innerWidth;
  const height = innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  composer?.setSize(width, height);
}

function animate() {
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const dt = reducedMotion ? Math.min(rawDt, 1 / 30) : rawDt;
  elapsed += dt * (guideOpen ? 0.25 : 1);
  pulseAge += dt;
  pulseCooldown = Math.max(0, pulseCooldown - dt);
  fps = THREE.MathUtils.lerp(fps, 1 / Math.max(rawDt, 0.001), 0.04);

  if (!started) {
    const a = elapsed * 0.022;
    camera.position.set(15 + Math.sin(a) * 3, 8.5 + Math.sin(elapsed * 0.1) * 0.35, 28 + Math.cos(a) * 2);
    camera.lookAt(-2, 4, -13);
  } else updatePlayer(dt);

  world.update(elapsed, dt, desired, camera.position, pulseAge, pulseOrigin);
  if (started && !guideOpen && !endingOpen) nearestInteraction();
  renderer.info.reset();
  if (composer) composer.render(); else renderer.render(scene, camera);
  if (firstFrame) {
    firstFrame = false;
    window.__SCENE_READY__ = true;
    document.body.dataset.ready = 'true';
    $('#poster').style.display = 'none';
    $('#enter').disabled = false;
    $('#enter-label').textContent = '推开梦境';
  }
}

function diagnostics() {
  return {
    ready: window.__SCENE_READY__ === true,
    started, stage, finished, guideOpen, endingOpen, currentRelic, elapsed,
    position: { x: player.x, y: player.y, z: player.z },
    view: { yaw, pitch },
    desired: { ...desired },
    world: { ...world.state },
    fps: Math.round(fps),
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    mobile: isTouch,
    canvas: { width: renderer.domElement.width, height: renderer.domElement.height },
  };
}

function init() {
  try {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0e2126, 30, 140);
    camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.08, 280);
    renderer = new THREE.WebGLRenderer({ antialias: !isTouch, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? 1.25 : 1.65));
    renderer.setSize(innerWidth, innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.info.autoReset = false;
    $('#scene').appendChild(renderer.domElement);

    world = createWorld(scene);
    if (!isTouch && !reducedMotion) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.28, 0.45, 0.95);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }
    setupControls();
    addEventListener('resize', resize);
    renderer.setAnimationLoop(animate);

    window.__DREAM__ = {
      getState: diagnostics,
      start: startExperience,
      pulse: releasePulse,
      interact,
      find() { nearestInteraction(); return { currentRelic, positions: world.relics.map((relic) => ({ x: relic.position.x, z: relic.position.z })) }; },
      teleport(target) {
        const positions = {
          seed: [-11, 7.8], bell: [-44, -6.5], memory: [43, -18.5], gate: [0, -45.5], beyond: [0, -50.5], start: [0, 20],
        };
        const p = Array.isArray(target) ? target : (positions[target] || positions.start);
        player.x = p[0];
        player.z = p[1];
        const ground = world.groundAt(player.x, player.z, world.state);
        player.y = (ground ?? 0.5) + 1.72;
        camera.position.copy(player);
        return diagnostics();
      },
      look(nextYaw = 0, nextPitch = 0) { yaw = nextYaw; pitch = nextPitch; },
    };
  } catch (error) {
    console.error('Dream initialization failed:', error);
    $('#fatal').classList.remove('is-hidden');
    $('#enter').disabled = true;
  }
}

init();
