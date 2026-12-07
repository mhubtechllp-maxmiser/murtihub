// ==========================================================================
// NeuralGlobe — a lightweight 2D-canvas renderer for an interactive 3D node
// network wrapped around the MurtiHub logo. No WebGL, no dependencies.
//
//  • Fibonacci-distributed nodes on a sphere, linked to nearest neighbours.
//  • Split across two canvases so the back hemisphere sits behind the logo
//    and the front hemisphere in front of it.
//  • Auto-rotation, cursor lean, drag-to-spin with inertia.
//  • Light packets random-walk along the edges; a latitude scan band sweeps.
//  • pulse(x, y) sends a shockwave across the surface from the nearest node.
// ==========================================================================


function makeSprite(radius, inner, outer) {
  const size = radius * 2;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.25, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export default class NeuralGlobe {
  constructor(backCanvas, frontCanvas, { lite = false } = {}) {
    this.back = backCanvas;
    this.front = frontCanvas;
    this.bctx = backCanvas.getContext('2d');
    this.fctx = frontCanvas.getContext('2d');
    this.lite = lite;

    const count = lite ? 150 : 260;
    this.nodes = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      this.nodes.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, sx: 0, sy: 0, sz: 0, s: 1, flash: 0 });
    }

    // Nearest-neighbour edges (computed once).
    const k = 3;
    const seen = new Set();
    this.edges = [];
    this.adj = this.nodes.map(() => []);
    for (let i = 0; i < count; i++) {
      const a = this.nodes[i];
      const best = [];
      for (let j = 0; j < count; j++) {
        if (i === j) continue;
        const b = this.nodes[j];
        const d = a.x * b.x + a.y * b.y + a.z * b.z;
        best.push([d, j]);
      }
      best.sort((p, q) => q[0] - p[0]);
      for (let n = 0; n < k; n++) {
        const j = best[n][1];
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const e = this.edges.length;
        this.edges.push([i, j]);
        this.adj[i].push(e);
        this.adj[j].push(e);
      }
    }

    this.packets = Array.from({ length: lite ? 8 : 16 }, () => this.spawnPacket());
    this.waves = [];

    // Rotation state
    this.rotY = 0.6;
    this.rotX = -0.32;
    this.velY = 0;
    this.velX = 0;
    this.lean = { x: 0, y: 0 };
    this.pointer = null; // canvas-space pointer {x, y} or null

    this.sprites = {
      node: makeSprite(10, 'rgba(235,245,255,1)', 'rgba(110,170,255,0.55)'),
      packet: makeSprite(16, 'rgba(255,255,255,1)', 'rgba(120,180,255,0.7)'),
      warm: makeSprite(14, 'rgba(255,246,232,1)', 'rgba(255,190,130,0.45)'),
    };

    this.resize();
  }

  spawnPacket() {
    const e = Math.floor(Math.random() * this.edges.length);
    return { e, dir: Math.random() < 0.5 ? 1 : -1, t: Math.random(), speed: 0.35 + Math.random() * 0.5 };
  }

  resize() {
    const rect = this.back.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, this.lite ? 1.25 : 1.75);
    this.w = rect.width;
    this.h = rect.height;
    [this.back, this.front].forEach((c) => {
      c.width = Math.max(1, Math.round(rect.width * dpr));
      c.height = Math.max(1, Math.round(rect.height * dpr));
    });
    this.bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cx = this.w / 2;
    this.cy = this.h / 2;
    this.R = Math.min(this.w, this.h) * 0.415;
  }

  setLean(x, y) {
    this.lean.x = x;
    this.lean.y = y;
  }

  setPointer(p) {
    this.pointer = p;
  }

  spin(dx, dy) {
    this.velY += dx * 0.0009;
    this.velX += dy * 0.0006;
  }

  // Shockwave from the front node nearest to canvas point (x, y).
  pulse(x, y) {
    let best = null;
    let bestD = Infinity;
    for (const n of this.nodes) {
      if (n.sz < 0) continue;
      const d = (n.sx - x) ** 2 + (n.sy - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    if (!best) return;
    this.waves.push({ ox: best.x, oy: best.y, oz: best.z, age: 0 });
    if (this.waves.length > 4) this.waves.shift();
  }

  update(dt, time) {
    // Auto-rotation + inertia + lean toward the cursor.
    this.velY *= Math.pow(0.04, dt);
    this.velX *= Math.pow(0.04, dt);
    this.rotY += (0.16 + this.velY * 60) * dt;
    const targetX = -0.32 + this.lean.y * 0.22;
    this.rotX += (targetX - this.rotX) * Math.min(1, dt * 2.5) + this.velX * 60 * dt;
    this.rotX = Math.max(-1.1, Math.min(0.6, this.rotX));

    const ry = this.rotY + this.lean.x * 0.35;
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);
    const f = 3.2;

    for (const n of this.nodes) {
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const y2 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const s = f / (f - z2);
      n.sx = this.cx + x1 * this.R * s;
      n.sy = this.cy + y2 * this.R * s;
      n.sz = z2;
      n.s = s;
      n.flash = 0;
    }

    // Shockwaves travel across the surface by great-circle distance.
    for (const w of this.waves) w.age += dt;
    this.waves = this.waves.filter((w) => w.age < 2.2);
    if (this.waves.length) {
      for (const n of this.nodes) {
        let fl = 0;
        for (const w of this.waves) {
          const ang = Math.acos(Math.max(-1, Math.min(1, n.x * w.ox + n.y * w.oy + n.z * w.oz)));
          const front = w.age * 2.1;
          const d = (ang - front) / 0.22;
          fl = Math.max(fl, Math.exp(-d * d) * (1 - w.age / 2.2));
        }
        n.flash = fl;
      }
    }

    for (const p of this.packets) {
      p.t += p.speed * dt;
      if (p.t >= 1) {
        const [a, b] = this.edges[p.e];
        const end = p.dir === 1 ? b : a;
        const options = this.adj[end];
        p.e = options[Math.floor(Math.random() * options.length)];
        p.dir = this.edges[p.e][0] === end ? 1 : -1;
        p.t = 0;
      }
    }

    this.scan = Math.sin(time * 0.45) * 0.95;
  }

  // Fade elements that would cover the logo, so the brand mark stays legible.
  logoMask(x, y) {
    const dx = (x - this.cx) / (this.R * 0.62);
    const dy = (y - this.cy) / (this.R * 0.66);
    const d = Math.sqrt(dx * dx + dy * dy);
    return d >= 1 ? 1 : 0.08 + 0.92 * d * d;
  }

  draw() {
    const { bctx, fctx, nodes, edges } = this;
    bctx.clearRect(0, 0, this.w, this.h);
    fctx.clearRect(0, 0, this.w, this.h);

    // Edges
    bctx.lineWidth = 0.7;
    fctx.lineWidth = 0.9;
    for (let i = 0; i < edges.length; i++) {
      const a = nodes[edges[i][0]];
      const b = nodes[edges[i][1]];
      const z = (a.sz + b.sz) / 2;
      const fl = Math.max(a.flash, b.flash);
      if (z < 0) {
        const al = 0.07 + (1 + z) * 0.08 + fl * 0.4;
        bctx.strokeStyle = `rgba(90,140,235,${al.toFixed(3)})`;
        bctx.beginPath();
        bctx.moveTo(a.sx, a.sy);
        bctx.lineTo(b.sx, b.sy);
        bctx.stroke();
      } else {
        const m = this.logoMask((a.sx + b.sx) / 2, (a.sy + b.sy) / 2);
        const al = (0.2 + z * 0.22 + fl * 0.7) * m;
        fctx.strokeStyle = fl > 0.2 ? `rgba(220,236,255,${al.toFixed(3)})` : `rgba(130,180,255,${al.toFixed(3)})`;
        fctx.beginPath();
        fctx.moveTo(a.sx, a.sy);
        fctx.lineTo(b.sx, b.sy);
        fctx.stroke();
      }
    }

    // Cursor tethers: nearby front nodes reach toward the pointer.
    const p = this.pointer;
    const near = [];
    if (p) {
      for (const n of nodes) {
        if (n.sz < -0.05) continue;
        const d = Math.hypot(n.sx - p.x, n.sy - p.y);
        if (d < 140) near.push([d, n]);
      }
      near.sort((q, r) => q[0] - r[0]);
      fctx.lineWidth = 1;
      for (let i = 0; i < Math.min(near.length, 8); i++) {
        const [d, n] = near[i];
        const al = (1 - d / 140) * 0.75;
        fctx.strokeStyle = `rgba(190,220,255,${al.toFixed(3)})`;
        fctx.beginPath();
        fctx.moveTo(n.sx, n.sy);
        fctx.lineTo(p.x, p.y);
        fctx.stroke();
      }
    }

    // Nodes
    const spr = this.sprites.node;
    for (const n of nodes) {
      const inScan = Math.exp(-(((n.y - this.scan) / 0.06) ** 2));
      let hover = 0;
      if (p && n.sz >= -0.05) {
        const d = Math.hypot(n.sx - p.x, n.sy - p.y);
        if (d < 140) hover = 1 - d / 140;
      }
      const boost = Math.max(n.flash, inScan * 0.6, hover);
      if (n.sz < 0) {
        const al = 0.18 + (1 + n.sz) * 0.25 + boost * 0.4;
        const r = (1.6 + boost * 2) * n.s;
        bctx.globalAlpha = Math.min(1, al);
        bctx.drawImage(spr, n.sx - r * 2, n.sy - r * 2, r * 4, r * 4);
      } else {
        const m = this.logoMask(n.sx, n.sy);
        const al = (0.55 + n.sz * 0.45 + boost * 0.6) * Math.max(m, boost * 0.8);
        const r = (2 + n.sz * 1.2 + boost * 3) * n.s;
        fctx.globalAlpha = Math.min(1, al);
        fctx.drawImage(spr, n.sx - r * 2, n.sy - r * 2, r * 4, r * 4);
      }
    }

    // Light packets
    const pk = this.sprites.packet;
    const warm = this.sprites.warm;
    this.packets.forEach((pkt, i) => {
      const [ia, ib] = this.edges[pkt.e];
      const a = nodes[pkt.dir === 1 ? ia : ib];
      const b = nodes[pkt.dir === 1 ? ib : ia];
      const x = a.sx + (b.sx - a.sx) * pkt.t;
      const y = a.sy + (b.sy - a.sy) * pkt.t;
      const z = a.sz + (b.sz - a.sz) * pkt.t;
      const ctx = z < 0 ? bctx : fctx;
      const m = z < 0 ? 0.45 : this.logoMask(x, y);
      const r = z < 0 ? 5 : 8;
      ctx.globalAlpha = Math.min(1, (z < 0 ? 0.5 : 0.95) * m);
      ctx.drawImage(i % 5 === 0 ? warm : pk, x - r, y - r, r * 2, r * 2);
    });

    bctx.globalAlpha = 1;
    fctx.globalAlpha = 1;
  }
}

