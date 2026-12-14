import { ExtrudeGeometry, Mesh, Shape } from './vendor/three.module.min.js';
import {
  scene,
  group,
  box,
  cyl,
  line,
  face,
  flat,
  label,
  photo,
  texture,
  lit,
  shadow,
  glow,
  animate,
  steel,
  navy,
  ink,
  enamel,
  red,
  rubber,
  orange,
  gold,
} from './graphics.js';
import { hazard } from './room.js';

const both = [-1, 1],
  lime = lit(0x70ff9c),
  amber = lit(0xffb02f),
  copper = 0xd2733e;
const cuttingMat = texture(384, 192, (c, w, h) => {
  c.fillStyle = '#245064';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#427485';
  for (let j = 0; j <= w; j += 12) c.fillRect(j, 0, 1, h);
  for (let j = 0; j <= h; j += 12) c.fillRect(0, j, w, 1);
  c.fillStyle = '#93adad';
  for (let j = 0; j < w; j += 4) c.fillRect(j, h - 5, 1, j % 12 === 0 ? 5 : 2);
});

// Bench models are built in local coordinates, with the work surface at y=0.
function bench(g, number, title) {
  shadow(g, 0, -1, 0, 3.6, 1.95);
  box(g, ink, 0, -0.09, 0, 2.94, 0.16, 1.42);
  box(g, 0xb47643, 0, -0.04, 0, 2.98, 0.084, 1.46);
  flat(g, cuttingMat, 0, 0.006, 0, 2.82, 1.33);
  box(g, steel, 0, -0.077, 0.732, 2.98, 0.026, 0.012);
  for (const s of both) {
    for (const k of both) {
      box(g, navy, 1.31 * s, -0.54, k * 0.56, 0.13, 0.87, 0.13);
      box(g, rubber, 1.31 * s, -0.95, k * 0.56, 0.18, 0.1, 0.18);
    }
    face(g, hazard, s * 1.22, -0.106, 0.717, 0.45, 0.1);
    box(g, steel, 1.31 * s, -0.78, 0, 0.11, 0.08, 1.18);
    for (let j = 0; j < 3; j++) {
      box(g, ink, 1.304 * s, -0.28 - j * 0.068, 0.588, 0.19, 0.029, 0.024);
    }
    for (const k of both) cyl(g, steel, s * 1.136, -0.355 + k * 0.128, 0.683, 0.03, 0.018, 'z');
  }
  box(g, navy, 0, -0.37, 0, 2.58, 0.45, 1.16);
  box(g, ink, 0, -0.355, 0.622, 2.36, 0.39, 0.1);
  face(g, label(number, '#ffb931', '#0b2238', 80), -0.968, -0.355, 0.677, 0.37, 0.32);
  face(g, label(title.toUpperCase(), '#12273b', '#fff2c8'), 0.19, -0.355, 0.677, 1.9, 0.32);
  for (let j = 0; j < 3; j++) {
    const x = -0.79 + j * 0.79;
    box(g, steel, x, -0.4, -0.59, 0.73, 0.31, 0.08);
    box(g, ink, x, -0.37, -0.65, 0.3, 0.04, 0.05);
  }
}

function screen(g, x, y, z, mat, w = 0.94, h = 0.66) {
  shadow(g, x, 0.009, z, 0.75, 0.55);
  box(g, ink, x, y - 0.37, z, 0.45, 0.05, 0.32);
  box(g, steel, x, y - 0.25, z, 0.1, 0.39, 0.09);
  box(g, rubber, x, y, z, w + 0.09, h + 0.09, 0.11);
  face(g, mat, x, y, z + 0.06, w, h);
  box(g, lime, x + w * 0.4, y - h / 2 - 0.02, z + 0.06, 0.041, 0.012, 0.008);
}

function terminal(title, lines, color = '#73ffa6') {
  return texture(
    256,
    160,
    (c, w, h) => {
      c.fillStyle = '#06172a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#195583';
      c.fillRect(0, 0, w, 25);
      c.font = 'bold 16px monospace';
      c.fillStyle = 'white';
      c.fillText(title, 8, 18);
      c.fillStyle = color;
      lines.forEach((l, i) => c.fillText(l, 8, 49 + i * 22));
    },
    true,
  );
}

function scope(g, x, z, title, color) {
  const wave = texture(
    192,
    128,
    (c, w, h) => {
      c.fillStyle = '#071f26';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#185059';
      for (let i = 0; i < w; i += 16) c.fillRect(i, 0, 1, h);
      for (let i = 0; i < h; i += 16) c.fillRect(0, i, w, 1);
      c.fillStyle = color;
      c.font = 'bold 17px monospace';
      c.fillText(title, 8, 22);
      for (let i = 0; i < w; i++) c.fillRect(i, 77 + Math.sin(0.138 * i) * 29, 2, 4);
    },
    true,
  );
  shadow(g, x, 0.009, z, 0.96, 0.74);
  box(g, enamel, x, 0.255, z, 0.77, 0.48, 0.54);
  for (let i = 0; i < 9; i++) box(g, ink, x + 0.04 * i - 0.16, 0.496, z - 0.12, 0.023, 0.007, 0.138);
  face(g, wave, x - 0.079, 0.245, z + 0.274, 0.51, 0.36);
  for (let i = 0; i < 3; i++)
    cyl(g, [ink, orange, ink][i], x + 0.278, 0.12 + 0.13 * i, z + 0.298, 0.093, 0.075, 'z');
  animate(
    box(g, lime, x, 0.25, z + 0.28, 0.008, 0.33, 0.008),
    (t, m) => (m.position.x = x - 0.33 + (t % 1) * 0.5),
  );
}

function shaker(g) {
  const rig = group(g, -0.38, 0.016, 0);
  const table = group(rig, 0, 0, 0);
  const speed = 8; // Slow the animation so the relative motion is visible.
  animate(table, (t, m) => (m.position.y = 0.009 * Math.cos(t * speed)));
  shadow(rig, 0, 0, 0, 1.83, 1.23);
  box(rig, steel, 0, 0.06, 0, 1.66, 0.086, 1.13);
  for (const s of both)
    for (const k of both) {
      const x = s * 0.67,
        z = k * 0.435;
      for (const offset of both) box(rig, steel, x + offset * 0.094, 0.36, z, 0.035, 0.53, 0.116);
      box(rig, steel, x, 0.63, z, 0.25, 0.045, 0.136);
      cyl(rig, rubber, x, 0.748, z, 0.18, 0.19);
      for (const y of [0.67, 0.74, 0.81]) cyl(rig, ink, x, y, z, 0.2, 0.04);
        cyl(table, ink, x, 0.923, z, 0.065, 0.048);
    }
  box(table, steel, 0, 0.873, 0, 1.63, 0.056, 1.14);

  // Opposed motors share the left-right axis. Each ERM has two steel half-discs.
  const profile = new Shape();
  profile.absarc(0, 0, 0.264, 0, Math.PI, false);
  profile.closePath();
  const plate = new ExtrudeGeometry(profile, { depth: 0.034, bevelEnabled: false, curveSegments: 10 });
  plate.translate(0, 0, -0.017).rotateY(Math.PI / 2);
  for (const s of both) {
    box(table, steel, s * 0.31, 0.604, 0, 0.054, 0.49, 0.32);
    box(table, ink, s * 0.555, 0.49, 0, 0.44, 0.25, 0.255);
    cyl(table, steel, s * 0.19, 0.49, 0, 0.077, 0.3, 'x');
    const drive = group(table, s * 0.139, 0.49, 0);
    const hub = cyl(drive, steel, 0, 0, 0, 0.13, 0.116, 'x');
    for (const side of both) {
      const disc = new Mesh(plate, hub.material);
      disc.position.x = side * 0.019;
      drive.add(disc);
    }
    cyl(drive, orange, 0, 0.202, 0, 0.06, 0.08, 'x');
    // Equal vertical offsets, opposite horizontal offsets throughout the cycle.
    animate(drive, (t, m) => (m.rotation.x = s * t * speed));
  }
  scope(g, 0.91, -0.14, '30 Hz   3.5 g', '#6dff9c');
  line(g, orange, 0.028, [1.17, 0.12, 0.15], [1.21, 0.03, 0.36], [0.72, 0.03, 0.5], [0.21, 0.16, 0.13]);
  box(g, enamel, 0.9, 0.039, 0.465, 0.48, 0.05, 0.265);
  for (let j = 0; j < 5; j++) cyl(g, j === 4 ? red : ink, 0.735 + j * 0.08, 0.082, 0.46, 0.05, 0.04);
}

function plating(g) {
  const a = group(g, 0.22, 0.014, 0);
  shadow(a, 0, 0, 0, 1.56, 1.28);
  box(a, enamel, 0, 0.112, 0, 1.39, 0.21, 1.09);
  for (let i = 0; i < 9; i++) box(a, ink, -0.59 + 0.034 * i, 0.115, 0.55, 0.016, 0.071, 0.012);
  face(a, label('A1', '#132434', '#fff', 90), 0.526, 0.117, 0.55, 0.146, 0.091);
  box(a, rubber, 0, 0.244, 0, 1.14, 0.064, 0.98);
  box(a, 0xb89d70, 0, 0.28, 0, 1.07, 0.027, 0.96);
  for (const s of both) {
    box(a, steel, s * 0.604, 0.854, -0.23, 0.127, 1.34, 0.142);
    box(a, ink, s * 0.605, 0.858, -0.15, 0.035, 1.29, 0.02);
  }
  box(a, steel, 0, 1.547, -0.23, 1.35, 0.105, 0.145);
  box(a, steel, 0, 0.815, -0.151, 1.5, 0.116, 0.136);
  box(a, ink, 0, 0.815, -0.072, 1.5, 0.038, 0.018);
  box(a, enamel, 0.03, 0.827, 0, 0.32, 0.446, 0.269);
  cyl(a, steel, 0.03, 0.84, 0.152, 0.21, 0.06, 'z');
  cyl(a, rubber, 0.03, 0.84, 0.192, 0.16, 0.037, 'z');
  cyl(a, copper, 0.121, 0.529, 0.124, 0.048, 0.244);
  box(a, rubber, 0, 0.361, 0.125, 0.39, 0.138, 0.274);
  box(a, copper, 0.018, 0.434, 0.125, 0.32, 0.012, 0.24);
  const bead = animate(
    cyl(a, lit(0x2df5d0), 0.121, 0.454, 0.124, 0.094, 0.045),
    (t, m) => (m.scale.x = 0.084 + 0.026 * Math.sin(t * 3)),
  );
  glow(bead, 0, 0, 0.5, 3);
  cyl(a, ink, -0.323, 1.67, -0.18, 0.64, 0.205, 'z');
  cyl(a, 0xcb9c60, -0.323, 1.67, -0.057, 0.657, 0.035, 'z');
  for (let i = 0; i < 15; i++) {
    const t = (i / 15) * Math.PI * 2;
    cyl(a, 0x835435, -0.323 + 0.25 * Math.cos(t), 1.67 + 0.25 * Math.sin(t), -0.036, 0.05, 0.01, 'z');
  }
  face(a, label('PLA', '#faf3d6', '#191e23', 144), -0.323, 1.844, -0.03, 0.182, 0.066);
  cyl(a, ink, -0.323, 1.67, -0.02, 0.18, 0.074, 'z');
  cyl(a, steel, -0.323, 1.67, 0.027, 0.112, 0.051, 'z');
  line(a, ink, 0.027, [-0.04, 1.72, 0], [0.21, 1.96, 0], [0.37, 1.86, 0], [0.031, 1.02, 0]);
  line(a, 0x6dd6e8, 0.025, [0.121, 0.61, 0.124], [0.55, 1.37, 0.12], [0.94, 1.04, 0.12], [0.95, 0.36, 0.19]);
  cyl(a, 0x2ab9d5, 0.974, 0.224, 0.149, 0.255, 0.41);
  cyl(a, enamel, 0.974, 0.441, 0.149, 0.184, 0.054);
  box(g, enamel, -0.986, 0.274, -0.125, 0.64, 0.53, 0.61);
  face(g, label('  05.0   1.20', '#311622', '#ff6050', 240), -0.987, 0.38, 0.186, 0.564, 0.147);
  for (let i = 0; i < 4; i++) cyl(g, i === 3 ? red : ink, -1.2 + 0.14 * i, 0.162, 0.21, 0.085, 0.07, 'z');
  line(
    g,
    red,
    0.027,
    [-0.781, 0.16, 0.24],
    [-0.69, 0.04, 0.6],
    [0.18, 0.066, 0.643],
    [0.18, 0.34, 0.574],
    [0.207, 0.376, 0.234],
  );
  line(g, rubber, 0.026, [-1.2, 0.16, 0.24], [-1.2, 0.05, 0.58], [-0.52, 0.042, 0.511], [-0.4, 0.37, -0.1]);
}

// CreatBot PEEK-300. The print bay and the spool compartment are separate cavities.
function peek(g, hero) {
  const a = group(g, -0.52, 0.017, -0.01, -0.31);
  const shell = 0xf4f4ef,
    grey = 0x989ba2,
    trim = 0xc2c5c6;
  shadow(g, -0.5, 0.012, 0, 1.79, 1.44);
  box(a, grey, 0, 0.09, 0, 1.1, 0.145, 1.008);
  for (const s of both) for (const k of both) box(a, ink, s * 0.47, 0.022, k * 0.41, 0.13, 0.043, 0.14);

  // Painted shell, clipped front corners and recessed door surround.
  box(a, grey, -0.076, 1, -0.135, 1.023, 1.7, 0.79);
  box(a, shell, -0.556, 1, 0.345, 0.086, 1.7, 0.336);
  box(a, shell, 0.339, 1, 0.397, 0.441, 1.7, 0.302);
  for (const [y, h] of [
    [0.36, 0.42],
    [1.643, 0.414],
  ]) {
    box(a, shell, -0.177, y, 0.4, 0.713, h, 0.3);
  }
  for (const s of both) {
    box(a, shell, s * 0.552, 1, 0.507, 0.114, 1.7, 0.047).rotation.y = s * 0.74;
  }
  box(a, ink, -0.173, 1.003, 0.291, 0.706, 0.867, 0.059);
  for (const s of both) box(a, ink, -0.22 + s * 0.25, 1.003, 0.429, 0.047, 0.79, 0.221);
  const door = group(a, -0.22, 1.003, 0);
  for (const s of both) {
    box(door, trim, 0, s * 0.391, 0.546, 0.583, 0.072, 0.038);
    box(door, trim, s * 0.259, 0, 0.546, 0.066, 0.716, 0.038);
  }
  box(a, trim, 0.124, 1, 0.547, 0.108, 0.849, 0.042);
  box(a, rubber, 0.119, 1, 0.572, 0.071, 0.214, 0.015);
  box(a, ink, 0.129, 1, 0.583, 0.036, 0.181, 0.009);

  // Recess the chamber behind the front frame.
  box(door, ink, 0, 0, 0.327, 0.468, 0.742, 0.03);
  box(door, steel, 0, 0.081, 0.353, 0.337, 0.334, 0.025);
  for (let i = 0; i < 12; i++) {
    for (const x of [-0.074, 0.074]) box(door, ink, x, 0.216 - i * 0.025, 0.368, 0.134, 0.011, 0.012);
  }
  box(door, steel, 0, -0.271, 0.454, 0.45, 0.027, 0.19);
  for (const x of [-0.088, 0.059]) {
    line(
      door,
      0xd48a37,
      0.09,
      [x, -0.248, 0.472],
      [x, -0.145, 0.472],
      [x + 0.042, -0.063, 0.472],
      [x + 0.097, 0.008, 0.472],
      [x + 0.097, 0.048, 0.472],
    );
    cyl(door, 0xf0a351, x + 0.097, 0.05, 0.472, 0.12, 0.027);
  }
  box(door, steel, 0, 0.324, 0.447, 0.453, 0.03, 0.12);
  const head = group(door, 0, 0.279, 0.46);
  box(head, grey, 0, 0, 0, 0.116, 0.089, 0.1);
  cyl(head, copper, 0, -0.069, 0, 0.036, 0.066);
  animate(head, (t, m) => (m.position.x = 0.136 * Math.sin(t * 1.5)));
  const pane = texture(
    128,
    192,
    (c, w, h) => {
      c.fillStyle = '#25405c3e';
      c.fillRect(0, 0, w, h);
      c.transform(1, 0, -0.56, 1, 0, 0);
      c.fillStyle = '#dfedff22';
      c.fillRect(96, 0, 25, h);
      c.fillRect(129, 0, 4, h);
    },
    true,
  );
  pane.transparent = true;
  pane.depthWrite = false;
  face(door, pane, 0, 0, 0.56, 0.453, 0.713);

  // Film reels behind the right-hand window, with handles above.
  const side = group(a, 0.59, 1, -0.064, Math.PI / 2);
  for (const [y, h] of [
    [0.55, 0.6],
    [-0.62, 0.46],
  ])
    box(side, grey, 0, y, -0.075, 0.965, h, 0.15);
  for (const s of both) {
    box(side, grey, 0.336 * s, -0.07, -0.075, 0.294, 0.64, 0.15);
    box(side, trim, 0.233 * s, 0.555, 0.012, 0.149, 0.086, 0.022);
    box(side, ink, 0.233 * s, 0.562, 0.026, 0.116, 0.045, 0.009);
    cyl(side, rubber, 0, -0.07 + s * 0.155, -0.079, 0.302, 0.087, 'z');
    cyl(side, steel, 0, -0.07 + s * 0.155, -0.036, 0.082, 0.045, 'z');
  }
  box(side, ink, 0, -0.07, -0.158, 0.39, 0.67, 0.016);
  face(side, pane, 0, -0.07, 0.003, 0.38, 0.64);
  box(side, ink, -0.222, -0.07, 0.006, 0.033, 0.14, 0.016);
  for (const y of [-0.473, 0.335]) box(side, steel, 0, y, 0.007, 0.59, 0.009, 0.009);

  // Blue cabinet lettering, sloped touchscreen, dual temperature readouts and stop button.
  function decal(text, x, y, w, h) {
    const mat = label(text, 'transparent', '#1935b4', 240);
    mat.transparent = true;
    face(a, mat, x, y, 0.556, w, h);
  }
  decal('CreatBot', -0.18, 1.633, 0.358, 0.106);
  decal('PEEK-300', 0.351, 0.582, 0.284, 0.078);
  const panel = group(a, 0.354, 1.275, 0.594);
  panel.rotation.x = -0.19;
  box(panel, trim, 0, 0, 0, 0.323, 0.236, 0.097);
  const display = texture(
    96,
    64,
    (c, w, h) => {
      c.fillStyle = '#253978';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#90d8ff';
      c.fillRect(5, 28, 86, 6);
      c.fillStyle = '#fafafa';
      c.font = 'bold 13px Arial';
      c.fillText('CreatBot', 6, 18);
      for (let j = 0; j < 5; j++) c.fillRect(8 + j * 17, 44, 9, 9);
    },
    true,
  );
  face(panel, display, 0, 0, 0.052, 0.262, 0.173);
  for (let i = 0; i < 4; i++) cyl(a, i ? lime : amber, 0.293 + 0.043 * i, 1.134, 0.588, 0.017, 0.016, 'z');
  for (const x of [0.292, 0.419]) {
    face(a, label('420', '#0a1119', '#ff8d38', 122), x, 1.044, 0.554, 0.085, 0.046);
    cyl(a, rubber, x, 0.965, 0.579, 0.051, 0.065, 'z');
  }
  cyl(a, steel, 0.332, 0.31, 0.57, 0.096, 0.043, 'z');
  cyl(a, red, 0.332, 0.31, 0.609, 0.077, 0.052, 'z');
  cyl(a, ink, 0.462, 0.31, 0.57, 0.04, 0.041, 'z');
  screen(g, 0.884, 0.465, -0.201, hero, 0.889, 0.694);
  box(g, rubber, 0.915, 0.055, 0.4, 0.805, 0.071, 0.25);
}

function model(g, hero) {
  const model = group(g, -0.44, 0.094, 0);
  box(model, ink, 0, 0, 0, 1.8, 0.17, 0.86);
  face(model, label('SIMULATION', '#123450', '#6bf2ff'), 0, 0, 0.437, 0.86, 0.137);
  for (let i = 0; i < 4; i++) {
    const y = 0.213 + 0.274 * i,
      w = [1.3, 1.52, 1.3, 0.94][i];
    const beam = group(model, 0, y, 0);
    box(beam, 0x5cc3df, 0, 0, 0, w, 0.051, 0.12);
    for (const s of both) {
      for (const a of both) {
        box(beam, steel, (s * w) / 2 + a * 0.117, 0, 0, 0.031, 0.245, 0.25);
        box(beam, steel, (s * w) / 2, 0.11 * a, 0, 0.26, 0.027, 0.25);
      }
      line(beam, 0xa0e4f5, 0.048, [0, -0.143, 0], [0.26 * s, 0, 0]);
    }
    animate(
      beam,
      (t, m) => (m.rotation.z = 0.064 * Math.sin(t * 14) * Math.pow(Math.cos(0.73 * t - i * 0.8), 10)),
    );
  }
  screen(g, 0.918, 0.43, -0.19, hero, 0.85, 0.72);
  box(g, ink, 0.883, 0.06, 0.37, 0.77, 0.081, 0.24);
}

function tensile(g) {
  const a = group(g, -0.341, 0, 0);
  box(a, enamel, 0, 0.16, 0, 1.32, 0.3, 0.9);
  face(a, label('LOAD   /   kN', '#0c2931', '#91ffb0', 280), -0.237, 0.16, 0.456, 0.486, 0.102);
  for (let j = 0; j < 3; j++) cyl(a, [ink, orange, red][j], 0.231 + j * 0.129, 0.166, 0.488, 0.089, 0.069, 'z');
  box(a, navy, 0, 1.76, 0, 1.28, 0.257, 0.6);
  face(a, label('100 ST'), 0, 1.76, 0.303, 0.8, 0.15);
  for (const s of both) cyl(a, steel, s * 0.514, 0.955, 0, 0.136, 1.46);
  box(a, ink, 0, 0.944, 0.014, 0.089, 0.712, 0.083);
  box(a, red, 0, 0.944, 0.058, 0.049, 0.712, 0.012);
  for (const s of both) {
    const y = 0.944 + s * 0.381;
    box(a, steel, 0, y, 0, 0.276, 0.2, 0.237);
    cyl(a, ink, 0, y + s * 0.182, 0, 0.22, 0.177);
  }
  animate(
    box(a, navy, 0, 1.549, 0, 1.22, 0.15, 0.49),
    (t, m) => (m.position.y = 1.56 + Math.sin(t * 2) * 0.023),
  );
  scope(g, 0.85, -0.207, 'PLA / PLA-CF', '#ffa276');
  for (let i = 0; i < 5; i++) {
    const bar = group(g, 0.53 + i * 0.16, 0.041, 0.389);
    for (let k = 0; k < 3; k++) box(bar, k === 1 ? red : rubber, 0, 0.022 * k, 0, 0.11, 0.022, 0.44);
  }
}

function quad(g) {
  const a = group(g, -0.281, 0.175, 0.111, 0.3);
  shadow(a, 0, -0.16, 0, 1.83, 1.28);
  for (const s of both)
    for (const k of both) {
      const x = 0.622 * s,
        z = 0.413 * k;
      line(a, rubber, 0.116, [0, 0.07, 0], [x, 0.07, z]);
      line(a, orange, 0.016, [0, 0.134, 0], [x, 0.134, z]);
      cyl(a, steel, x, -0.066, z, 0.038, 0.18);
      cyl(a, ink, x, 0.155, z, 0.177, 0.146);
      cyl(a, copper, x, 0.188, z, 0.184, 0.021);
      const blade = box(a, steel, x, 0.249, z, 0.71, 0.021, 0.076);
      blade.rotation.y = k * 0.33;
      animate(blade, (t, m) => (m.rotation.y = k * 0.33 + Math.max(0, Math.sin(0.6 * t)) * s * k * 7));
      cyl(a, rubber, x, 0.263, z, 0.056, 0.085);
    }
  box(a, rubber, 0, 0.097, 0, 0.45, 0.12, 0.663);
  box(a, 0x236648, 0, 0.181, 0, 0.28, 0.054, 0.32);
  box(a, ink, 0, 0.23, 0, 0.316, 0.05, 0.549);
  box(a, lime, 0, 0.19, 0.225, 0.073, 0.013, 0.036);
  line(a, red, 0.019, [0.14, 0.16, 0.14], [0.27, 0.35, 0], [0.1, 0.19, -0.2]);
  screen(
    g,
    0.927,
    0.445,
    -0.375,
    terminal('ARM LAB / MODE 01', [
      'VERTICAL BENDING',
      'CF       95.6 Hz',
      'PLA      25.9 Hz',
      'ABS      20.3 Hz',
      'PETG     20.0 Hz',
    ]),
  );
  for (let i = 0; i < 4; i++) cyl(g, [ink, orange, gold, steel][i], 1.23, 0.069, 0.15 + i * 0.122, 0.1, 0.139);
}

function fog(g) {
  for (let k = 0; k < 2; k++) {
    const rack = group(g, -0.96 + 0.829 * k, 0, 0);
    box(rack, ink, 0, 0.85, 0, 0.8, 1.69, 1);
    for (let i = 0; i < 10; i++) {
      const y = 0.132 + i * 0.157;
      box(rack, i % 3 === 0 ? steel : navy, 0, y, 0.516, 0.74, 0.13, 0.062);
      for (let j = 0; j < 6; j++) box(rack, rubber, -0.28 + 0.073 * j, y, 0.56, 0.049, 0.075, 0.024);
      box(rack, lime, 0.29, y, 0.56, 0.04, 0.035, 0.02);
      const led = box(rack, amber, 0.179, y, 0.56, 0.054, 0.027, 0.02);
      animate(led, (t) => (led.visible = Math.sin(t * 7 + i * 2 + k) > 0.2));
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = -1.24 + 0.076 * i;
    line(
      g,
      [orange, gold, red, steel][i],
      0.022,
      [x, 1.543, 0.59],
      [x + 0.09, 0.86, 0.679],
      [x + 0.46, 0.6, 0.713],
      [x + 0.87, 1.074, 0.59],
    );
  }
  screen(
    g,
    0.847,
    0.433,
    -0.28,
    terminal('FOG   /   MULTICAST', [
      'IMAGE    457 GiB',
      'GROUP    06 PCs',
      'TIME     01:15:00',
      '[##############]',
      'COMPLETE',
    ]),
  );
  box(g, rubber, 0.846, 0.079, 0.286, 0.86, 0.119, 0.435);
}

function bot(g) {
  box(g, ink, -1.012, 0.565, -0.015, 0.624, 1.12, 0.94);
  for (let j = 0; j < 2; j++) {
    cyl(g, navy, -1.012, 0.344 + j * 0.45, 0.46, 0.4, 0.05, 'z');
    cyl(g, lit(0x37bfff), -1.012, 0.344 + j * 0.45, 0.49, 0.325, 0.03, 'z');
    cyl(g, rubber, -1.012, 0.344 + j * 0.45, 0.51, 0.28, 0.035, 'z');
  }
  const a = group(g, 0.249, 0, -0.229);
  box(a, enamel, 0, 0.65, 0, 1.51, 1.147, 0.816);
  box(a, ink, 0, 0.674, 0.414, 1.346, 0.919, 0.034);
  face(
    a,
    terminal(
      'WIDENER ESPORTS',
      ['> !add scrim Friday', '  Checking calendar...', '  Accepted', '> !admin', '  Review pending_'],
      '#8ce4ff',
    ),
    0,
    0.674,
    0.437,
    1.253,
    0.834,
  );
  const cursor = box(a, lime, 0.12, 0.376, 0.446, 0.04, 0.012, 0.01);
  animate(cursor, (t) => (cursor.visible = t % 1 < 0.55));
  box(a, lime, 0.582, 0.161, 0.413, 0.061, 0.02, 0.019);
  box(g, enamel, 0.215, 0.069, 0.47, 1.256, 0.11, 0.378);
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 13; i++) box(g, steel, -0.326 + 0.09 * i, 0.145, 0.334 + 0.084 * r, 0.08, 0.051, 0.073);
  cyl(g, ink, 1.126, 0.069, 0.475, 0.185, 0.135);
}

function archive(g) {
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 11; j++) {
      const x = -1.24 + j * 0.157;
      const h = 0.57 + 0.038 * (j % 3);
      box(g, [navy, enamel, red, steel][(i + j) % 4], x, 0.796 * i + h / 2 + 0.02, 0, 0.148, h, 0.509);
      box(g, enamel, x, 0.796 * i + 0.33, 0.269, 0.104, 0.18, 0.027);
      box(g, ink, x, 0.796 * i + 0.341, 0.285, 0.062, 0.025, 0.012);
    }
    box(g, 0xb27441, 0, 0.747 + i * 0.796, 0, 2.79, 0.065, 0.842);
    box(g, ink, 1, 0.368 + 0.796 * i, 0, 0.51, 0.684, 0.679);
    for (let j = 0; j < 3; j++) box(g, steel, 1, 0.451 + 0.796 * i + 0.066 * j, 0.344, 0.37, 0.034, 0.021);
    box(g, lime, 1.153, 0.171 + 0.796 * i, 0.347, 0.04, 0.02, 0.018);
  }
  for (let j = 0; j < 3; j++) {
    cyl(g, j === 1 ? red : navy, 0.521, 0.16 + 0.28 * j, 0, 0.453, 0.222);
    for (const a of both) cyl(g, rubber, 0.521, 0.16 + 0.28 * j + a * 0.126, 0, 0.516, 0.037);
  }
}

export const places = [
  ['isolator-test-table', -2.39, 0.35, 0.18, shaker],
  ['electroplating-printer', 2.39, 0.35, -0.18, plating],
  ['peek-printer-cfd', -3.35, -6.93, 0, peek],
  ['beam-stack-isolator', 3.35, -6.93, 0, model],
  ['pla-cf-composites', -6.08, -3.25, Math.PI / 2, tensile],
  ['quadcopter-arm-vibration', -6.08, 3.24, Math.PI / 2, quad],
  ['fog-server', 6.08, -3.25, -Math.PI / 2, fog],
  ['esports-ai-agent', 6.08, 3.24, -Math.PI / 2, bot],
  ['archive', -3.35, 7, Math.PI, archive],
]
  .map(([id, x, z, yaw, build], i) => ({
    id,
    x,
    z,
    yaw,
    build,
    number: id === 'archive' ? 'A' : String(i + 1).padStart(2, '0'),
    row: document.querySelector('[data-id="' + id + '"]'),
  }))
  .filter((p) => p.row);

export const disks = [
  {
    x: -6.13,
    z: 0.27,
    yaw: Math.PI / 2,
    title: 'SWEEP.BAS',
    note: 'A second accelerometer on the base could show how much vibration gets through the air springs. Also on the test table wish list are automated sweeps following ASTM D3580-95 Method A.',
    id: 'isolator-test-table',
  },
  {
    x: 6.13,
    z: -0.27,
    yaw: -Math.PI / 2,
    title: 'BAFFLE.CAD',
    note: 'What if the hot zone could move instead of the parts? A future PEEK study could test baffles inside the chamber and change the chamber temperature.',
    id: 'peek-printer-cfd',
  },
  {
    x: 2.95,
    z: 7.02,
    yaw: Math.PI,
    title: 'STACK.DAT',
    note: 'The four beams exist in code. Next comes printing a stack, measuring its isolation frequencies and using the data to calibrate modulus and damping.',
    id: 'beam-stack-isolator',
  },
].filter((d) => places.some((p) => p.id === d.id));

export function buildBenches() {
  for (const p of places) {
    const g = group(scene, p.x, 1, p.z, p.yaw);
    bench(g, p.number, p.title);
    let image;
    if (p.id !== 'archive') {
      const img = p.row.querySelector('template').content.querySelector('.media > :first-child');
      if (!['01', '02'].includes(p.number)) {
        image = photo(img.poster || img.src);
        if (Math.abs(p.x) > 5) {
          box(g, ink, 0, 1.737, -0.64, 1.98, 1.119, 0.056);
          face(g, image, 0, 1.737, -0.607, 1.88, 1.03);
        }
      }
    }
    p.build(g, image);
  }
  for (const d of disks) {
    const g = group(scene, d.x, 1.38, d.z, d.yaw);
    box(g, rubber, 0, 0, 0, 0.341, 0.35, 0.046);
    box(g, steel, 0.021, 0.111, 0.027, 0.2, 0.103, 0.012);
    box(g, rubber, 0.072, 0.11, 0.035, 0.042, 0.081, 0.009);
    face(g, label('NEXT ?', '#ffcf24', '#142238', 172), 0, -0.064, 0.027, 0.287, 0.139);
    const spark = glow(g, 0, 0.255, 0, 0.47);
    animate(spark, (t) => (spark.material.opacity = 0.57 + 0.43 * Math.sin(4 * t)));
  }
}
