/**
 * Every 3D composition on the site is the same set of blocks in a different
 * arrangement. A shape is computed once; the scene only blends between two.
 */
import { Color } from "three";

export type ShapeName =
  | "wave"
  | "voice"
  | "document"
  | "review"
  | "approved"
  | "kernel"
  | "people"
  | "board"
  | "stack"
  | "interface"
  | "ball"
  | "network"
  | "line";

/** Adjusts [x, y, z, sx, sy, sz] of block i at time t, in place. */
type Live = (i: number, t: number, out: Float32Array) => void;
type Vec3 = [number, number, number];

export type Shape = {
  /** 6 numbers per block: position, then size, in shape units */
  data: Float32Array;
  /** Linear rgb per block */
  color: Float32Array;
  rot: Vec3;
  /** Projected size, centre and back plane after rotation */
  w: number;
  h: number;
  cx: number;
  cy: number;
  back: number;
  fit: "contain" | "cover";
  live?: Live;
};

/** x, y, z, width, height, depth, colour */
type Block = [number, number, number, number, number, number, string];

const PAPER = "#f7f9fa";
const MIST = "#c3ccd6";
const INK = "#14203a";
const SIGNAL = "#e63e1a";

/** Small seeded generator, so every visit builds identical shapes. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Same result as three's default "XYZ" Euler order. */
function rotate([x, y, z]: Vec3, [rx, ry, rz]: Vec3): Vec3 {
  const x1 = x * Math.cos(rz) - y * Math.sin(rz);
  const y1 = x * Math.sin(rz) + y * Math.cos(rz);
  const x2 = x1 * Math.cos(ry) + z * Math.sin(ry);
  const z2 = -x1 * Math.sin(ry) + z * Math.cos(ry);
  return [
    x2,
    y1 * Math.cos(rx) - z2 * Math.sin(rx),
    y1 * Math.sin(rx) + z2 * Math.cos(rx),
  ];
}

function finish(
  blocks: Block[],
  n: number,
  opts: {
    rot: Vec3;
    fit?: Shape["fit"];
    /** Frame a part of the shape instead of all of it */
    view?: Pick<Shape, "w" | "h" | "cx" | "cy">;
    live?: (list: Block[]) => Live;
  },
): Shape {
  const { rot } = opts;
  const rand = seeded(7);
  if (process.env.NODE_ENV !== "production" && blocks.length > n)
    console.warn(`Shape needs ${blocks.length} blocks but only ${n} exist`);
  const list = blocks.slice(0, n);

  // Spare blocks hide, at zero size, inside visible ones
  const visible = list.length;
  while (list.length < n) {
    const b = list[Math.floor(rand() * visible)];
    list.push([b[0], b[1], b[2], 0, 0, 0, b[6]]);
  }

  // The same left-to-right order everywhere keeps the morphs coherent
  const sorted = list
    .map((b) => ({ b, key: b[0] + (rand() - 0.5) * 6 }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.b);

  const data = new Float32Array(n * 6);
  const color = new Float32Array(n * 3);
  const c = new Color();
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let back = Infinity;
  sorted.forEach((b, i) => {
    for (let k = 0; k < 6; k++) data[i * 6 + k] = b[k] as number;
    c.set(b[6]).toArray(color, i * 3);
    if (!b[3]) return;
    for (let corner = 0; corner < 8; corner++) {
      const p = rotate(
        [
          b[0] + (corner & 1 ? 0.5 : -0.5) * b[3],
          b[1] + (corner & 2 ? 0.5 : -0.5) * b[4],
          b[2] + (corner & 4 ? 0.5 : -0.5) * b[5],
        ],
        rot,
      );
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
      back = Math.min(back, p[2]);
    }
  });

  return {
    data,
    color,
    rot,
    back,
    w: x1 - x0,
    h: y1 - y0,
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
    fit: opts.fit ?? "contain",
    ...opts.view,
    live: opts.live?.(sorted),
  };
}

/* Hero: a field of columns carrying a travelling wave. One row is live. */
function wave(n: number) {
  const big = n > 2000;
  const cols = big ? 72 : 50;
  const rows = Math.floor(n / cols);
  const half = cols / 2;
  const liveRow = Math.floor(rows * 0.42);
  const height = (x: number, z: number, t: number, live: boolean) => {
    // Calm along the back edge, so the horizon stays clear of the text above
    const calm = Math.min(1, 0.3 + (z + rows / 2) / 14);
    const env = 0.35 + 0.65 * Math.exp(-((x / (half * 0.75)) ** 2));
    const a = Math.sin(x * 0.2 - t * 0.9 + z * 0.09);
    const b = Math.sin(x * 0.09 + t * 0.45 - z * 0.24);
    return 0.7 + env * calm * (3.4 + 2.2 * a + 1.3 * b) + (live ? 1.2 : 0);
  };
  const list: Block[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = c - half + 0.5;
      const z = r - rows / 2 + 0.5;
      const h = height(x, z, 0, r === liveRow);
      list.push([x, h / 2, z, 0.8, h, 0.8, r === liveRow ? SIGNAL : PAPER]);
    }
  return finish(list, n, {
    rot: [0.62, -0.25, 0],
    fit: "cover",
    view: big
      ? { w: 57, h: 22, cx: 0, cy: 9.6 }
      : { w: 36, h: 16, cx: 0, cy: 5 },
    live: (s) => (i, t, out) => {
      const h = height(s[i][0], s[i][2], t, s[i][6] === SIGNAL);
      out[1] = h / 2;
      out[4] = h;
    },
  });
}

/* CareTorter, recording: two people taking turns to speak */
function voice(n: number) {
  const big = n > 2000;
  const cols = big ? 62 : 42;
  const max = big ? 14 : 10;
  const rand = seeded(23);
  const turns: [number, number, string][] = [
    [0, 0.31, INK],
    [0.36, 0.6, SIGNAL],
    [0.65, 1, INK],
  ];
  const list: Block[] = [];
  for (let c = 0; c < cols; c++) {
    const u = c / (cols - 1);
    const turn = turns.find(([a, b]) => u >= a && u <= b);
    let half = 1;
    if (turn) {
      const v = (u - turn[0]) / (turn[1] - turn[0]);
      const syllable = 0.45 + 0.55 * Math.abs(Math.sin(v * 9 + turn[0] * 20));
      const swell = Math.sqrt(Math.sin(Math.PI * (v * 0.92 + 0.04)));
      half = 1 + max * swell * syllable * (0.65 + 0.35 * rand());
    }
    const k = Math.max(1, Math.round(half));
    for (let y = -k; y < k; y++)
      for (let z = 0; z < 2; z++)
        list.push([
          c - cols / 2,
          y + 0.5,
          z,
          0.74,
          0.86,
          0.86,
          turn ? turn[2] : MIST,
        ]);
  }
  return finish(list, n, {
    rot: [0.22, -0.42, 0],
    live: (s) => (i, t, out) => {
      const k = 0.88 + 0.16 * Math.sin(t * 2.6 + s[i][0] * 0.55);
      out[1] *= k;
      out[4] *= k;
    },
  });
}

/* CareTorter: the conversation becomes a page, is reviewed, is approved */
function page(n: number, mode: "document" | "review" | "approved") {
  const big = n > 2000;
  const W = big ? 38 : 26;
  const H = big ? 48 : 34;
  const m = big ? 4 : 3;
  const rand = seeded(91);
  const list: Block[] = [];
  const put = (x: number, y: number, z: number, depth: number, col: string) =>
    list.push([x - W / 2 + 0.5, H / 2 - y - 0.5, z, 0.9, 0.9, depth, col]);

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      list.push([x - W / 2 + 0.5, H / 2 - y - 0.5, 0, 1, 1, 1, PAPER]);
  for (let y = m; y < m + 2; y++)
    for (let x = m; x < W * 0.55; x++) put(x, y, 1.2, 1.4, INK);

  let line = 0;
  for (let y = m + 5; y < H - m; y += 3, line++) {
    if (line % 5 === 4) continue; // paragraph break
    const end = line % 5 === 3 ? W * 0.55 : W - m;
    const flagged = mode === "review" && [2, 6, 7].includes(line);
    let gap = 3 + Math.floor(rand() * 5);
    for (let x = m; x < end; x++) {
      if (gap-- === 0) {
        gap = 3 + Math.floor(rand() * 6);
        continue;
      }
      if (mode === "approved" && y > H * 0.6 && x > W * 0.42) continue;
      put(x, y, flagged ? 6 : 1, 1, flagged ? SIGNAL : INK);
    }
  }

  if (mode === "approved") {
    const s = big ? 1 : 0.72;
    const stroke = (ax: number, ay: number, bx: number, by: number) => {
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.1);
      for (let i = 0; i <= steps; i++)
        for (let k = 0; k < 3; k++) {
          const u = i / steps;
          put(
            W * 0.5 + (ax + (bx - ax) * u) * s,
            H * 0.8 + (ay + (by - ay) * u + k) * s,
            2,
            2.4,
            SIGNAL,
          );
        }
    };
    stroke(0, 0, 5, 5);
    stroke(5, 5, 15, -7);
  }
  return finish(list, n, { rot: [0.3, -0.5, 0.06] });
}

/* Care Kernel: features built around one core */
function kernel(n: number) {
  const list: Block[] = [];
  const hollow = (o: Vec3, k: Vec3, col: string) => {
    for (let x = 0; x < k[0]; x++)
      for (let y = 0; y < k[1]; y++)
        for (let z = 0; z < k[2]; z++) {
          const at = [x, y, z];
          if (!at.some((v, d) => v === 0 || v === k[d] - 1)) continue;
          list.push([
            o[0] + x - (k[0] - 1) / 2,
            o[1] + y - (k[1] - 1) / 2,
            o[2] + z - (k[2] - 1) / 2,
            0.92,
            0.92,
            0.92,
            col,
          ]);
        }
  };
  hollow([0, 0, 0], [7, 7, 7], SIGNAL);
  const d = 8.2;
  for (const x of [-d, d])
    for (const y of [-d, d])
      for (const z of [-d, d])
        // The nearest corner stays open, so the core is visible
        if (y + z - x < 2 * d) hollow([x, y, z], [5, 5, 5], PAPER);
  for (const s of [-d - 1, d + 1]) {
    hollow([s, 0, 0], [2, 5, 5], INK);
    hollow([0, s, 0], [5, 2, 5], INK);
    hollow([0, 0, s], [5, 5, 2], INK);
  }
  return finish(list, n, {
    rot: [0.56, 0.72, 0],
    live: (s) => (i, t, out) => {
      if (s[i][6] === SIGNAL) return;
      const k = 1.05 + 0.05 * Math.sin(t * 0.9);
      out[0] *= k;
      out[1] *= k;
      out[2] *= k;
    },
  });
}

/* HR system: people and how they connect */
function people(n: number) {
  const list: Block[] = [];
  const person = (ox: number, oy: number, col: string) => {
    for (let z = -1; z <= 1; z++) {
      for (let x = -1; x <= 1; x++)
        for (let y = 0; y < 3; y++)
          list.push([ox + x, oy + 4.2 + y, z, 0.94, 0.94, 0.94, col]);
      for (let y = 0; y < 3; y++) {
        const half = y === 2 ? 2 : 3;
        for (let x = -half; x <= half; x++)
          list.push([ox + x, oy + y - 0.6, z, 0.94, 0.94, 0.94, col]);
      }
    }
  };
  const across = (a: number, b: number, y: number) => {
    for (let x = a; x <= b; x++) list.push([x, y, 0, 1, 0.5, 0.5, INK]);
  };
  const down = (x: number, y0: number, y1: number) => {
    for (let y = y0; y <= y1; y++) list.push([x, y, 0, 0.5, 1, 0.5, INK]);
  };
  person(0, 15, SIGNAL);
  down(0, 11, 13);
  across(-16, 16, 11);
  for (const mid of [-16, 0, 16]) {
    down(mid, 8, 11);
    person(mid, 0, INK);
    down(mid, -4, -2);
    across(mid - 4, mid + 4, -4);
    for (const x of [mid - 4, mid + 4]) {
      down(x, -7, -4);
      person(x, -15, PAPER);
    }
  }
  return finish(list, n, { rot: [0.3, 0.42, 0] });
}

/* Task management: a card moving across a board */
function board(n: number) {
  const list: Block[] = [];
  for (const cx of [-13, 0, 13])
    for (let x = 0; x < 11; x++)
      for (let y = 0; y < 32; y++)
        list.push([cx + x - 5, y - 15.5, 0, 1, 1, 1, PAPER]);
  const card = (cx: number, top: number, col: string, z = 1.4) => {
    for (let x = 0; x < 9; x++)
      for (let y = 0; y < 5; y++)
        list.push([cx + x - 4, top - y, z, 0.96, 0.96, 1.2, col]);
  };
  for (const y of [14, 7.5]) card(-13, y, INK);
  card(0, 14, INK);
  for (const y of [14, 7.5]) card(13, y, INK);
  card(0, 7.5, SIGNAL, 4);
  return finish(list, n, {
    rot: [0.34, -0.5, 0.05],
    live: (s) => (i, t, out) => {
      if (s[i][6] !== SIGNAL) return;
      // Rests in one column, then slides to the next
      const u = Math.min(1, Math.max(0, 0.5 + 0.9 * Math.cos(t * 0.7)));
      const e = u * u * (3 - 2 * u);
      out[0] -= 13 * (1 - e);
      out[1] -= 6.5 * (1 - e);
      out[2] += 2.5 * Math.sin(Math.PI * e);
    },
  });
}

/* Experience: interface, API and database as one stack */
function stack(n: number, mode: "stack" | "interface") {
  const S = n > 2000 ? 24 : 16;
  const front = mode === "interface";
  const gap = S * 0.56;
  const h = S / 2 - 0.5;
  const list: Block[] = [];
  const slab = (y: number, col: string) => {
    for (let x = 0; x < S; x++)
      for (let z = 0; z < S; z++) list.push([x - h, y, z - h, 1, 0.9, 1, col]);
  };
  const box = (
    x0: number,
    z0: number,
    w: number,
    d: number,
    y: number,
    tall: number,
    col: string,
  ) => {
    for (let x = 0; x < w; x++)
      for (let z = 0; z < d; z++)
        list.push([
          x0 + x - h,
          y + 0.45 + tall / 2,
          z0 + z - h,
          0.96,
          tall,
          0.96,
          col,
        ]);
  };

  // Interface: header, side menu, main panel and two cards
  const top = front ? gap * 1.25 : gap;
  const q = S / 8;
  const left = Math.round(q + 4);
  const below = Math.round(q * 2) + 6;
  const half = Math.floor((S - left - 2) / 2);
  slab(top, PAPER);
  box(1, 1, S - 2, 2, top, 1, INK);
  box(1, 4, q + 1, S - 5, top, 1, front ? INK : MIST);
  box(left, 4, S - left - 1, below - 5, top, front ? 2.4 : 1.6, SIGNAL);
  box(left, below, half, S - below - 1, top, 1, INK);
  box(left + half + 1, below, S - left - half - 2, S - below - 1, top, 1, INK);

  // API: a grid of services
  const under = front ? MIST : PAPER;
  const detail = front ? MIST : INK;
  slab(0, under);
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++)
      box(
        Math.round((a + 0.5) * (S / 4) - 1),
        Math.round((b + 0.5) * (S / 4) - 1),
        2,
        2,
        0,
        2,
        detail,
      );

  // Database: four storage drums
  slab(-gap, under);
  const r = S * 0.17;
  const reach = Math.ceil(r);
  for (const ax of [-1, 1])
    for (const az of [-1, 1])
      for (let x = -reach; x <= reach; x++)
        for (let z = -reach; z <= reach; z++)
          if (x * x + z * z <= r * r)
            list.push([
              ax * S * 0.25 + x,
              -gap + 2.2,
              az * S * 0.25 + z,
              1,
              3.4,
              1,
              detail,
            ]);

  // Two requests running through all three layers
  if (!front)
    for (let y = -gap; y <= top; y++) {
      list.push([-h - 1.6, y, h - 3, 0.9, 0.6, 0.9, SIGNAL]);
      list.push([3 - h, y, h + 1.6, 0.9, 0.6, 0.9, SIGNAL]);
    }
  return finish(list, n, { rot: [0.56, Math.PI / 4, 0] });
}

/* About: a football and a bouncing table tennis ball */
function ball(n: number) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const unit = (v: Vec3) => {
    const l = Math.hypot(...v);
    return v.map((a) => a / l) as Vec3;
  };
  const pent: Vec3[] = [];
  const hex: Vec3[] = [];
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      pent.push(
        unit([0, a, b * phi]),
        unit([a, b * phi, 0]),
        unit([b * phi, 0, a]),
      );
      hex.push(
        unit([0, a * phi, b / phi]),
        unit([a * phi, b / phi, 0]),
        unit([b / phi, 0, a * phi]),
      );
      for (const c of [-1, 1]) hex.push(unit([a, b, c]));
    }
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const onSphere = (k: number, total: number): Vec3 => {
    const y = 1 - (2 * k + 1) / total;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(golden * k) * r, y, Math.sin(golden * k) * r];
  };

  const small = Math.floor(n * 0.06);
  const count = n - small;
  const R = 16;
  const size = R * Math.sqrt((4 * Math.PI) / count) * 0.92;
  const list: Block[] = [];
  for (let k = 0; k < count; k++) {
    const p = onSphere(k, count);
    const toPent = Math.max(...pent.map((f) => dot(f, p)));
    // Hexagon faces of a real football sit slightly closer to the centre
    const toHex = hex.map((f) => dot(f, p) * 1.0265).sort((a, b) => b - a);
    const isPent = toPent > toHex[0];
    const seam = !isPent && toHex[0] - toHex[1] < 0.03;
    list.push([
      p[0] * R,
      p[1] * R,
      p[2] * R,
      size,
      size,
      size,
      isPent ? INK : seam ? "#8d9aab" : PAPER,
    ]);
  }
  const s = 3 * Math.sqrt((4 * Math.PI) / small);
  for (let k = 0; k < small; k++) {
    const p = onSphere(k, small);
    list.push([p[0] * 3 + 21, p[1] * 3 + 9, p[2] * 3, s, s, s, SIGNAL]);
  }
  return finish(list, n, {
    rot: [0.3, 0.3, 0],
    live: (l) => (i, t, out) => {
      if (l[i][6] === SIGNAL) {
        out[1] -= 22 * (1 - Math.abs(Math.cos(t * 1.7)));
        return;
      }
      const c = Math.cos(t * 0.25);
      const d = Math.sin(t * 0.25);
      const [x, , z] = out;
      out[0] = x * c + z * d;
      out[2] = z * c - x * d;
    },
  });
}

/* Education and skills: a small neural network with signals moving through */
function network(n: number) {
  const layers = [3, 5, 5, 2];
  const dots = n > 2000 ? 22 : 12;
  const rand = seeded(5);
  const list: Block[] = [];
  const phase = new Map<Block, number>();
  const at = (l: number, k: number): Vec3 => [
    (l - 1.5) * 15,
    (k - (layers[l] - 1) / 2) * 9.5,
    Math.sin(l * 2.1 + k * 1.7) * 5,
  ];
  layers.forEach((nodes, l) => {
    for (let k = 0; k < nodes; k++) {
      const [x, y, z] = at(l, k);
      const col = l === 3 && k === 1 ? SIGNAL : INK;
      for (let a = -1.2; a < 2; a += 1.2)
        for (let b = -1.2; b < 2; b += 1.2)
          for (let c = -1.2; c < 2; c += 1.2)
            list.push([x + a, y + b, z + c, 1.12, 1.12, 1.12, col]);
      for (let j = 0; j < (layers[l + 1] ?? 0); j++) {
        const q = at(l + 1, j);
        const hot = rand() < 0.2;
        const start = rand();
        const s = hot ? 0.62 : 0.42;
        for (let d = 1; d <= dots; d++) {
          const u = 0.12 + (0.76 * d) / dots;
          const b: Block = [
            x + (q[0] - x) * u,
            y + (q[1] - y) * u,
            z + (q[2] - z) * u,
            s,
            s,
            s,
            hot ? SIGNAL : "#8d9aab",
          ];
          if (hot) phase.set(b, u + start);
          list.push(b);
        }
      }
    }
  });
  return finish(list, n, {
    rot: [0.12, -0.45, 0],
    live: (s) => (i, t, out) => {
      const p = phase.get(s[i]);
      if (p === undefined) return;
      const f = (((p - t * 0.45) % 1) + 1) % 1;
      const k = 0.8 + 1.5 * Math.exp(-(((f - 0.5) / 0.12) ** 2));
      out[3] *= k;
      out[4] *= k;
      out[5] *= k;
    },
  });
}

/* Contact: the signal at rest */
function line(n: number) {
  const cols = Math.floor(n / 10);
  const list: Block[] = [];
  for (let c = 0; c < cols; c++)
    for (let z = 0; z < 5; z++)
      for (let y = 0; y < 2; y++)
        list.push([c - cols / 2, y, z, 0.9, 0.96, 0.9, SIGNAL]);
  return finish(list, n, { rot: [0.6, 0, 0], fit: "cover" });
}

export function buildShape(name: ShapeName, n: number): Shape {
  switch (name) {
    case "wave":
      return wave(n);
    case "voice":
      return voice(n);
    case "document":
    case "review":
    case "approved":
      return page(n, name);
    case "kernel":
      return kernel(n);
    case "people":
      return people(n);
    case "board":
      return board(n);
    case "stack":
    case "interface":
      return stack(n, name);
    case "ball":
      return ball(n);
    case "network":
      return network(n);
    case "line":
      return line(n);
  }
}
