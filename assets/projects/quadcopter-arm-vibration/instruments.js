"use strict";

function setupArchive() {
  const archive = document.querySelector("#flight-archive");
  const pages = Array.from(archive.querySelector(".screen").children);
  const captions = [
    "The assembled quadcopter on the workbench.",
    "A chain at each corner suspends the platform below the quadcopter.",
    "Indoor flight. Side view of the descent, 2.8 s, silent.",
    "Onboard flight. Takeoff begins about 8 s into the clip, 26.2 s, silent."
  ];
  const menu = archive.querySelector(".media-list");
  const buttons = menu.querySelectorAll("button");
  menu.hidden = false;
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      pages.forEach((page, i) => {
        if (i !== index && page instanceof HTMLVideoElement) page.pause();
        page.hidden = i !== index;
        buttons[i].setAttribute("aria-pressed", i === index);
      });
      archive.querySelector(".status").textContent = captions[index];
    });
  });
}

function bytes(encoded) {
  return Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
}

function renderer(gl, data) {
  const program = gl.createProgram();
  function shader(type,source){
    const sh = gl.createShader(type);
    gl.shaderSource(sh,source);
    gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 movement;
    uniform vec2 angle;
    uniform vec2 scale;
    uniform float phase;
    out vec3 surface;
    out float magnitude;
    void main(){
      vec3 p = position + movement * phase;
      vec2 c = cos(angle), s = sin(angle);
      float x = c.x*p.x - s.x*p.y;
      float y = s.x*p.x + c.x*p.y;
      surface = vec3(x, y*s.y + p.z*c.y, y*c.y - p.z*s.y);
      gl_Position = vec4(surface.xy*scale, surface.z/150., 1.);
      magnitude = length(movement);
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 surface;
    in float magnitude;
    out vec4 color;
    uniform bool mesh;
    void main(){
      float t = clamp(magnitude,0.,1.)*3.;
      vec3 ramp = mix(vec3(.28,.49,1.),vec3(.15,.92,.77),min(t,1.));
      ramp = mix(ramp,vec3(1.,.87,.29),clamp(t-1.,0.,1.));
      ramp = mix(ramp,vec3(1.,.39,.21),max(t-2.,0.));
      vec3 normal = normalize(cross(dFdx(surface),dFdy(surface)));
      float light = .68+.36*max(dot(normal,normalize(vec3(-.2,-.6,1.))),0.);
      color = mesh ? vec4(.01,.04,.10,.55) : vec4(ramp*light,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  const uniform = name => gl.getUniformLocation(program,name);
  const angle = uniform('angle'), scale = uniform('scale'), phase = uniform('phase');
  function attribute(i,type,normalized){
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,type,normalized,0,0);
    return buffer;
  }
  attribute(0,gl.FLOAT,false);
  gl.bufferData(gl.ARRAY_BUFFER,bytes(data.positions),gl.STATIC_DRAW);
  const movement = attribute(1,gl.SHORT,true);
  const indices = bytes(data.indices);

  const mesh = uniform("mesh");
  const triangles = new Uint16Array(indices.buffer);
  const edges = new Uint16Array(triangles.length * 2);
  for (let i = 0; i < triangles.length; i += 3) {
    const a = triangles[i], b = triangles[i+1], c = triangles[i+2];
    edges.set([a, b, b, c, c, a], 2*i);
  }
  function upload(elements) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW);
    return buffer;
  }
  const surfaceBuffer = upload(triangles);
  const edgeBuffer = upload(edges);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.polygonOffset(1, 1);

  return {
    setMode(field) {
      gl.bindBuffer(gl.ARRAY_BUFFER, movement);
      gl.bufferData(gl.ARRAY_BUFFER, bytes(field), gl.DYNAMIC_DRAW);
    },
    draw(yaw, elevation, displacement, showMesh) {
      const canvas = gl.canvas;
      const ratio = Math.min(window.devicePixelRatio, 2);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const span = 82 * Math.abs(Math.sin(yaw)*Math.sin(elevation)) + 27;
      const factor = Math.min(w/91, (h - 46*ratio)/span);
      gl.uniform2f(angle, yaw, elevation);
      gl.uniform2f(scale, factor/w, factor/h);
      gl.uniform1f(phase, displacement);
      gl.uniform1i(mesh, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, surfaceBuffer);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      if (showMesh) {
        gl.uniform1i(mesh, 1);
        gl.enable(gl.BLEND);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edgeBuffer);
        gl.drawElements(gl.LINES, edges.length, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.BLEND);
      }
    }
  };
}

function setupLab(lab, graphics, data) {
  const canvas = lab.querySelector("canvas");
  const mode = lab.querySelector("#arm-mode");
  const mesh = lab.querySelector("#arm-mesh");
  const play = lab.querySelector("#arm-play");
  const slider = lab.querySelector("#arm-phase");
  const phaseLabel = lab.querySelector(".phase-value");
  const materials = ["Carbon fiber", "PLA", "ABS", "PETG"];
  const descriptions = [
    "The motor end bends up and down.",
    "The motor end swings sideways in the plane of the frame.",
    "The two sides of the motor mount move in opposite directions.",
    "The middle and tip bend vertically in opposite directions.",
    "The arm curves sideways and changes direction along its length.",
    "The vertical motion changes direction twice along the arm."
  ];
  // Each field is normalized independently. Exaggerate its shape for inspection.
  const amplitudes = [14, 12, 5, 9, 7, 6];
  let chosen = 1;
  let yaw = 0.16;
  let elevation = 0.66;
  let degrees = 0;
  let showMesh = false;
  let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false;
  let animation;
  let lastTime;
  const buttons = materials.map((name, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.innerHTML = '<span></span><span class="value"></span><span class="track"><span class="bar"></span></span>';
    button.firstChild.textContent = name;
    button.onclick = () => {
      chosen = i;
      refresh();
    };
    lab.querySelector(".material-list").append(button);
    return button;
  });

  function draw() {
    const offset = Math.cos(degrees * Math.PI / 180) * amplitudes[mode.selectedIndex];
    graphics.draw(yaw, elevation, offset, showMesh);
    slider.value = Math.round(degrees);
    phaseLabel.textContent = slider.value + "°";
  }
  function refresh() {
    const index = mode.selectedIndex;
    const values = data.hz.map(row => row[index]);
    const max = Math.max(...values);
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", chosen === i);
      button.setAttribute("aria-label", materials[i] + ", " + values[i].toFixed(1) + " Hz");
      button.querySelector(".value").textContent = values[i].toFixed(1);
      button.querySelector(".bar").style.width = (100 * values[i] / max) + "%";
    });
    lab.querySelector("output").textContent = values[chosen].toFixed(1) + " Hz";
    lab.querySelector(".scope-id").textContent = materials[chosen] + " / MODE " + (index + 1);
    lab.querySelector(".status").textContent = descriptions[index];
    graphics.setMode(data.motion[chosen][index]);
    draw();
  }
  function animate(now) {
    degrees = (degrees + Math.min(now-lastTime, 60) * 0.18) % 360;
    lastTime = now;
    draw();
    animation = requestAnimationFrame(animate);
  }
  function playback() {
    cancelAnimationFrame(animation);
    play.textContent = running ? "Ⅱ Pause" : "▶ Play";
    if (visible && running && !document.hidden) {
      lastTime = performance.now();
      animation = requestAnimationFrame(animate);
    }
  }
  play.onclick = () => {
    running = !running;
    playback();
  };
  slider.oninput = () => {
    running = false;
    playback();
    degrees = Number(slider.value);
    draw();
  };
  mesh.onclick = () => {
    showMesh = !showMesh;
    mesh.setAttribute("aria-pressed", showMesh);
    mesh.textContent = showMesh ? "Hide mesh" : "Show mesh";
    draw();
  };
  mode.onchange = refresh;
  lab.querySelector("#arm-reset").onclick = () => {
    yaw = 0.16;
    elevation = 0.66;
    draw();
  };
  const expand = lab.querySelector(".expand");
  expand.hidden = !document.fullscreenEnabled;
  expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : lab.requestFullscreen();
  document.addEventListener("fullscreenchange", () => {
    expand.title = document.fullscreenElement ? "Exit full screen" : "Expand viewer";
    expand.setAttribute("aria-label", expand.title);
  });
  let start;
  canvas.onpointerdown = event => {
    start = { x: event.clientX, y: event.clientY, yaw, elevation };
    canvas.setPointerCapture(event.pointerId);
  };
  canvas.onpointermove = event => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    yaw = start.yaw + (event.clientX-start.x)*0.01;
    elevation = start.elevation + (event.clientY-start.y)*0.01;
    draw();
  };
  canvas.onkeydown = event => {
    const steps = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowDown: [0,-1], ArrowUp: [0,1] };
    if (!steps[event.key]) return;
    event.preventDefault();
    const [dx,dy] = steps[event.key];
    yaw += dx * 0.1;
    elevation += dy * 0.1;
    draw();
  };
  lab.hidden = false;
  document.querySelector("#static-modes").hidden = true;
  document.querySelector("#motion-note").hidden = false;
  document.querySelector("#motion-guide").hidden = false;
  refresh();
  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(lab);
  document.addEventListener("visibilitychange", playback);
}

async function loadLab() {
  const lab = document.querySelector("#arm-lab .instrument");
  const gl = lab.querySelector("canvas").getContext("webgl2", { antialias: true });
  if (!gl) return;
  const response = await fetch(lab.dataset.modes);
  if (!response.ok) throw new Error("Unable to load mode shapes");
  const data = await response.json();
  setupLab(lab, renderer(gl, data), data);
}

setupArchive();
loadLab().catch(error => {
  document.querySelector("#arm-lab .instrument").hidden = true;
  document.querySelector("#static-modes").hidden = false;
  document.querySelector("#motion-note").hidden = true;
  document.querySelector("#motion-guide").hidden = true;
  console.warn(error);
});
