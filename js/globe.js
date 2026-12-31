/* Art Map: a draggable globe on canvas. Lines tie a museum to the birthplaces of the artists it holds. */
class Globe {
  constructor(cv, { onPick, onZoom, world = 'js/world.json', max = 60, soft }) {
    this.cv = cv; this.x = cv.getContext('2d'); this.onPick = onPick; this.onZoom = onZoom; this.max = max; this.soft = soft; this.rot = [-8, -44]; this.z = 1.7; this.items = []; this.sel = null; this.hover = null;
    this.pr = d3.geoOrthographic().clipAngle(90); this.path = d3.geoPath(this.pr, this.x);
    this.ro = new ResizeObserver(() => { this.size(); this.draw(); }); this.ro.observe(cv); this.bind();
    Globe.w ||= {}; (Globe.w[world] ||= fetch(world).then(r => { if (!r.ok) throw 0; return r.json(); }).then(w => ({ land: topojson.feature(w, w.objects.land), lines: topojson.mesh(w, w.objects.countries, (a, b) => a !== b) }))).then(w => { this.w = w; this.draw(); }).catch(() => { delete Globe.w[world]; this.err = true; this.draw(); });
  }
  destroy() { this.ro.disconnect(); cancelAnimationFrame(this.raf); this.dead = true; }
  size() { const r = this.cv.getBoundingClientRect(), R = Math.min(devicePixelRatio || 1, 2); this.W = r.width; this.H = r.height; this.cv.width = r.width * R; this.cv.height = r.height * R; this.x.setTransform(R, 0, 0, R, 0, 0); }
  radius() { return Math.min(this.W, this.H) * .46 * this.z; }
  set(items, sel) { this.items = items; this.sel = sel; this.draw(); }
  see(ll) { return d3.geoDistance([ll[1], ll[0]], [-this.rot[0], -this.rot[1]]) < 1.5; }
  /* merge pins that would overlap into one counted pin */
  cluster() {
    const out = []; for (const it of this.items) { if (!this.see(it.ll)) continue; const p = this.pr([it.ll[1], it.ll[0]]); if (!p) continue;
      const c = this.z < 42 && out.find(o => o.kind === it.kind && Math.hypot(o.x - p[0], o.y - p[1]) < 34); if (c) c.list.push(it); else out.push({ x: p[0], y: p[1], kind: it.kind, list: [it] }); }
    return this.pins = out;
  }
  draw() {
    if (!this.W || this.dead) return; const x = this.x, C = getComputedStyle(this.cv), v = n => C.getPropertyValue(n).trim(); this.pr.translate([this.W / 2, this.H / 2]).scale(this.radius()).rotate([...this.rot, 0]);
    x.clearRect(0, 0, this.W, this.H); x.beginPath(); this.path({ type: 'Sphere' }); x.fillStyle = v('--sea'); x.fill();
    if (!this.w) { x.fillStyle = v('--ink'); x.font = '16px "Helvetica Neue",Arial,sans-serif'; x.textAlign = 'center'; x.fillText(this.err ? 'The map could not load. The list has the same places.' : 'Loading the map', this.W / 2, this.H / 2); if (this.err === undefined) return; }
    else { x.beginPath(); this.path(this.w.land); x.fillStyle = v('--land'); x.fill(); x.beginPath(); this.path(this.w.lines); x.strokeStyle = v('--sea'); x.lineWidth = Math.min(1.4, .5 + this.z * .06); x.stroke(); }
    const s = this.items.find(i => i.id === this.sel);
    if (s) for (const l of s.links || []) { x.beginPath(); this.path({ type: 'LineString', coordinates: [[s.ll[1], s.ll[0]], [l.ll[1], l.ll[0]]] }); x.strokeStyle = v('--accent'); x.lineWidth = 1.6; x.setLineDash([]); x.stroke(); if (this.see(l.ll)) { const p = this.pr([l.ll[1], l.ll[0]]); x.beginPath(); x.arc(p[0], p[1], 4, 0, 7); x.fillStyle = v('--accent'); x.fill(); x.font = '600 13px "Helvetica Neue",Arial,sans-serif'; x.textAlign = 'left'; x.lineWidth = 4; x.strokeStyle = v('--land'); x.strokeText(l.n, p[0] + 8, p[1] + 4); x.fillStyle = v('--ink'); x.fillText(l.n, p[0] + 8, p[1] + 4); } }
    if (this.soft) { this.pins = []; for (const it of this.items) { if (!this.see(it.ll)) continue; const p = this.pr([it.ll[1], it.ll[0]]), on = it.id === this.sel; if (p[0] < -20 || p[1] < -20 || p[0] > this.W + 20 || p[1] > this.H + 20) continue; this.pins.push({ x: p[0], y: p[1], kind: 'dot', list: [it] }); } this.pins.sort((a, b) => (a.list[0].id === this.sel) - (b.list[0].id === this.sel)); for (const p of this.pins) { const it = p.list[0], on = it.id === this.sel; x.beginPath(); x.arc(p.x, p.y, on ? 10 : 5, 0, 7); x.fillStyle = on ? v('--accent') : v('--mute'); x.fill(); x.lineWidth = 3; x.strokeStyle = v('--bg'); x.stroke(); if (on || it === this.hover) { x.font = '700 14px "Helvetica Neue",Arial,sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = v('--land'); const t = on ? it.city : it.n; x.strokeText(t, p.x, p.y - 18); x.fillStyle = v('--ink'); x.fillText(t, p.x, p.y - 18); } } return; }
    for (const p of this.cluster()) {
      const on = p.list.some(i => i.id === this.sel), hv = this.hover && p.list.includes(this.hover), r = (p.kind === 'artist' ? 15 : 19) + (hv ? 2 : 0), it = p.list.find(i => i.id === this.sel) || p.list[0];
      x.beginPath(); x.arc(p.x, p.y, r + 3, 0, 7); x.fillStyle = on ? v('--accent') : v('--bg'); x.fill();
      if (it.img && it.img.complete && it.img.naturalWidth) { const i = it.img, m = Math.min(i.naturalWidth, i.naturalHeight); x.save(); x.beginPath(); x.arc(p.x, p.y, r, 0, 7); x.clip(); x.drawImage(i, (i.naturalWidth - m) / 2, (i.naturalHeight - m) * .3, m, m, p.x - r, p.y - r, r * 2, r * 2); x.restore(); } else { x.beginPath(); x.arc(p.x, p.y, r, 0, 7); x.fillStyle = v('--accent'); x.fill(); }
      if (p.list.length > 1) { x.beginPath(); x.arc(p.x + r * .8, p.y - r * .8, 10, 0, 7); x.fillStyle = v('--ink'); x.fill(); x.fillStyle = v('--bg'); x.font = '700 12px "Helvetica Neue",Arial,sans-serif'; x.textAlign = 'center'; x.fillText(p.list.length, p.x + r * .8, p.y - r * .8 + 4); }
    }
  }
  at(e) { const b = this.cv.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top; return (this.pins || []).findLast(p => Math.hypot(p.x - X, p.y - Y) < (24)); }
  bind() {
    const c = this.cv, P = new Map(); let moved = 0, pinch = 0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; cancelAnimationFrame(this.raf); });
    c.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) { const h = this.at(e); const n = h?.list[0] || null; if (n !== this.hover) { this.hover = n; c.style.cursor = h ? 'pointer' : 'grab'; c.title = h ? h.list.map(i => i.n).join(', ') : ''; this.draw(); } return; }
      const o = P.get(e.pointerId), dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(d / pinch); pinch = d; moved = 9; return; }
      moved += Math.abs(dx) + Math.abs(dy); const k = 57.3 / this.radius(); this.rot[0] += dx * k; this.rot[1] = clamp_(this.rot[1] - dy * k, -85, 85); this.draw(); });
    const up = e => { if (P.delete(e.pointerId) && moved < 6 && e.type === 'pointerup') { const h = this.at(e); if (h) this.pick(h); } pinch = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { if (this.soft && !e.ctrlKey && !e.metaKey) return; e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0016)); }, { passive: false });
    c.addEventListener('keydown', e => { const k = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (k) { e.preventDefault(); this.rot[0] += k[0] / Math.sqrt(this.z); this.rot[1] = clamp_(this.rot[1] + k[1] / Math.sqrt(this.z), -85, 85); this.draw(); } else if (e.key === '+' || e.key === '=') this.zoom(1.4); else if (e.key === '-') this.zoom(1 / 1.4); });
  }
  pick(h) { if (h.list.length > 1) { const la = h.list.reduce((a, i) => a + i.ll[0], 0) / h.list.length, lo = h.list.reduce((a, i) => a + i.ll[1], 0) / h.list.length; this.fly([la, lo], Math.min(60, this.z * 3.2)); } else this.onPick(h.list[0].id); }
  zoom(f) { this.z = clamp_(this.z * f, .9, this.max); this.draw(); this.onZoom?.(this.z); }
  fly(ll, z) {
    const a = [...this.rot], z0 = this.z, b = [-ll[1], -ll[0]], d = ((b[0] - a[0] + 540) % 360) - 180, z1 = z ?? Math.max(z0, 3), t0 = performance.now(), T = reduced() ? 1 : 700; cancelAnimationFrame(this.raf);
    const s = n => { const k = EASE.inOut(clamp_((n - t0) / T)); this.rot = [a[0] + d * k, mix(a[1], b[1], k)]; this.z = Math.exp(mix(Math.log(z0), Math.log(z1), k)); this.draw(); if (k < 1 && !this.dead) this.raf = requestAnimationFrame(s); }; this.raf = requestAnimationFrame(s);
  }
}
window.Globe = Globe;
