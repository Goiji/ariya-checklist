/* อริยบุคคล 4: ภาพเชือกสังโยชน์ + เช็คลิสต์ */
(() => {
  'use strict';
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const $ = q => document.querySelector(q);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);

  /* ---------- เช็คลิสต์: จำไว้ในเบราว์เซอร์ ---------- */
  const KEY = 'ariya-checklist-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* เก็บไม่ได้ก็ยังใช้งานได้ */ }
  const ticks = saved.ticks || {}, notes = saved.notes || {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ ticks, notes })); } catch { /* โหมดส่วนตัว */ } };

  const boxes = $$('.item input'), areas = $$('.memo textarea');
  function count() {
    $$('.stage').forEach((st, i) => {
      const all = $$('.item input', st), n = all.filter(b => b.checked).length;
      $(`[data-count="${i}"]`).textContent = `${n}/${all.length}`;
      $(`[data-node="${i}"]`).style.setProperty('--p', n / all.length);
    });
    $('#total').textContent = `${boxes.filter(b => b.checked).length} / ${boxes.length} ข้อ`;
  }
  const markNote = a => a.closest('.memo').classList.toggle('has', !!a.value.trim());
  function fill() {
    boxes.forEach(b => { b.checked = !!ticks[b.id]; });
    areas.forEach(a => { a.value = notes[a.id] || ''; markNote(a); a.closest('.memo').open = !!a.value.trim(); });
    count();
  }
  boxes.forEach(b => b.addEventListener('change', () => { if (b.checked) ticks[b.id] = 1; else delete ticks[b.id]; count(); store(); }));
  areas.forEach(a => a.addEventListener('input', () => { if (a.value) notes[a.id] = a.value; else delete notes[a.id]; markNote(a); store(); }));
  $$('.memo').forEach(m => m.addEventListener('toggle', () => { if (m.open && !m.classList.contains('has')) m.querySelector('textarea').focus({ preventScroll: true }); }));

  // ล้างทั้งหมด: กดสองครั้งเพื่อยืนยัน
  const reset = $('#reset');
  let armed = 0;
  const disarm = () => { clearTimeout(armed); armed = 0; reset.textContent = 'ล้างทั้งหมด'; };
  reset.addEventListener('click', () => {
    if (!armed) { reset.textContent = 'กดอีกครั้งเพื่อยืนยันการล้าง'; armed = setTimeout(disarm, 4000); return; }
    disarm();
    [ticks, notes].forEach(o => Object.keys(o).forEach(k => delete o[k]));
    store(); fill();
  });
  fill();

  const label = $('#share-label');
  $('#share').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = 'คัดลอกลิงก์แล้ว!';
      setTimeout(() => { label.textContent = 'แชร์ลิงก์'; }, 2000);
    } catch { label.textContent = url; }
  });

  /* ---------- แถบลำดับขั้น ---------- */
  const dock = $('.dock');
  new IntersectionObserver(([e]) => { dock.hidden = e.isIntersecting; }, { threshold: .15 }).observe($('.hero'));
  const here = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`[data-node="${e.target.dataset.stage}"]`);
    a.classList.toggle('on', e.isIntersecting);
    if (e.isIntersecting) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-50% 0px -50% 0px' });
  $$('.stage').forEach(s => here.observe(s));

  /* ---------- ภาพ: ดวงจิตกับเชือกสิบเส้น ----------
     เส้น 0-2 ขาดที่โสดาบัน, 3-4 บางลงที่สกทาคามีและขาดที่อนาคามี, 5-9 ขาดที่อรหันต์ */
  const N = 240, TAU = Math.PI * 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const ROPES = Array.from({ length: 10 }, (_, k) => {
    const g = k < 3 ? 0 : k < 5 ? 1 : 2;
    return {
      base: ['#0d6c72', '#b3125a', '#3a1d5c'][g], lit: ['#4fb3b2', '#ee5f97', '#8562b4'][g],
      tilt: k * 2.399 + .5, lean: .5 + ((k * 7) % 10) * .115, turns: 2,
      spread: .5 + (k % 4) * .12, off: (((k * 3) % 10) - 4.5) * .06
    };
  });
  const SHADE = [
    ['#fffaf0', '#ffd9c2', '#e98362'], ['#ffffff', '#e4f6ee', '#5fb3ae'], ['#fffdf2', '#ffedb5', '#e09d1c'],
    ['#ffffff', '#f0e6ff', '#a58bd6'], ['#ffffff', '#fff6e0', '#f1dcc0']
  ];

  // สถานะของเส้น k ในฉาก s ที่ความคืบหน้า p: gone = หลุดแล้วเท่าไร, w = ความหนา
  function state(s, k, p) {
    if (s === 0) return { gone: 0, w: 1 };
    if (k < 3) return { gone: s === 1 ? clamp(p * 1.7 - k * .3) : 2, w: 1 };
    if (k < 5) return { gone: s < 3 ? 0 : s === 3 ? clamp(p * 1.5 - (k - 3) * .4) : 2, w: s < 2 ? 1 : s === 2 ? mix(1, .36, smooth(p)) : .36 };
    return { gone: s < 4 ? 0 : clamp(p * 2 - (k - 5) * .22), w: 1 };
  }

  class Scene {
    constructor(cv) {
      this.cv = cv; this.c = cv.getContext('2d'); this.s = +cv.dataset.scene; this.p = 0; this.on = false;
      this.box = cv.closest('.stage') || cv.parentElement;
      new ResizeObserver(() => { this.size(); this.draw(performance.now()); }).observe(cv);
      new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on) wake(); }).observe(cv);
    }
    size() {
      const d = Math.min(devicePixelRatio || 1, 2), w = this.cv.clientWidth, h = this.cv.clientHeight;
      this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
      this.d = d; this.w = w; this.h = h; this.narrow = innerWidth <= 820;
      if (this.s === 0) {
        if (this.narrow) {
          const top = $('.title').offsetTop + $('.title').offsetHeight;
          this.R = Math.max(w * .43, (h - top) * .46); this.x = w * .6; this.y = Math.max(top + this.R + 34, h - this.R * .82);
        } else { this.R = Math.min(w * .225, h * .43); this.x = w * .775; this.y = h * .52; }
      } else { this.R = Math.min(w * .34, h * .31); this.x = w * .5; this.y = h * .44; }
    }
    aim() {
      if (this.s === 0) return 0;
      if (still.matches) return 1;
      const top = this.box.getBoundingClientRect().top / innerHeight;
      return this.narrow ? clamp((.62 - top) / .55) : clamp((.35 - top) / .75);
    }
    rope(k, st, time) {
      const r = ROPES[k], { R, x, y, s } = this, pts = [];
      const yaw = time * .00006 + k * .02;
      const ct = Math.cos(r.lean), sn = Math.sin(r.lean), cy = Math.cos(r.tilt + yaw), sy = Math.sin(r.tilt + yaw);
      const floor = y + R * 1.42 + ((k * 37) % 10 - 5) * R * .018;
      const cx = x + (((k * 7) % 10) - 4.5) * R * .08, fr = R * (.3 + (k % 4) * .1);
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = u * r.turns * TAU;
        const h = r.off + Math.sin(u * TAU) * r.spread * .5, q = Math.sqrt(1 - h * h) * 1.015;
        const X = Math.cos(a) * q, Z = Math.sin(a) * q;
        const Y1 = h * ct - Z * sn, Z1 = h * sn + Z * ct;
        let px = x + (X * cy - Z1 * sy) * R, py = y + Y1 * R, pz = X * sy + Z1 * cy;
        if (st.gone > 0) {                  // คลายออกจากปลายหนึ่ง แล้วกองลงกับพื้น
          const t = smooth(clamp(st.gone * 2 - (1 - u)));
          const b = u * TAU * 1.35 + k;
          const fx = cx + Math.cos(b) * fr * (1 + u * .5) + (u - .5) * R * .5, fy = floor + Math.sin(b) * fr * .2;
          const arc = Math.sin(t * Math.PI) * R * .42;
          px = mix(px, fx, t) + arc * (cx > x ? 1 : -1); py = mix(py, fy, t * t); pz = mix(pz, 1, clamp(t * 4));
        }
        pts.push([px, py, pz]);
      }
      return pts;
    }
    // ปลายเชือกที่ตึงออกไปนอกภาพ ใช้เฉพาะภาพเปิด
    tether(k) {
      const fan = (this.narrow ? mix(-.12, 1.12, k / 9) : mix(-.6, .6, k / 9)) * Math.PI, L = Math.hypot(this.w, this.h), pts = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, bow = Math.sin(u * Math.PI) * this.R * .14 * (k % 2 ? 1 : -1);
        pts.push([this.x + Math.cos(fan) * L * u - Math.sin(fan) * bow, this.y + Math.sin(fan) * L * u + Math.cos(fan) * bow, -1]);
      }
      return pts;
    }
    stroke(pts, front, w, r) {
      const c = this.c, path = new Path2D();
      let pen = false;
      for (let i = 0; i < pts.length; i++) {
        const [px, py, z] = pts[i];
        if ((z >= 0) === front) { if (pen) path.lineTo(px, py); else { path.moveTo(px, py); pen = true; } }
        else { if (pen) path.lineTo(px, py); pen = false; }
      }
      c.setLineDash([]);
      if (front) {                          // เงาเชือกบนผิวทรงกลม
        c.save(); c.beginPath(); c.arc(this.x, this.y, this.R, 0, TAU); c.clip();
        c.translate(w * .35, w * .6); c.strokeStyle = 'rgba(38,16,44,.2)'; c.lineWidth = w * 1.25; c.stroke(path); c.restore();
      }
      c.lineWidth = w; c.strokeStyle = r.base; c.stroke(path);
      c.setLineDash([w * .2, w * .34]); c.lineWidth = w * .62; c.strokeStyle = r.lit; c.stroke(path);
      c.setLineDash([]);
    }
    draw(time) {
      if (!this.w) return;
      const { c, s, R, x, y } = this, p = this.p, t = still.matches ? 9000 : time;
      c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h);
      c.lineCap = 'butt'; c.lineJoin = 'round';
      const free = s === 4 ? smooth(p) : 0;
      if (s > 0) {                          // เงาบนพื้น จางไปเมื่อเป็นอิสระ
        c.save(); c.translate(x, y + R * 1.42); c.scale(1, .16);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.1);
        g.addColorStop(0, `rgba(38,16,44,${.26 * (1 - free * .8)})`); g.addColorStop(1, 'rgba(38,16,44,0)');
        c.fillStyle = g; c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); c.restore();
      }
      const glow = Math.min(R * 1.75, this.w * .5), h = c.createRadialGradient(x, y, R * .7, x, y, glow);
      const lum = s === 4 ? `255,205,92,${.22 + .5 * free}` : `255,255,255,${.1 + s * .11}`;
      h.addColorStop(0, `rgba(${lum})`); h.addColorStop(1, s === 4 ? 'rgba(255,205,92,0)' : 'rgba(255,255,255,0)');
      c.fillStyle = h; c.beginPath(); c.arc(x, y, glow, 0, TAU); c.fill();

      const ropes = ROPES.map((r, k) => { const st = state(s, k, p); return { r, w: R * .062 * st.w, gone: st.gone, pts: st.gone > 1 ? null : this.rope(k, st, t) }; }).filter(o => o.pts);
      if (s === 0) ROPES.forEach((r, k) => this.stroke(this.tether((k * 3) % 10), false, R * .062, r));
      ropes.forEach(o => this.stroke(o.pts, false, o.w, o.r));
      const [a, b, e] = SHADE[s], g = c.createRadialGradient(x - R * .36, y - R * .42, R * .05, x - R * .1, y - R * .12, R * 1.16);
      g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, e);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      if (free) {                           // ดวงจิตกลายเป็นแสง
        const l = c.createRadialGradient(x, y, 0, x, y, R);
        l.addColorStop(0, '#fffefb'); l.addColorStop(.62, '#fffdf4'); l.addColorStop(1, '#ffe9ad');
        c.globalAlpha = free; c.fillStyle = l; c.beginPath(); c.arc(x, y, R + .5, 0, TAU); c.fill(); c.globalAlpha = 1;
      }
      ropes.forEach(o => this.stroke(o.pts, true, o.w, o.r));
    }
  }

  let raf = 0;
  const scenes = $$('canvas[data-scene]').map(cv => new Scene(cv));
  function frame(time) {
    raf = 0;
    const live = scenes.filter(s => s.on);
    live.forEach(s => {
      const to = s.aim();
      s.p = still.matches ? to : Math.abs(to - s.p) < .001 ? to : mix(s.p, to, .09);
      s.draw(time);
    });
    if (live.length && !still.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', wake);
  still.addEventListener('change', wake);
})();
