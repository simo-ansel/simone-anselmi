// Hero viewport: a small real-time 3D scene drawn with the Canvas 2D API, without a 3D library.
// A faceted icosahedron floats above a grid floor while a cube hops around it, with simple
// gravity, squash and stretch and blob shadows. Drag orbits the camera; "Jump" (or a click on
// the scene) makes the cube jump; "Scene" and "Game" switch between an editor view with grid,
// wireframe, selection outline and axis gizmo, and a clean in-game view.
//
// Budget: two convex meshes (26 faces) and a few hundred grid segments per frame. The loop runs
// only while the hero is on screen and the tab is visible; with prefers-reduced-motion nothing
// moves by itself and frames are drawn only in response to the user.

type Vec3 = [number, number, number];
type Mat3 = [number, number, number, number, number, number, number, number, number];

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a: Vec3): Vec3 => scale(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

const mul3 = (a: Mat3, b: Mat3): Mat3 => {
  const m = new Array(9).fill(0) as Mat3;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) m[r * 3 + c] += a[r * 3 + k] * b[k * 3 + c];
  return m;
};

/** Rotation about Y (yaw), then X (pitch), then Z (roll): R = Ry · Rx · Rz. */
function rotation(yaw: number, pitch: number, roll = 0): Mat3 {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  const ry: Mat3 = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const rx: Mat3 = [1, 0, 0, 0, cp, -sp, 0, sp, cp];
  const rz: Mat3 = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
  return mul3(mul3(ry, rx), rz);
}

const apply = (m: Mat3, v: Vec3): Vec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];

// ---------- Meshes ----------

interface Mesh {
  vertices: Vec3[];
  /** Vertex indices, counter-clockwise seen from outside. */
  faces: number[][];
  /** Vertex a, vertex b, the two faces that share the edge. */
  edges: Array<[number, number, number, number]>;
}

/** Orients every face outwards (the meshes are convex and centred on the origin) and lists the edges. */
function buildMesh(vertices: Vec3[], faces: number[][]): Mesh {
  const oriented = faces.map((face) => {
    const [a, b, c] = face.map((i) => vertices[i]);
    const centroid = face.reduce<Vec3>((sum, i) => add(sum, vertices[i]), [0, 0, 0]);
    return dot(cross(sub(b, a), sub(c, a)), centroid) < 0 ? [...face].reverse() : face;
  });
  const edges = new Map<string, [number, number, number, number]>();
  oriented.forEach((face, f) =>
    face.forEach((v, k) => {
      const w = face[(k + 1) % face.length];
      const key = v < w ? `${v}-${w}` : `${w}-${v}`;
      const edge = edges.get(key);
      if (edge) edge[3] = f;
      else edges.set(key, [v, w, f, -1]);
    }),
  );
  return { vertices, faces: oriented, edges: [...edges.values()] };
}

function icosahedron(): Mesh {
  const p = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    [-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0],
    [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p],
    [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1],
  ];
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  return buildMesh(raw.map(normalize), faces);
}

function cube(): Mesh {
  const vertices: Vec3[] = [];
  for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) vertices.push([x, y, z]);
  const faces = [
    [0, 1, 3, 2], [4, 5, 7, 6], [0, 2, 6, 4],
    [1, 3, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6],
  ];
  return buildMesh(vertices, faces);
}

// ---------- Look ----------

type RGB = [number, number, number];

const PALETTE = {
  grid: '238, 240, 244',
  axisX: '242, 92, 102',
  axisY: '143, 209, 79',
  axisZ: '79, 155, 255',
  accent: '#ff7a45',
  label: '#0b0c10',
};

// Warm key light from the upper left, cool fill from the right: the same warm/cool split as the site.
// A faint warm bounce from the floor keeps the underside from going black.
const KEY = { dir: normalize([-0.55, 0.85, 0.45]), color: [1.0, 0.74, 0.58] as RGB, strength: 0.95 };
const FILL = { dir: normalize([0.75, 0.2, -0.55]), color: [0.5, 0.66, 1.0] as RGB, strength: 0.6 };
const BOUNCE = { dir: [0, -1, 0] as Vec3, color: [1.0, 0.62, 0.45] as RGB, strength: 0.22 };
const AMBIENT = 0.2;

function shade(base: RGB, normal: Vec3): string {
  const k = Math.max(0, dot(normal, KEY.dir)) * KEY.strength;
  const f = Math.max(0, dot(normal, FILL.dir)) * FILL.strength;
  const b = Math.max(0, dot(normal, BOUNCE.dir)) * BOUNCE.strength;
  const channel = (i: number) =>
    Math.round(255 * clamp(base[i] * (AMBIENT + k * KEY.color[i] + f * FILL.color[i] + b * BOUNCE.color[i]), 0, 1));
  return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
}

// ---------- Scene ----------

type Mode = 'scene' | 'game';

interface Projected {
  x: number;
  y: number;
  z: number;
}

export function mountViewport(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;
  const ctx: CanvasRenderingContext2D = context;
  const cnv: HTMLCanvasElement = canvas;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let animate = !reducedMotion.matches;
  reducedMotion.addEventListener('change', () => {
    animate = !reducedMotion.matches;
    wake();
  });

  const ico = icosahedron();
  const box = cube();
  const ICO_BASE: RGB = [0.72, 0.76, 0.84];
  const CUBE_BASE: RGB = [1.0, 0.5, 0.29];
  const ICO_RADIUS = 1.15;
  const CUBE_SIZE = 0.55;
  const ORBIT = 2.2;
  const GRAVITY = 22;

  const camera = { yaw: 0.65, pitch: 0.3, distance: 8, target: [0, 1.05, 0] as Vec3, yawVel: 0, pitchVel: 0 };
  const state = { time: 0, icoYaw: 0.4, icoPitch: 0.35, icoY: 1.55 };
  const hopper = { angle: -0.6, y: 0, vy: 0, grounded: true, rest: 0.8, squash: 0, airTime: 0, airTotal: 0, flip: false };

  let mode: Mode = 'scene';
  let width = 0;
  let height = 0;
  let dpr = 1;
  let focusX = 0.5;
  let focusY = 0.55;
  let visible = false;
  let dragging = false;
  let raf = 0;
  let last = 0;

  // Per-frame camera, refreshed by render().
  let eye: Vec3 = [0, 0, 0];
  let right: Vec3 = [1, 0, 0];
  let up: Vec3 = [0, 1, 0];
  let forward: Vec3 = [0, 0, 1];
  let focal = 1;
  const NEAR = 0.2;

  function updateCamera(): void {
    const { yaw, pitch, distance, target } = camera;
    eye = add(target, [distance * Math.cos(pitch) * Math.sin(yaw), distance * Math.sin(pitch), distance * Math.cos(pitch) * Math.cos(yaw)]);
    forward = normalize(sub(target, eye));
    right = normalize(cross(forward, [0, 1, 0]));
    up = cross(right, forward);
    focal = Math.min(height * 1.3, width * 1.2);
  }

  const toView = (p: Vec3): Vec3 => {
    const d = sub(p, eye);
    return [dot(d, right), dot(d, up), dot(d, forward)];
  };

  const project = (v: Vec3): Projected => ({ x: width * focusX + (v[0] * focal) / v[2], y: height * focusY - (v[1] * focal) / v[2], z: v[2] });

  /** Projects a polygon, or returns null if any vertex is behind the near plane. */
  function projectPolygon(points: Vec3[]): Projected[] | null {
    const out: Projected[] = [];
    for (const p of points) {
      const v = toView(p);
      if (v[2] < NEAR) return null;
      out.push(project(v));
    }
    return out;
  }

  function tracePolygon(points: Projected[]): void {
    ctx.beginPath();
    points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
  }

  /** A world-space segment clipped against the near plane, added to `path`. */
  function segment(path: Path2D, a: Vec3, b: Vec3): void {
    let va = toView(a);
    let vb = toView(b);
    if (va[2] < NEAR && vb[2] < NEAR) return;
    if (va[2] < NEAR || vb[2] < NEAR) {
      const t = (NEAR - va[2]) / (vb[2] - va[2]);
      const clipped = add(va, scale(sub(vb, va), t));
      if (va[2] < NEAR) va = clipped;
      else vb = clipped;
    }
    const pa = project(va);
    const pb = project(vb);
    path.moveTo(pa.x, pa.y);
    path.lineTo(pb.x, pb.y);
  }

  const disc = (cx: number, cz: number, r: number, steps = 40): Vec3[] =>
    Array.from({ length: steps }, (_, i) => {
      const a = (i / steps) * Math.PI * 2;
      return [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r] as Vec3;
    });

  // Grid: unit segments faded by distance from the origin, batched into a few alpha buckets.
  const GRID_HALF = 12;
  const BUCKETS = 8;

  function drawGrid(): void {
    const paths = Array.from({ length: BUCKETS }, () => new Path2D());
    const axisX = new Path2D();
    const axisZ = new Path2D();
    for (let i = -GRID_HALF; i <= GRID_HALF; i++) {
      for (let j = -GRID_HALF; j < GRID_HALF; j++) {
        // Line parallel to Z at x = i, and line parallel to X at z = i.
        for (const [a, b, axis] of [
          [[i, 0, j] as Vec3, [i, 0, j + 1] as Vec3, i === 0 ? axisZ : null],
          [[j, 0, i] as Vec3, [j + 1, 0, i] as Vec3, i === 0 ? axisX : null],
        ] as const) {
          const mid = scale(add(a, b), 0.5);
          const fade = 1 - smoothstep(3, GRID_HALF - 1, Math.hypot(mid[0], mid[2]));
          if (fade <= 0.02) continue;
          if (axis) segment(axis, a, b);
          else segment(paths[Math.min(BUCKETS - 1, Math.floor(fade * BUCKETS))], a, b);
        }
      }
    }
    ctx.lineWidth = 1;
    paths.forEach((path, k) => {
      ctx.strokeStyle = `rgba(${PALETTE.grid}, ${(0.13 * (k + 1)) / BUCKETS})`;
      ctx.stroke(path);
    });
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(${PALETTE.axisX}, 0.5)`;
    ctx.stroke(axisX);
    ctx.strokeStyle = `rgba(${PALETTE.axisZ}, 0.5)`;
    ctx.stroke(axisZ);
  }

  /** Game view: no helpers, just a soft pool of light on the ground. */
  function drawGround(): void {
    // Many faint stacked discs read as a smooth falloff without a gradient per frame.
    const RINGS = 10;
    for (let k = 0; k < RINGS; k++) {
      const poly = projectPolygon(disc(0, 0, 7.5 - k * 0.6, 64));
      if (!poly) continue;
      tracePolygon(poly);
      ctx.fillStyle = 'rgba(255, 170, 130, 0.014)';
      ctx.fill();
    }
  }

  /** Blob shadow, the classic real-time trick: bigger and lighter the higher the object. */
  function drawShadow(x: number, z: number, radius: number, heightAbove: number): void {
    const r = radius * (1 + heightAbove * 0.18);
    const alpha = 0.42 / (1 + heightAbove * 0.7);
    for (const k of [1, 0.84, 0.68, 0.52, 0.36]) {
      const poly = projectPolygon(disc(x, z, r * k, 32));
      if (!poly) continue;
      tracePolygon(poly);
      ctx.fillStyle = `rgba(0, 0, 0, ${alpha / 5})`;
      ctx.fill();
    }
  }

  interface Instance {
    mesh: Mesh;
    base: RGB;
    world: Vec3[];
    center: Vec3;
    selected: boolean;
  }

  function instance(mesh: Mesh, base: RGB, rot: Mat3, s: Vec3, position: Vec3, selected: boolean): Instance {
    const world = mesh.vertices.map((v) => add(apply(rot, [v[0] * s[0], v[1] * s[1], v[2] * s[2]]), position));
    return { mesh, base, world, center: position, selected };
  }

  function drawInstance(item: Instance): void {
    const front: boolean[] = [];
    const editor = mode === 'scene';
    item.mesh.faces.forEach((face, f) => {
      const pts = face.map((i) => item.world[i]);
      const normal = normalize(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const facing = dot(normal, sub(eye, pts[0])) > 0;
      front[f] = facing;
      if (!facing) return;
      const poly = projectPolygon(pts);
      if (!poly) return;
      tracePolygon(poly);
      const color = shade(item.base, normal);
      ctx.fillStyle = color;
      ctx.fill();
      // A hairline of the same colour hides the anti-aliasing seams between faces.
      ctx.strokeStyle = editor && item.selected ? 'rgba(255, 255, 255, 0.28)' : color;
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    if (!editor || !item.selected) return;
    // Selection outline: the silhouette edges, where a visible face meets a hidden one.
    const outline = new Path2D();
    for (const [a, b, f1, f2] of item.mesh.edges) {
      if (f2 >= 0 && front[f1] !== front[f2]) segment(outline, item.world[a], item.world[b]);
    }
    ctx.lineWidth = 2.25;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.accent;
    ctx.stroke(outline);
  }

  /** Orientation gizmo in the top-right corner, aligned with the page's content edge. */
  function drawGizmo(): void {
    // Same edge as the .wrap content: max(gutter, (width - page max) / 2), see global.css.
    const gutter = clamp(window.innerWidth * 0.04, 18, 44);
    const edge = Math.max(gutter, (width - 1200) / 2);
    const cx = width - edge - 34;
    const cy = 54;
    const len = 26;
    const axes = [
      { v: [1, 0, 0] as Vec3, color: PALETTE.axisX, label: 'X' },
      { v: [0, 1, 0] as Vec3, color: PALETTE.axisY, label: 'Y' },
      { v: [0, 0, 1] as Vec3, color: PALETTE.axisZ, label: 'Z' },
    ];
    const ends = axes.flatMap((axis) =>
      [1, -1].map((sign) => ({
        ...axis,
        positive: sign === 1,
        x: cx + dot(axis.v, right) * len * sign,
        y: cy - dot(axis.v, up) * len * sign,
        depth: dot(axis.v, forward) * sign,
      })),
    );
    ctx.beginPath();
    ctx.arc(cx, cy, len + 12, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 22, 29, 0.55)';
    ctx.fill();
    // Farthest first, so the axes pointing at the viewer are drawn on top.
    ends.sort((a, b) => b.depth - a.depth);
    ctx.font = '600 9.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const end of ends) {
      if (end.positive) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = `rgb(${end.color})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(end.x, end.y, end.positive ? 7.5 : 5, 0, Math.PI * 2);
      ctx.fillStyle = end.positive ? `rgb(${end.color})` : `rgba(${end.color}, 0.32)`;
      ctx.fill();
      if (end.positive) {
        ctx.fillStyle = PALETTE.label;
        ctx.fillText(end.label, end.x, end.y + 0.5);
      }
    }
  }

  function render(): void {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (width === 0 || height === 0) return;
    updateCamera();

    if (mode === 'scene') drawGrid();
    else drawGround();

    // Hopper transform: squash anchored at its base, stretch while airborne, a flip on big jumps.
    const crouch = animate && hopper.grounded && hopper.rest < 0.14 ? 0.16 * (1 - hopper.rest / 0.14) : 0;
    const squash = hopper.grounded ? Math.max(hopper.squash, crouch) : -Math.min(0.2, Math.abs(hopper.vy) * 0.02);
    const sy = 1 - squash;
    const sxz = 1 + squash * 0.5;
    const hx = Math.cos(hopper.angle) * ORBIT;
    const hz = Math.sin(hopper.angle) * ORBIT;
    const flip = hopper.flip && !hopper.grounded ? -Math.PI * 2 * clamp(hopper.airTime / hopper.airTotal, 0, 1) : 0;
    const hopperCenter: Vec3 = [hx, hopper.y + (CUBE_SIZE * sy) / 2, hz];

    drawShadow(0, 0, ICO_RADIUS * 0.8, state.icoY - ICO_RADIUS);
    drawShadow(hx, hz, CUBE_SIZE * 0.62, hopper.y);

    const items = [
      instance(ico, ICO_BASE, rotation(state.icoYaw, state.icoPitch, 0.2), [ICO_RADIUS, ICO_RADIUS, ICO_RADIUS], [0, state.icoY, 0], true),
      instance(box, CUBE_BASE, rotation(-hopper.angle, 0, flip), [CUBE_SIZE * sxz, CUBE_SIZE * sy, CUBE_SIZE * sxz], hopperCenter, false),
    ];
    // Convex objects that never intersect: drawing the farther one first is enough.
    items.sort((a, b) => toView(b.center)[2] - toView(a.center)[2]).forEach(drawInstance);

    if (mode === 'scene') drawGizmo();
  }

  // ---------- Simulation ----------

  function jump(velocity: number, flip: boolean): void {
    hopper.vy = velocity;
    hopper.grounded = false;
    hopper.airTime = 0;
    hopper.airTotal = (2 * velocity) / GRAVITY;
    hopper.flip = flip;
  }

  function update(dt: number): void {
    state.time += dt;
    if (animate) {
      state.icoYaw += 0.32 * dt;
      state.icoPitch = 0.35 + Math.sin(state.time * 0.6) * 0.12;
      state.icoY = 1.55 + Math.sin(state.time * 1.2) * 0.07;
    }

    if (!dragging) {
      camera.yaw += camera.yawVel * dt + (animate ? 0.035 * dt : 0);
      camera.pitch += camera.pitchVel * dt;
      const decay = Math.exp(-3.2 * dt);
      camera.yawVel *= decay;
      camera.pitchVel *= decay;
    }
    camera.pitch = clamp(camera.pitch, 0.08, 1.1);

    if (hopper.grounded) {
      if (animate) {
        hopper.rest -= dt;
        if (hopper.rest <= 0) jump(5.2, false);
      }
    } else {
      hopper.airTime += dt;
      hopper.vy -= GRAVITY * dt;
      hopper.y += hopper.vy * dt;
      hopper.angle += (hopper.flip ? 1.1 : 0.8) * dt;
      if (hopper.y <= 0) {
        const impact = -hopper.vy;
        hopper.y = 0;
        hopper.vy = 0;
        hopper.grounded = true;
        hopper.flip = false;
        hopper.squash = Math.min(0.34, impact * 0.032);
        hopper.rest = 0.55 + 0.3 * Math.abs(Math.sin(state.time * 3.1));
      }
    }
    hopper.squash *= Math.exp(-10 * dt);
  }

  /** Whether anything still moves when nothing animates by itself (reduced motion). */
  const settling = (): boolean =>
    dragging || !hopper.grounded || hopper.squash > 0.002 || Math.abs(camera.yawVel) > 0.002 || Math.abs(camera.pitchVel) > 0.002;

  function frame(now: number): void {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    raf = visible && !document.hidden && (animate || settling()) ? requestAnimationFrame(frame) : 0;
  }

  function wake(): void {
    if (raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // ---------- Layout and input ----------

  function resize(): void {
    const rect = cnv.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    // Large canvases get a lower pixel ratio: the scene is soft-edged anyway.
    dpr = Math.min(window.devicePixelRatio || 1, width * height > 900_000 ? 1.5 : 2);
    cnv.width = Math.round(width * dpr);
    cnv.height = Math.round(height * dpr);
    const style = getComputedStyle(root);
    focusX = parseFloat(style.getPropertyValue('--scene-focus-x')) || 0.5;
    focusY = parseFloat(style.getPropertyValue('--scene-focus-y')) || 0.55;
    render();
  }

  new ResizeObserver(resize).observe(cnv);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(cnv);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) wake();
  });

  // Drag to orbit; a short press without movement counts as a click and makes the cube jump.
  let pointer: { id: number; x: number; y: number; startX: number; startY: number; time: number; lastTime: number } | null = null;

  cnv.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, time: event.timeStamp, lastTime: event.timeStamp };
    cnv.setPointerCapture(event.pointerId);
    dragging = true;
    camera.yawVel = 0;
    camera.pitchVel = 0;
    root.dataset.dragging = 'true';
    wake();
  });

  cnv.addEventListener('pointermove', (event) => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    const dt = Math.max(1, event.timeStamp - pointer.lastTime) / 1000;
    camera.yaw -= dx * 0.008;
    camera.pitch = clamp(camera.pitch + dy * 0.006, 0.08, 1.1);
    camera.yawVel = (-dx * 0.008) / dt;
    camera.pitchVel = (dy * 0.006) / dt;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.lastTime = event.timeStamp;
    if (!animate) render();
  });

  const release = (event: PointerEvent) => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const moved = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY);
    const isClick = moved < 6 && event.timeStamp - pointer.time < 350;
    // A drag that stopped before release keeps no momentum.
    if (event.timeStamp - pointer.lastTime > 80) {
      camera.yawVel = 0;
      camera.pitchVel = 0;
    }
    camera.yawVel = clamp(camera.yawVel, -4, 4);
    camera.pitchVel = clamp(camera.pitchVel, -2, 2);
    pointer = null;
    dragging = false;
    delete root.dataset.dragging;
    if (isClick && event.type === 'pointerup' && hopper.grounded) jump(9, true);
    wake();
  };

  cnv.addEventListener('pointerup', release);
  cnv.addEventListener('pointercancel', release);

  root.querySelector<HTMLButtonElement>('[data-jump]')?.addEventListener('click', () => {
    if (hopper.grounded) jump(9, true);
    wake();
  });

  const modeButtons = root.querySelectorAll<HTMLButtonElement>('[data-mode]');
  modeButtons.forEach((button) =>
    button.addEventListener('click', () => {
      mode = button.dataset.mode === 'game' ? 'game' : 'scene';
      modeButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      render();
    }),
  );

  root.dataset.ready = 'true';
  resize();
}
