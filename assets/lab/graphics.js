import * as T from './vendor/three.module.min.js';

export const scene = new T.Scene();
export const motion = [];
export const steel = 0xa0afbc,
  ink = 0x192637,
  navy = 0x214664,
  enamel = 0xede6ce,
  orange = 0xf46b23,
  gold = 0xffbd32,
  red = 0xd12c2c,
  rubber = 0x151922;
export const signs = new T.TextureLoader();
signs.setCrossOrigin('anonymous');

export function group(parent, x, y, z, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}

const paints = new Map();
function paint(color) {
  if (color.isMaterial) return color;
  if (!paints.has(color)) paints.set(color, new T.MeshLambertMaterial({ color, flatShading: true }));
  return paints.get(color);
}

const cube = new T.BoxGeometry(),
  drum = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  panel = new T.PlaneGeometry();
function mesh(g, shape, color, x, y, z, w, h, d) {
  const m = new T.Mesh(shape, paint(color));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.receiveShadow = !m.material.isMeshBasicMaterial;
  m.castShadow = m.receiveShadow && shape !== panel;
  g.add(m);
  return m;
}

export function box(g, color, x, y, z, w, h, d) {
  return mesh(g, cube, color, x, y, z, w, h, d);
}
export function cyl(g, color, x, y, z, diameter, height, axis = 'y') {
  const c = mesh(g, drum, color, x, y, z, diameter, height, diameter);
  if (axis === 'z') c.rotation.x = Math.PI / 2;
  if (axis === 'x') c.rotation.z = Math.PI / 2;
  return c;
}
export function line(g, color, diameter, ...points) {
  for (let i = 1; i < points.length; i++) {
    const a = new T.Vector3(...points[i - 1]),
      b = new T.Vector3(...points[i]);
    const mid = a.clone().lerp(b, 0.5);
    const segment = cyl(g, color, mid.x, mid.y, mid.z, diameter, a.distanceTo(b) + diameter * 0.3);
    segment.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  }
}
export function face(g, mat, x, y, z, w, h) {
  return mesh(g, panel, mat, x, y, z, w, h, 1);
}
export function flat(g, mat, x, y, z, w, d) {
  const m = face(g, mat, x, y, z, w, d);
  m.rotation.x = -Math.PI / 2;
  return m;
}

export const lit = (color) => new T.MeshBasicMaterial({ color });
export function texture(w, h, draw, litUp = false, repeat = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.NearestFilter;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return litUp ? new T.MeshBasicMaterial({ map }) : new T.MeshLambertMaterial({ map });
}

export function label(str, bg = '#0d2c4b', fg = '#ffedbc', w = 384, h = 64) {
  return texture(
    w,
    h,
    (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = fg;
      c.textAlign = 'center';
      c.font = 'bold ' + Math.floor(h * 0.68) + 'px Arial';
      c.fillText(str, w / 2, h * 0.75, w * 0.93);
    },
    true,
  );
}
export function photo(url) {
  const mat = new T.MeshBasicMaterial({ color: 0xdce5f1 });
  signs.load(url, (map) => {
    map.colorSpace = T.SRGBColorSpace;
    mat.map = map;
    mat.needsUpdate = true;
  });
  return mat;
}

const halo = texture(
  64,
  64,
  (c) => {
    const f = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, '#ffedbeaa');
    f.addColorStop(0.25, '#ffb97548');
    f.addColorStop(1, '#ff884400');
    c.fillStyle = f;
    c.fillRect(0, 0, 64, 64);
  },
  true,
);
export function glow(g, x, y, z, size) {
  const s = new T.Sprite(
    new T.SpriteMaterial({ map: halo.map, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  );
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  g.add(s);
  return s;
}

const shade = texture(
  64,
  64,
  (c) => {
    for (let i = 0; i < 9; i++) {
      c.fillStyle = '#0308171d';
      c.fillRect(i, i, 64 - 2 * i, 64 - 2 * i);
    }
  },
  true,
);
shade.transparent = true;
shade.depthWrite = false;
export function shadow(g, x, y, z, w, d) {
  flat(g, shade, x, y + 0.005, z, w, d);
}

// Bake the many small painted parts into a single vertex-coloured mesh.
// Objects marked moving (and all their children) keep their local transforms.
export function batch() {
  scene.updateMatrixWorld();
  const parts = [];
  function collect(obj) {
    if (obj.userData.moving) return;
    if (obj.isMesh && obj.material.isMeshLambertMaterial && !obj.material.map) parts.push(obj);
    obj.children.forEach(collect);
  }
  collect(scene);
  const count = parts.reduce((n, m) => n + m.geometry.index.count, 0);
  const xyz = new Float32Array(count * 3),
    col = new Float32Array(count * 3);
  const v = new T.Vector3();
  let i = 0;
  for (const m of parts) {
    const { index, attributes } = m.geometry;
    for (const j of index.array) {
      v.fromBufferAttribute(attributes.position, j).applyMatrix4(m.matrixWorld).toArray(xyz, i);
      m.material.color.toArray(col, i);
      i += 3;
    }
    m.removeFromParent();
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new T.BufferAttribute(col, 3));
  geometry.computeVertexNormals();
  const combined = new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true }));
  combined.castShadow = combined.receiveShadow = true;
  scene.add(combined);
}

export function animate(obj, fn) {
  obj.userData.moving = true;
  motion.push((t) => fn(t, obj));
  return obj;
}

export function lighting(renderer) {
  scene.background = new T.Color(0x284765);
  scene.fog = new T.FogExp2(0x647898, 0.035);
  scene.add(new T.HemisphereLight(0xe3f2ff, 0xa99bad, 1.75));
  const sun = new T.DirectionalLight(0xffdfba, 2.25);
  sun.position.set(-5, 10, -6);
  const cam = sun.shadow.camera;
  Object.assign(cam, { left: -11, right: 11, bottom: -11, top: 11, near: 0.1, far: 30 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.015;
  sun.shadow.bias = -0.00015;
  sun.castShadow = true;
  scene.add(sun);
  for (const x of [-3.2, 3.2]) {
    const lamp = new T.PointLight(0xffe1ba, 14, 6);
    lamp.position.set(x, 3.45, 1);
    scene.add(lamp);
  }
  const sky = new T.PointLight(0xffae6b, 30, 8);
  sky.position.set(-1, 3.1, -6);
  scene.add(sky);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
}
