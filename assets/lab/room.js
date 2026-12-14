import {
  scene,
  group,
  box,
  face,
  flat,
  cyl,
  texture,
  label,
  lit,
  shadow,
  glow,
  ink,
  steel,
  navy,
  orange,
  gold,
  enamel,
  red,
} from './graphics.js';

const white = lit(0xfff6d6),
  dark = 0x33475a;
const both = [-1, 1];
let seed = 123;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function grain(c, w, h, n) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = rand() < 0.5 ? '#14223716' : '#ffedda19';
    c.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), 1, 1);
  }
}

const tile = texture(
  128,
  128,
  (c, w, h) => {
    c.fillStyle = '#424958';
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64)
      for (let y = 0; y < h; y += 64) {
        c.fillStyle = '#909699';
        c.fillRect(x + 1, y + 1, 63, 63);
        c.fillStyle = rand() < 0.5 ? '#747e85' : '#707980';
        c.fillRect(x + 2, y + 2, 62, 62);
      }
    grain(c, w, h, 6500);
  },
  false,
  8,
);

const brick = texture(512, 256, (c, w, h) => {
  c.fillStyle = '#c0b8a9';
  c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16)
    for (let x = -(y % 32); x < w; x += 32) {
      c.fillStyle = ['#ded8c8', '#ded9cd', '#e3dbc9'][Math.floor(rand() * 3)];
      c.fillRect(x, y, 31, 15);
    }
  c.fillStyle = '#345873';
  c.fillRect(0, 173, w, 83);
  c.fillStyle = '#e5a633';
  c.fillRect(0, 164, w, 6);
  grain(c, w, h, 27000);
  const falloff = c.createLinearGradient(0, 0, 0, h);
  falloff.addColorStop(0, '#091826dd');
  falloff.addColorStop(0.35, '#10254100');
  falloff.addColorStop(0.8, '#10254100');
  falloff.addColorStop(1, '#091822b5');
  c.fillStyle = falloff;
  c.fillRect(0, 0, w, h);
});
brick.map.repeat.x = 1.5;

const sky = texture(
  512,
  128,
  (c, w, h) => {
    const sunset = c.createLinearGradient(0, 0, 0, h);
    for (const [y, color] of [
      [0, '#445788'],
      [0.34, '#a57fab'],
      [0.6, '#ff956a'],
      [0.75, '#ffda88'],
      [1, '#fadeab'],
    ])
      sunset.addColorStop(y, color);
    c.fillStyle = sunset;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = '#ffa88655';
      c.fillRect(rand() * w, rand() * 81, rand() * 72, rand() * 3);
    }
    c.fillStyle = '#ffefad';
    c.beginPath();
    c.arc(362, 67, 13, 0, 2 * Math.PI);
    c.fill();
    for (let j = 0; j < 3; j++) {
      for (let x = 0; x < w;) {
        const bw = 8 + Math.floor(rand() * 32),
          y = 75 + j * 18 + Math.floor(rand() * 25);
        c.fillStyle = ['#88667a', '#4c4666', '#242d4c'][j];
        c.fillRect(x, y, bw, 100);
        if (rand() < 0.4) c.fillRect(x + 5, y - 8, 3, 9);
        for (let u = x + 2; u < x + bw - 2; u += 4)
          for (let v = y + 4; v < h; v += 5) {
            c.fillStyle = rand() < 0.35 ? '#ffbe6c' : '#f2927255';
            c.fillRect(u, v, 2, 2);
          }
        x += bw;
      }
    }
  },
  true,
);
sky.fog = false;

export const hazard = texture(128, 16, (c, w, h) => {
  c.fillStyle = '#efb32d';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#1a232a';
  c.transform(1, 0, -0.7, 1, 0, 0);
  for (let x = 0; x < 150; x += 16) c.fillRect(x, 0, 8, h);
});

function windows(wall, y, z) {
  face(wall, sky, 0, y, z, 13, 2.55);
  for (let j = -6; j <= 6; j++) box(wall, ink, j * 1.08, y, z + 0.055, j % 3 ? 0.045 : 0.13, 2.65, 0.1);
  for (const offset of [-1.3, 0.52, 1.3]) box(wall, ink, 0, y + offset, z + 0.06, 13.1, 0.08, 0.15);
  box(wall, steel, 0, y - 1.36, z + 0.1, 13.35, 0.08, 0.26);
  glow(wall, 2.67, 2.38, 0.23, 2.45);
  const reflection = texture(
    256,
    128,
    (c, w, h) => {
      const light = c.createLinearGradient(0, 0, 0, h);
      light.addColorStop(0, '#ffb35888');
      light.addColorStop(1, '#ff964400');
      c.fillStyle = light;
      c.transform(1, 0, -0.39, 1, 0, 0);
      for (let i = 0; i < 12; i++) c.fillRect(52 + i * 17, 0, 15, h);
    },
    true,
  );
  reflection.transparent = true;
  reflection.depthWrite = false;
  flat(wall, reflection, -1.28, 0.016, 2.78, 16.2, 5.45);
}

function roof() {
  flat(scene, lit(0x202e40), 0, 4.82, 0, 14, 16).rotation.x = Math.PI / 2;
  for (let z = -8; z <= 8; z += 2) {
    box(scene, dark, 0, 4.58, z, 14, 0.38, 0.12);
    box(scene, ink, 0, 4.38, z, 14, 0.07, 0.26);
    for (const s of both) box(scene, steel, 4.42 * s, 4.31, z, 0.36, 0.04, 0.31);
    for (const s of both) box(scene, navy, 6.86 * s, 2.2, z, 0.22, 4.4, 0.16);
  }
  for (const s of both) {
    box(scene, steel, s * 4.95, 4.13, 0, 0.64, 0.42, 16);
    for (let z = -7; z <= 7; z += 2) box(scene, dark, s * 4.95, 4.13, z, 0.68, 0.46, 0.05);
    for (let i = 0; i < 3; i++)
      cyl(scene, [orange, steel, navy][i], s * (5.7 + 0.22 * i), 4.1, 0, 0.14, 16, 'z');
    for (const z of [-5, -1, 3, 7]) {
      const fixture = group(scene, 2.95 * s, 3.85, z);
      for (const x of [-1, 1]) cyl(fixture, ink, x, 0.25, 0, 0.025, 0.55);
      box(fixture, dark, 0, 0, 0, 2.65, 0.13, 0.52);
      for (const a of both) {
        box(fixture, white, 0, -0.085, 0.123 * a, 2.48, 0.05, 0.17);
        glow(fixture, 0.73 * a, -0.16, 0, 1.1);
      }
    }
  }
}

function exit(wall) {
  box(wall, ink, 0, 1.45, 0.06, 2.96, 2.9, 0.12);
  for (const s of both) {
    const door = group(wall, 0.704 * s, 0, 0.14);
    box(door, navy, 0, 1.4, 0, 1.38, 2.8, 0.06);
    box(door, steel, 0, 0.27, 0.04, 1.32, 0.42, 0.03);
    box(door, ink, 0, 1.93, 0.045, 0.86, 0.87, 0.04);
    face(door, lit(0x87a6b0), 0, 1.93, 0.07, 0.78, 0.79);
    box(door, steel, 0, 1.14, 0.096, 1.22, 0.11, 0.11);
  }
  face(wall, label('EXIT', '#006538', '#f1fff1', 160), 0, 3.22, 0.1, 0.95, 0.36);
  for (const s of both) {
    const x = s * 5.67;
    for (let i = 0; i < 3; i++) {
      const X = x + (i - 1) * 0.67;
      box(wall, dark, X, 1.32, 0.3, 0.66, 2.64, 0.6);
      box(wall, navy, X, 1.32, 0.63, 0.6, 2.54, 0.04);
      for (let j = 0; j < 4; j++) box(wall, ink, X, 2.14 + j * 0.06, 0.66, 0.36, 0.025, 0.03);
      box(wall, steel, X + 0.2, 1.24, 0.69, 0.05, 0.18, 0.06);
      box(wall, enamel, X, 1.88, 0.66, 0.23, 0.09, 0.02);
    }
  }
  box(wall, 0x995a30, -3.2, 1.95, 0.08, 2.55, 1.77, 0.12);
  box(wall, 0xc48c58, -3.2, 1.95, 0.15, 2.45, 1.67, 0.02);
  for (let j = 0; j < 8; j++) {
    const paper = group(wall, -4.05 + (j % 4) * 0.56, 1.64 + Math.floor(j / 4) * 0.66, 0.18);
    paper.rotation.z = rand() * 0.26 - 0.12;
    box(paper, [enamel, gold, steel][j % 3], 0, 0, 0, 0.44, 0.55, 0.01);
    for (let i = 0; i < 5; i++) box(paper, dark, 0, 0.1 - i * 0.05, 0.012, 0.32, 0.012, 0.01);
    cyl(paper, red, 0, 0.22, 0.02, 0.04, 0.03, 'z');
  }
}

function toolCart(x, z, yaw) {
  const g = group(scene, x, 0, z, yaw);
  shadow(g, 0, 0, 0, 1.7, 1.16);
  for (const s of both) for (const k of both) cyl(g, ink, 0.54 * s, 0.11, 0.25 * k, 0.2, 0.08, 'x');
  box(g, red, 0, 0.62, 0, 1.34, 0.91, 0.73);
  box(g, ink, 0, 1.12, 0, 1.39, 0.1, 0.79);
  for (let i = 0; i < 5; i++) {
    box(g, 0x9d2425, 0, 0.3 + i * 0.16, 0.37, 1.2, 0.14, 0.02);
    box(g, steel, 0, 0.35 + i * 0.16, 0.405, 1.05, 0.03, 0.05);
  }
  for (let i = 0; i < 3; i++) cyl(g, [steel, orange, enamel][i], -0.45 + 0.17 * i, 1.31, -0.15, 0.12, 0.28);
}

export function buildRoom() {
  flat(scene, tile, 0, 0, 0, 14, 16);
  roof();
  for (const s of both) {
    for (const z of [-3.35, 3.88, 4.22]) {
      const arrow = box(scene, gold, 0.174 * s, 0.006, z, 0.43, 0.01, 0.084);
      arrow.rotation.y = -s * 0.55;
    }
    box(scene, gold, 0.68 * s, 0.004, 0, 0.06, 0.008, 12);
    for (const z of [-5, 4.35]) box(scene, gold, 3.35 * s, 0.004, z, 5.3, 0.008, 0.06);
    for (const z of [-2.5, 2.8]) {
      box(scene, gold, 2.65 * s, 0.004, z, 3.94, 0.008, 0.05);
      box(scene, gold, 4.6 * s, 0.004, z, 0.05, 0.008, 1.1);
    }
    const end = group(scene, 0, 0, s * 8, s === 1 ? Math.PI : 0);
    face(end, brick, 0, 2.45, 0, 14, 4.9);
    box(end, ink, 0, 0.125, 0.06, 14, 0.25, 0.12);
    if (s === 1) exit(end);
    else {
      windows(end, 2.58, 0.02);
      box(end, ink, 0, 2.93, 0.32, 4.85, 1.36, 0.18);
      face(end, label('BOSTON  BLAKE', '#142b45', '#ffbf44', 512), 0, 3.24, 0.42, 4.74, 0.54);
      face(end, label('PROTOTYPE LAB', '#142b45', '#f2f4ef', 512), 0, 2.7, 0.42, 4.74, 0.62);
      box(end, gold, 0, 2.27, 0.43, 4.85, 0.065, 0.03);
      for (const x of [-2.2, 2.2]) {
        cyl(end, ink, x, 3.95, 0.32, 0.042, 0.81);
        box(end, steel, x, 3.59, 0.32, 0.18, 0.088, 0.24);
      }
      for (let i = 0; i < 12; i++) box(end, steel, 0, 0.32 + i * 0.049, 0.122, 2.65, 0.021, 0.06);
      for (const x of [-1.42, 1.42]) box(end, dark, x, 0.604, 0.126, 0.102, 0.76, 0.093);
    }
    const side = group(scene, s * 7, 0, 0, (-s * Math.PI) / 2);
    face(side, brick, 0, 2.45, 0, 16, 4.9);
    box(side, ink, 0, 0.12, 0.08, 16, 0.24, 0.18);
    for (const y of [3.45, 3.65]) cyl(side, y > 3.5 ? red : steel, 0, y, 0.22, 0.11, 16, 'x');
    for (const x of [-5.7, 0, 5.7]) {
      box(side, dark, x, 2.13, 0.14, 0.7, 1.25, 0.2);
      box(side, steel, x, 2.13, 0.25, 0.63, 1.18, 0.02);
      for (let i = 0; i < 6; i++) box(side, ink, x, 2.34 + 0.055 * i, 0.27, 0.42, 0.02, 0.025);
      face(side, label('CAUTION', '#ffc323', '#17202b', 192), x, 2.02, 0.27, 0.5, 0.16);
      cyl(side, red, x, 1.8, 0.29, 0.12, 0.08, 'z');
      cyl(side, steel, x, 0.8, 0.16, 0.065, 1.52);
    }
  }
  toolCart(3.2, 7.24, Math.PI);
  toolCart(-6.35, 0, Math.PI / 2);
  toolCart(6.35, 0, -Math.PI / 2);
  for (const s of both) {
    const reel = group(scene, s * 6.24, 0, -7.14);
    for (let i = 0; i < 4; i++) {
      box(reel, 0xaf794a, 0, 0.37 + i * 0.75, 0, 1.1, 0.72, 1.05);
      box(reel, 0xdfbd84, 0, 0.37 + i * 0.75, 0, 0.16, 0.73, 1.06);
      box(reel, enamel, 0.28, 0.46 + i * 0.75, 0.536, 0.26, 0.17, 0.01);
    }
  }
}
