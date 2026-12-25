// Drag-to-turn viewer: photoreal frames rendered in advance, plus a matching camera so homes and parts can be clicked.
// Plain canvas 2D. No WebGL anywhere.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const small = innerWidth < 720;
const pos = (R, h, dy=0) => d => { const q = d*Math.PI/180; return [R*Math.sin(q), -R*Math.cos(q)+dy, h]; };
export const SETS = {
  bird:{ n:60, w:1536, h:864, cam:pos(235,128,-4), aim:[0,-2,24], lens:36 }, low:{ n:60, w:1536, h:864, cam:pos(200,19,-4), aim:[0,0,38], lens:35 }, dusk:{ n:36, w:1536, h:864, cam:pos(200,19,-4), aim:[0,0,38], lens:35 },
  cut:{ n:36, w:1536, h:864, cam:pos(27,29), aim:[0,0,-.6], lens:25 },
  pump:{ n:36, w:1280, h:800, mask:1 }, pumpx:{ n:36, w:1280, h:800, mask:1 }, pumpt:{ n:12, w:1280, h:800, mask:1 }, sofatwo:{ n:36, w:1280, h:800, mask:1, zoom:1.1 }, sofathree:{ n:36, w:1280, h:800, mask:1, zoom:1.1 }, sofacorner:{ n:36, w:1280, h:800, mask:1, zoom:1.1 } };
const cache = new Map(), pad = i => String(i).padStart(2,'0');
export function frame(set, i, ext='webp') {
  const url = `img/ring/${set}/${small && !SETS[set].mask ? 's' : ''}${pad(i)}.${ext}`; let e = cache.get(url);
  if (!e) { const im = new Image(); im.decoding = 'async'; e = { im, ok:false, p:new Promise(r => { im.onload = () => { e.ok = true; r(im); }; im.onerror = () => { cache.delete(url); r(null); }; }) }; im.src = url; cache.set(url, e); }
  return e;
}
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm = a => { const l = Math.hypot(...a); return a.map(v => v/l); };
export class Turn {
  constructor(canvas, o) {
    Object.assign(this, { canvas, ctx:canvas.getContext('2d'), set:o.set, at:o.at||0, v:0, draw:o.draw, onTap:o.onTap, onHover:o.onHover, onTurn:o.onTurn, focus:o.focus||[.5,.5], dirty:true, live:false });
    canvas.tabIndex = 0; canvas.style.touchAction = 'pan-y'; let sx, sy, last, lt, moved, id = null;
    canvas.addEventListener('pointerdown', e => { id = e.pointerId; sx = last = e.clientX; sy = e.clientY; lt = e.timeStamp; moved = false; this.v = 0; this.auto = 0; });
    canvas.addEventListener('pointermove', e => {
      if (id !== e.pointerId) { if (e.pointerType === 'mouse' && this.onHover) this.onHover(...this.local(e)); return; }
      if (!moved && Math.hypot(e.clientX-sx, e.clientY-sy) < 5) return; if (!moved) { moved = true; canvas.setPointerCapture(id); canvas.classList.add('grab'); this.onHover?.(-1,-1); }
      const dx = e.clientX-last, k = this.n*.62/this.canvas.clientWidth; this.at -= dx*k; const dt = Math.max(8, e.timeStamp-lt); this.v = -dx*k/dt*16; last = e.clientX; lt = e.timeStamp; this.kick();
    });
    const up = e => { if (id !== e.pointerId) return; id = null; canvas.classList.remove('grab'); if (!moved) { this.v = 0; if (e.type === 'pointerup') this.onTap?.(...this.local(e)); } else if (e.timeStamp-lt > 90 || reduced) this.v = 0; this.kick(); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', () => id === null && this.onHover?.(-1,-1));
    canvas.addEventListener('keydown', e => { const d = { ArrowLeft:1, ArrowRight:-1 }[e.key]; if (d) { e.preventDefault(); this.nudge(d*this.n/24); } });
    new ResizeObserver(() => { this.size(); }).observe(canvas); this.size();
    new IntersectionObserver(e => { this.live = e[0].isIntersecting; if (this.live) { this.load(); this.kick(); } }, { rootMargin:'300px' }).observe(canvas);
  }
  get S() { return SETS[this.set]; } get n() { return this.S.n; } get deg() { return this.i*360/this.n; }
  local(e) { const b = this.canvas.getBoundingClientRect(); return [e.clientX-b.left, e.clientY-b.top]; }
  size() { const c = this.canvas, d = Math.min(devicePixelRatio||1, 2), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; if (c.width !== Math.round(w*d) || c.height !== Math.round(h*d)) { c.width = Math.round(w*d); c.height = Math.round(h*d); } this.d = d; this.dirty = true; this.kick(); }
  // where the picture sits on the canvas (cover, kept on the focus point)
  fit() { const { w, h } = this.S, W = this.canvas.clientWidth, H = this.canvas.clientHeight, k = Math.max(W/w, H/h)*(this.S.zoom||1); return { k, x:(W-w*k)*this.focus[0], y:(H-h*k)*this.focus[1] }; }
  use(set, at) { const same = this.set === set; if (!same) { const r = this.at/this.n; this.set = set; this.at = at ?? r*this.n; } else if (at !== undefined) this.at = at; this.load(); this.dirty = true; this.kick(); return this; }
  async load() { // nearest frame first, then every 6th, then the gaps
    const set = this.set, n = this.n, c = Math.round(this.at); if (this.loading === set) return; this.loading = set; const m = ((c%n)+n)%n; await frame(set, m).p; this.dirty = true; this.kick(); this.canvas.closest('[data-loading]')?.removeAttribute('data-loading');
    const order = [], seen = new Set([m]); for (const s of [6,3,1]) for (let k = 0; k <= n/2; k += s) for (const q of [m+k, m-k]) { const j = ((q%n)+n)%n; if (!seen.has(j)) { seen.add(j); order.push(j); } }
    let k = 0; const next = async () => { while (k < order.length && this.set === set) { const j = order[k++]; await frame(set, j).p; if (!frame(set, this.i).ok || this.drawn !== this.i) { this.dirty = true; this.kick(); } } }; await Promise.all([next(),next(),next(),next()]); if (this.loading === set) this.loading = null; this.full = set;
  }
  get i() { const n = this.n; return ((Math.round(this.at)%n)+n)%n; }
  best() { const n = this.n, i = this.i; for (let k = 0; k <= n/2; k++) for (const j of [(i+k)%n, (i-k+n)%n]) if (cache.get(`img/ring/${this.set}/${small && !this.S.mask ? 's' : ''}${pad(j)}.webp`)?.ok) return j; return -1; }
  nudge(d) { this.to(this.at+d); }
  to(at, ms=520) { if (reduced) { this.at = at; this.dirty = true; return this.kick(); } const n = this.n, a = this.at; let b = at; while (b-a > n/2) b -= n; while (a-b > n/2) b += n; this.fly = { a, b, t:performance.now(), ms }; this.v = 0; this.kick(); }
  kick() { if (!this.raf && this.live) this.raf = requestAnimationFrame(t => this.tick(t)); }
  tick(t) { this.raf = 0; const was = this.i;
    if (this.fly) { const f = this.fly, q = Math.min(1,(t-f.t)/f.ms), e = 1-Math.pow(1-q,3); this.at = f.a+(f.b-f.a)*e; if (q >= 1) this.fly = null; }
    else if (Math.abs(this.v) > .004) { this.at += this.v; this.v *= .94; } else if (this.auto) this.at += this.auto; if (this.i !== was || this.dirty) this.paint(); if (this.fly || Math.abs(this.v) > .004 || this.auto) this.kick(); }
  paint() { const c = this.ctx, d = this.d, j = this.best(); if (j < 0 || !this.canvas.width) return; this.dirty = false; this.drawn = j; const { w, h } = this.S, f = this.fit(); c.setTransform(d,0,0,d,0,0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.drawImage(frame(this.set, j).im, f.x, f.y, w*f.k, h*f.k); this.shown = j; this.draw?.(c, this); this.onTurn?.(this); }
  // world metres to canvas pixels, for the frame on screen
  project() { const S = this.S, p = S.cam(this.shown*360/S.n), F = norm(sub(S.aim, p)), R = norm(cross(F,[0,0,1])), U = cross(R,F), f = this.fit(), k = S.w/2*S.lens/18; const fn = (x,y,z) => { const v = [x-p[0],y-p[1],z-p[2]], q = dot(v,F); return [f.x+f.k*(S.w/2+k*dot(v,R)/q), f.y+f.k*(S.h/2-k*dot(v,U)/q), q]; }; fn.eye = p; return fn; }
}
export const poly = (c, pts) => { c.beginPath(); pts.forEach((p,i) => i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1])); c.closePath(); };
export const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length-1; i < pts.length; j = i++) { const [a,b] = pts[i], [c,d] = pts[j]; if ((b > y) !== (d > y) && x < (c-a)*(y-b)/(d-b)+a) r = !r; } return r; };
export function hull(P) { P = [...P].sort((a,b) => a[0]-b[0]||a[1]-b[1]); const X = (o,a,b) => (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]), h = L => { const s = []; for (const p of L) { while (s.length > 1 && X(s.at(-2),s.at(-1),p) <= 0) s.pop(); s.push(p); } s.pop(); return s; }; return [...h(P), ...h(P.reverse())]; }
