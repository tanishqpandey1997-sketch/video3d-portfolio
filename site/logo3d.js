/* The TP mark in 3D: the same outline as the logo in the site's header, with rounder edges and studio light.
   logo(el, {color, size}) puts it in el. It sways, leans towards the pointer, can be dragged, and only draws while it is on screen. */
import * as THREE from "three";
const OUT = [[39.38,88.64],[45.83,88.17],[395.32,88.18],[406.8,89.25],[415.41,91.23],[425.46,94.97],[433.35,98.87],[439.81,103.01],[448.42,109.89],[455.35,116.88],[461.72,124.77],[466.75,132.67],[470.74,140.56],[474.69,150.61],[477.37,160.66],[478.94,169.27],[479.91,180.75],[478.34,199.41],[473.42,220.94],[470.09,229.55],[463.68,241.75],[457.14,251.08],[448.38,261.01],[439.1,268.81],[430.48,274.72],[417.57,281.29],[406.8,285.26],[392.45,288.52],[380.25,289.79],[317.82,289.84],[305.62,290.55],[284.8,289.84],[256.1,290.63],[251.12,291.85],[247.98,294.32],[245.61,297.72],[191.18,396.76],[187.99,401.78],[184.29,405.91],[179.31,409.23],[172.14,410.98],[148.46,411.82],[119.75,411.8],[115.45,411.24],[112.08,409.31],[109.47,405.36],[108.88,401.06],[110.33,396.04],[157.58,307.05],[221.68,183.62],[230.02,167.11],[230.74,162.95],[228.68,160.62],[224.52,159.95],[91.05,159.94],[81.72,160.51],[64.49,160],[39.38,160.65],[29.33,159.26],[25.79,157.32],[23.3,154.86],[21.24,151.33],[20.37,147.74],[24.92,108.99],[26.48,100.37],[28.8,95.39],[32.96,91.26],[39.38,88.64]];
const HOLE = [[395.32,217.23],[400.7,211.61],[404.79,205.15],[407.16,197.97],[408.21,190.8],[407.05,182.18],[405.14,176.44],[401.55,170.7],[396.04,165.18],[388.86,161.18],[378.81,159.33],[326.43,159.24],[320.75,160.28],[318.04,162.84],[288.74,218.78],[287.53,222.29],[288.62,224.24],[293.42,225.22],[371.64,225.22],[384.56,223.04],[391.01,220.3],[395.32,217.23]];

// one smooth closed line through the points; long straight edges are pinned so they stay straight
function smooth(p) {
  if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < .5) p = p.slice(0, -1);
  for (let i = 0, k = 0; k < p.length * 2; k++) {   // drop the tiny wobbles on the straight edges
    const u = p[(i + p.length - 1) % p.length], q = p[i], n = p[(i + 1) % p.length], x = [q[0] - u[0], q[1] - u[1]], y = [n[0] - q[0], n[1] - q[1]], l = Math.hypot(...x), m = Math.hypot(...y), turn = Math.acos(Math.min(1, (x[0] * y[0] + x[1] * y[1]) / l / m));
    if (l > 8 && m > 8 && turn < .1) { p = p.filter((_, j) => j !== i); i %= p.length; } else i = (i + 1) % p.length;
  }
  const a = [];
  p.forEach((q, i) => { const n = p[(i + 1) % p.length], d = Math.hypot(n[0] - q[0], n[1] - q[1]); a.push(q); if (d > 26) for (const t of [.04, .35, .65, .96]) a.push([q[0] + (n[0] - q[0]) * t, q[1] + (n[1] - q[1]) * t]); });
  const c = new THREE.CatmullRomCurve3(a.map((q) => new THREE.Vector3(q[0] - 250, 250 - q[1], 0)), true, "centripetal"); c.arcLengthDivisions = 3000;
  const v = c.getSpacedPoints(900).slice(0, -1); return v.map((q, k) => { const t = v[(k + 1) % v.length].clone().sub(v[(k + v.length - 1) % v.length]).normalize(); return { x: q.x, y: q.y, tx: t.x, ty: t.y }; });
}
const area = (r) => r.reduce((s, q, i) => { const n = r[(i + 1) % r.length]; return s + q.x * n.y - n.x * q.y; }, 0);
// a solid with an even, round edge all the way round: the outline is carried through a quarter circle at the front and the back
function solid(outer, hole, half, r) {
  if (area(outer) < 0) flip(outer); if (area(hole) > 0) flip(hole);
  function flip(l) { l.reverse(); l.forEach((q) => { q.tx *= -1; q.ty *= -1; }); }
  const K = 12, prof = []; for (let k = 0; k <= K; k++) { const a = Math.PI / 2 * (1 - k / K); prof.push([r * (1 - Math.cos(a)), -(half - r + r * Math.sin(a)), Math.cos(a), -Math.sin(a)]); }
  for (let k = K; k >= 0; k--) prof.push([prof[k][0], -prof[k][1], prof[k][2], -prof[k][3]]);
  const P = [], N = [], I = [];
  for (const l of [outer, hole]) { const b = P.length / 3, m = prof.length;
    for (const q of l) for (const [ins, z, nr, nz] of prof) { P.push(q.x - q.ty * ins, q.y + q.tx * ins, z); N.push(q.ty * nr, -q.tx * nr, nz); }
    for (let i = 0; i < l.length; i++) for (let k = 0; k < m - 1; k++) { const u = b + i * m + k, w = b + (i + 1) % l.length * m + k; I.push(u, w, u + 1, w, w + 1, u + 1); } }
  const cap = (l) => l.map((q) => new THREE.Vector2(q.x - q.ty * r, q.y + q.tx * r)), A = cap(outer), B = cap(hole), T = THREE.ShapeUtils.triangulateShape(A, [B]), all = A.concat(B);
  for (const d of [1, -1]) { const b = P.length / 3; for (const q of all) { P.push(q.x, q.y, half * d); N.push(0, 0, d); } for (const t of T) d > 0 ? I.push(b + t[0], b + t[1], b + t[2]) : I.push(b + t[0], b + t[2], b + t[1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// the room it reflects: a big soft box above, a tall strip each side, a dark floor
function studio(r) {
  const s = new THREE.Scene(), box = (x, y, z, w, h, d, v) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v) })); m.position.set(x, y, z); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.34, .34, .35), side: THREE.BackSide })));
  box(0, 15, 4, 18, .4, 12, 9); box(-15, 3, 5, .4, 17, 5, 7); box(15, 1, 8, .4, 15, 3, 10); box(0, -14, 0, 40, .4, 40, .06);
  for (const [x, w, v] of [[-9, 3.2, 3.4], [-4.4, .7, 2.2], [7.5, 5, 2.6]]) { box(x, 3, 16, w, 26, .4, v); s.children.at(-1).rotation.z = -.42; }   // slanted strips in front: a band of light that slides over the flat face
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}
let shape;
// the same mark drawn flat: it stands in when a computer cannot start 3D, and while its graphics restart
function plain(el, o, c) {
  const h = 272.4 / (o.size || 1), line = (p) => "M" + smooth(p).map((q) => (q.x + 250).toFixed(1) + " " + (250 - q.y).toFixed(1)).join("L") + "Z";
  el.insertAdjacentHTML("beforeend", `<svg viewBox="${250 - h} ${250 - h} ${2 * h} ${2 * h}" aria-hidden="true" style="display:block;width:100%;height:100%;fill:${c}"><path fill-rule="evenodd" d="${line(OUT)}${line(HOLE)}"/></svg>`); el.classList.add("is-on"); return el.lastElementChild;
}
export function logo(el, o = {}) {
  let live = null, flat = null, ink = o.color || "#1b1b1d", n = 0;
  const show = (ok) => { if (ok) { if (flat) flat.remove(); flat = null; } else if (!flat) flat = plain(el, o, ink); };
  (function go() { live = round(el, o, show); if (live) { show(true); live.paint(ink); } else { show(false); if (++n < 4) setTimeout(go, n * 2500); } })();
  return { paint(c) { ink = c; if (flat) flat.style.fill = c; if (live) live.paint(c); } };
}
function round(el, o, show) {
  let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(2); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = o.light || 1; el.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 10, 6000);
  scene.environment = studio(r);
  // when the computer's graphics restart, the light in the room has to be made again or the mark comes back black
  r.domElement.addEventListener("webglcontextlost", () => { r.domElement.style.display = "none"; show(false); });
  r.domElement.addEventListener("webglcontextrestored", () => { scene.environment = studio(r); r.domElement.style.display = ""; show(true); size(); r.render(scene, cam); });
  const geo = shape = shape || solid(smooth(OUT), smooth(HOLE), 42, 10);   // worked out once, shared by every mark on the page
  const mat = new THREE.MeshPhysicalMaterial({ color: o.color || "#1b1b1d", metalness: o.metal ?? .1, roughness: o.rough ?? .3, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1 });
  const ink = mat.color.clone(), g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat)); scene.add(g);
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = 1180 / (o.size || 1) / Math.min(1, w / h * 1.0); cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(el); size();
  let on = false, spin = -Math.PI * 1.6, drag = null, px = 0, py = 0, lx = 0, ly = 0, t0 = performance.now(), raf = 0;
  addEventListener("pointermove", (e) => { const b = el.getBoundingClientRect(); px = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / innerWidth * 2)); py = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / innerHeight * 2)); if (drag !== null) { spin += (e.clientX - drag) * .011; drag = e.clientX; } }, { passive: true });
  el.style.cursor = "grab"; el.style.touchAction = "pan-y"; el.addEventListener("pointerdown", (e) => { drag = e.clientX; el.style.cursor = "grabbing"; }); ["pointerup", "pointercancel"].forEach((k) => addEventListener(k, () => { drag = null; el.style.cursor = "grab"; }));
  function draw(t) {
    raf = on && !document.hidden ? requestAnimationFrame(draw) : 0; const s = (t - t0) / 1000;
    if (drag === null) spin *= .955;   // settles back to the front, where it reads as TP
    lx += (px - lx) * .05; ly += (py - ly) * .05;
    g.rotation.set(.1 + ly * .22 + Math.sin(s * .7) * .03, -.38 + spin + lx * .5 + Math.sin(s * .55) * .3, Math.sin(s * .42) * .02); g.position.y = Math.sin(s * .9) * 7;
    mat.color.lerp(ink, .08); r.render(scene, cam);
  }
  new IntersectionObserver((es) => { const was = on; on = es.at(-1).isIntersecting; if (on && !was) { spin = -Math.PI * 1.6; if (!raf) raf = requestAnimationFrame(draw); } }, { threshold: .15 }).observe(el);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && on && !raf) raf = requestAnimationFrame(draw); });
  r.render(scene, cam); el.classList.add("is-on"); return { paint(c) { ink.set(c); if (!raf) { mat.color.copy(ink); r.render(scene, cam); } } };
}
