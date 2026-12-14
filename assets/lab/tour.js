import * as T from './vendor/three.module.min.js';
import { scene, lighting, batch, motion } from './graphics.js';
import { buildRoom } from './room.js';
import { buildBenches, places, disks } from './benches.js';

const $ = (id) => document.getElementById(id);
const canvas = $('world'),
  directory = $('directory'),
  file = $('file'),
  prompt = $('inspect');
const player = { x: 0, z: 6.12, yaw: 0, pitch: -0.086 };
const entrance = { ...player };
const visited = new Set(),
  found = new Set(),
  held = new Set();
const camera = new T.PerspectiveCamera(63, 1, 0.045, 45);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer,
  target,
  drag,
  sound,
  step = 0,
  ready = false,
  elapsed = 0;

function exit() {
  if (window.parent !== window) parent.postMessage('lab-close', location.origin);
  else location.href = $('exit').href;
}
if (parent !== window) {
  $('exit').onclick = (e) => {
    e.preventDefault();
    exit();
  };
  $('expand').hidden = false;
  $('expand').onclick = () => {
    parent.postMessage('lab-expand', location.origin);
    const btn = $('expand');
    btn.title = btn.title === 'Maximize window' ? 'Restore window' : 'Maximize window';
    btn.setAttribute('aria-label', btn.title);
  };
}

function tone(hz, volume = 0.04, length = 0.09) {
  if (!sound || sound.state !== 'running') return;
  const osc = sound.createOscillator(),
    gain = sound.createGain();
  osc.frequency.value = hz;
  osc.type = 'triangle';
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + length);
  osc.connect(gain).connect(sound.destination);
  osc.start();
  osc.stop(sound.currentTime + length);
}
$('sound').onclick = async () => {
  if (!sound) sound = new AudioContext();
  if ($('sound').getAttribute('aria-pressed') === 'true') await sound.suspend();
  else await sound.resume();
  const on = sound.state === 'running';
  $('sound').textContent = on ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', String(on));
  tone(730);
  canvas.focus();
};

function pause() {
  held.clear();
  drag = null;
}
function showMap() {
  pause();
  drawMap($('plan'), true);
  directory.showModal();
  tone(440);
}
$('map').onclick = $('radar').onclick = showMap;
$('reset').onclick = () => {
  Object.assign(player, entrance);
  directory.close();
};
for (const dialog of [file, directory]) {
  dialog.querySelector('header button').onclick = () => dialog.close();
  dialog.onclose = () => {
    if (dialog === file) file.querySelector('.scroll').replaceChildren();
    canvas.focus();
  };
}
$('back').onclick = () => file.close();
function openFile(p) {
  pause();
  if (directory.open) directory.close();
  const body = file.querySelector('.scroll');
  body.replaceChildren();
  const title = file.querySelector('header span');
  if (p.note) {
    found.add(p);
    $('finds').textContent = found.size;
    title.textContent = 'A:\\' + p.title;
    const h = document.createElement('h1'),
      text = document.createElement('p');
    h.textContent = 'Recovered notes · ' + p.title;
    text.textContent = p.note;
    const source = places.find((b) => b.id === p.id);
    const link = source.row.querySelector('template').content.querySelector('a').cloneNode(true);
    link.textContent = 'Read the project behind this idea ↗';
    body.append(h, text, link);
    if (found.size === disks.length) {
      const all = document.createElement('p');
      all.textContent = 'All three disks recovered. You found every future experiment!';
      body.append(all);
    }
    tone(1120, 0.07, 0.3);
  } else {
    title.textContent = 'Bench ' + p.number + '  /  ' + p.title;
    body.append(p.row.querySelector('template').content.cloneNode(true));
    if (p.id !== 'archive') {
      visited.add(p);
      $('visits').textContent = visited.size;
      p.row.querySelector('.read').classList.add('seen');
      const toggle = body.querySelector('.toggle');
      const [first, second] = body.querySelector('.media').children;
      toggle.onclick = () => {
        first.pause?.();
        first.hidden = !first.hidden;
        second.hidden = !second.hidden;
        toggle.textContent = first.hidden ? 'Show original' : 'Show second figure';
      };
    }
    tone(660);
  }
  file.showModal();
  body.scrollTop = 0;
}
function visit(p) {
  const distance = camera.aspect < 0.8 ? 2.94 : 2.78;
  player.x = p.x + Math.sin(p.yaw) * distance;
  player.z = p.z + Math.cos(p.yaw) * distance;
  player.yaw = p.yaw;
  player.pitch = p.id === 'peek-printer-cfd' ? 0.018 : -0.065;
  directory.close();
  canvas.focus();
}

for (const p of places) {
  p.title = p.row.dataset.label;
  p.row.querySelector('.go').onclick = () => visit(p);
  p.row.querySelector('.read').onclick = () => openFile(p);
}
$('total-projects').textContent = places.filter((p) => p.id !== 'archive').length;
$('total-disks').textContent = disks.length;

// Invert the floor-plan transform and use the same footprint as walking.
function mapBench(e) {
  const rect = $('plan').getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 15 - 7.5;
  const z = ((e.clientY - rect.top) / rect.height) * 17 - 8.5;
  return places.find((p) => insideBench(p, x, z));
}
$('plan').onpointermove = (e) => ($('plan').style.cursor = mapBench(e) ? 'pointer' : 'default');
$('plan').onclick = (e) => {
  const p = mapBench(e);
  if (p) visit(p);
};

function drawMap(el, large) {
  const ctx = el.getContext('2d');
  ctx.setTransform(el.width / 15, 0, 0, el.height / 17, el.width / 2, el.height / 2);
  ctx.clearRect(-8, -9, 16, 18);
  ctx.strokeStyle = '#9cb6c7';
  ctx.lineWidth = 0.12;
  ctx.strokeRect(-7, -8, 14, 16);
  for (const p of places) {
    ctx.save();
    ctx.translate(p.x, p.z);
    ctx.rotate(-p.yaw);
    ctx.fillStyle = visited.has(p) ? '#54dfb0' : '#9ebad5';
    ctx.fillRect(-1.52, -0.8, 3.04, 1.6);
    ctx.rotate(p.yaw);
    ctx.font = 'bold ' + (large ? 0.83 : 1.2) + 'px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#031623';
    ctx.fillText(large ? p.number : p.number.slice(-1), 0, large ? 0.3 : 0.38);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(player.x, player.z);
  ctx.rotate(-player.yaw);
  ctx.fillStyle = '#ffcd37';
  ctx.beginPath();
  ctx.moveTo(0, -0.82);
  ctx.lineTo(0.57, 0.58);
  ctx.lineTo(0, 0.31);
  ctx.lineTo(-0.57, 0.58);
  ctx.fill();
  ctx.restore();
}

// Local bench axes keep collisions tight around angled tables.
function insideBench(p, x, z) {
  const dx = x - p.x,
    dz = z - p.z,
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  return Math.abs(dx * c - dz * s) < 1.72 && Math.abs(dx * s + dz * c) < 0.96;
}
function blocked(x, z) {
  if (Math.abs(x) > 6.57 || Math.abs(z) > 7.57) return true;
  if (Math.abs(x) > 5.64 && (Math.abs(z) < 0.96 || z < -6.38)) return true;
  if (z > 7 && (Math.abs(x) > 4.39 || Math.abs(x - 3.2) < 1)) return true;
  return places.some((p) => insideBench(p, x, z));
}
function move(dt) {
  const key = (k) => (held.has(k) ? 1 : 0);
  player.yaw += (key('ArrowLeft') - key('ArrowRight')) * dt * 1.91;
  player.pitch = T.MathUtils.clamp(player.pitch + (key('ArrowUp') - key('ArrowDown')) * dt * 1.26, -1.23, 1.14);
  const forward = key('KeyW') - key('KeyS'),
    right = key('KeyD') - key('KeyA');
  const stride = (dt * 3.1) / Math.max(1, Math.hypot(forward, right));
  const c = Math.cos(player.yaw),
    s = Math.sin(player.yaw);
  const dx = (right * c - forward * s) * stride,
    dz = (-forward * c - right * s) * stride;
  const oldX = player.x,
    oldZ = player.z;
  if (!blocked(player.x + dx, player.z)) player.x += dx;
  if (!blocked(player.x, player.z + dz)) player.z += dz;
  const distance = Math.hypot(player.x - oldX, player.z - oldZ);
  if (Math.floor(step + distance) > Math.floor(step)) tone(110, 0.066, 0.14);
  step += distance;
  camera.position.set(player.x, 1.67 + (reduced ? 0 : 0.023 * Math.sin(step * Math.PI * 2)), player.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
}

const ray = new T.Raycaster();
const items = [...disks, ...places];
for (const p of items) {
  const index = Number(p.number);
  const height = [0, 2, 3, 2.87, 2.3, 2.93, 1.84, 2.71, 2.3][index] || 2.65;
  p.bounds = p.note
    ? new T.Box3(new T.Vector3(-0.25, 1.1, -0.2), new T.Vector3(0.25, 1.68, 0.2))
    : new T.Box3(new T.Vector3(-1.49, 0, -0.73), new T.Vector3(1.49, height, 0.73));
  p.inverse = new T.Matrix4().makeRotationY(p.yaw).setPosition(p.x, 0, p.z).invert();
}
function pick(x = 0, y = 0) {
  ray.setFromCamera({ x, y }, camera);
  let best = Infinity,
    hit = null;
  for (const p of items) {
    const local = ray.ray.clone().applyMatrix4(p.inverse);
    const point = local.intersectBox(p.bounds, new T.Vector3());
    if (!point) continue;
    const dist = point.distanceTo(local.origin);
    if (dist < best) {
      best = dist;
      hit = p;
    }
  }
  return hit;
}
function nearby() {
  let best = Infinity,
    focus = null;
  const aim = pick();
  for (const p of items) {
    const dx = p.x - player.x,
      dz = p.z - player.z,
      dist = Math.hypot(dx, dz);
    const angle = (-dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw)) / dist;
    if (dist > (p.note ? 2.13 : 2.98) || (angle < 0.63 && p !== aim)) continue;
    const score = dist - angle - (p === aim ? 2 : 0) - (p.note ? 1 : 0);
    if (score < best) {
      best = score;
      focus = p;
    }
  }
  if (focus === target) return;
  target = focus;
  prompt.hidden = !target;
  const prefix = matchMedia('(pointer: coarse)').matches ? 'Inspect · ' : '[E] ';
  prompt.textContent = target ? prefix + (target.note ? 'Floppy disk' : target.title) : '';
  $('status').textContent = target
    ? target.note
      ? 'Floppy disk · ' + target.title
      : 'Bench ' + target.number + ' · ' + target.title
    : 'Exploring lab';
}
prompt.onclick = () => {
  if (target) openFile(target);
};

const keys = ['KeyA', 'KeyS', 'KeyD', 'KeyW', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.code === 'Escape') {
    e.preventDefault();
    if (e.repeat) return;
    if (file.open) file.close();
    else if (directory.open) directory.close();
    else exit();
    return;
  }
  if (e.code === 'KeyM' && !e.repeat && !file.open) {
    if (directory.open) directory.close();
    else showMap();
    return;
  }
  if (!ready || directory.open || file.open) return;
  if (keys.includes(e.code)) {
    e.preventDefault();
    held.add(e.code);
  }
  if (!e.repeat && e.code === 'KeyE' && target) openFile(target);
});
window.addEventListener('keyup', (e) => held.delete(e.code));
window.addEventListener('blur', pause);
for (const btn of $('pad').children) {
  btn.onpointerdown = (e) => {
    btn.setPointerCapture(e.pointerId);
    held.add(btn.dataset.key);
  };
  btn.onlostpointercapture = () => held.delete(btn.dataset.key);
}
function pointer(e) {
  const rect = canvas.getBoundingClientRect();
  return pick((2 * (e.clientX - rect.left)) / rect.width - 1, 1 - (2 * (e.clientY - rect.top)) / rect.height);
}
canvas.onpointerdown = (e) => {
  if (!ready || drag || e.button !== 0) return;
  canvas.focus();
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: player.yaw, pitch: player.pitch, moved: false };
};
canvas.onpointermove = (e) => {
  if (!ready) return;
  if (!drag) {
    canvas.style.cursor = pointer(e) ? 'pointer' : 'grab';
    return;
  }
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 4) drag.moved = true;
  if (!drag.moved) return;
  canvas.style.cursor = 'grabbing';
  player.yaw = drag.yaw - (dx * 3.8) / Math.min(820, canvas.clientWidth);
  player.pitch = T.MathUtils.clamp(drag.pitch - (dy * 2.5) / canvas.clientHeight, -1.23, 1.14);
};
canvas.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return;
  if (!drag.moved) {
    const hit = pointer(e);
    if (hit) openFile(hit);
  }
  drag = null;
  canvas.style.cursor = 'grab';
};
canvas.onlostpointercapture = () => (drag = null);

function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const scale = Math.min(1, 900 / w, 620 / h);
  renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
  camera.aspect = w / h;
  camera.fov = T.MathUtils.clamp(85 / camera.aspect, 61, 101);
  camera.updateProjectionMatrix();
}

let previous = 0;
function draw(time) {
  const dt = Math.min(0.07, (time - previous) / 1000);
  previous = time;
  if (!directory.open && !file.open && ready) {
    elapsed += dt;
    move(dt);
    nearby();
    if (!reduced) motion.forEach((fn) => fn(elapsed));
    renderer.render(scene, camera);
    drawMap($('radar').firstChild, false);
  }
  requestAnimationFrame(draw);
}
function fallback() {
  ready = false;
  pause();
  $('hint').textContent = '3D graphics are unavailable. Choose any project to read its file.';
  document
    .querySelectorAll('.go, #reset, #secrets, #radar, #pad, #plan, #sight, #inspect, .instructions, .touch-tip')
    .forEach((el) => (el.hidden = true));
  document.querySelector('.layout').style.display = 'block';
  $('loading').hidden = false;
  $('loading').textContent = 'Open Map & projects to browse the project files.';
  $('status').textContent = 'Project browser';
  if (!file.open && !directory.open) showMap();
}
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  lighting(renderer);
  buildRoom();
  buildBenches();
  batch();
  new ResizeObserver(resize).observe(canvas);
  resize();
  ready = true;
  $('radar').hidden = $('pad').hidden = $('sight').hidden = false;
  $('loading').hidden = true;
  $('status').textContent = 'Exploring lab';
  canvas.focus();
  canvas.addEventListener('webglcontextlost', fallback);
  draw(performance.now());
} catch (error) {
  console.warn('Lab startup failed', error);
  fallback();
}
