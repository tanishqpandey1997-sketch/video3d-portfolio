/* The turning models, and the 3D mark at the end. Nothing here is fetched until its place on the page comes near. */
const near = (el, f, m = "120% 0%") => { const o = new IntersectionObserver((e) => { if (e.at(-1).isIntersecting) { o.disconnect(); f(); } }, { rootMargin: m }); o.observe(el); };
const LIST = [["controller", "Controller"], ["rapper-on-phone", "Rapper"], ["producer", "Producer"], ["beat-pad", "Beat pad"], ["laptop-beats", "Laptop"], ["mic-stand", "Mic"], ["stage-with-curtain", "Stage"]];
const view = document.getElementById("view"), pick = document.querySelector(".pick"), modes = [...document.querySelectorAll(".models .modes button")];
pick.innerHTML = LIST.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${m[1]}</button>`).join("");

// started when the section comes near, or once the page has been quiet for a while, so a jump from the menu finds the model ready
let begun = false; const begin = () => { if (!begun) { begun = true; start(); } }; near(view, begin); if (location.hash === "#models") begin();
(function quiet() { if (document.documentElement.dataset.intro !== "done" || document.readyState !== "complete") return setTimeout(quiet, 400); if (!navigator.connection?.saveData) setTimeout(begin, 2500); })();
async function start() {
  let THREE, G, D, R;
  try { [THREE, G, D, R] = await Promise.all([import("three"), import("/three/GLTFLoader.js"), import("/three/DRACOLoader.js"), import("/three/RoomEnvironment.js")]); } catch (e) { return still(); }
  let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return still(); }
  function still() { view.innerHTML = '<img src="/img/final.webp" alt="The controller">'; }
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.autoClear = false; view.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 100), box = new THREE.Group(); scene.add(box);
  const env = () => { const p = new THREE.PMREMGenerator(r); scene.environment = p.fromScene(new R.RoomEnvironment(), .03).texture; p.dispose(); }; env(); scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-3, 5, 5); scene.add(key); const rim = new THREE.DirectionalLight(0x9dbcff, 1.1); rim.position.set(4, 2, -4); scene.add(rim);
  const clay = new THREE.MeshStandardMaterial({ color: 0xb4b7be, roughness: .72, side: THREE.DoubleSide }), body = new THREE.MeshBasicMaterial({ color: 0xe9f0ff, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }), line = new THREE.MeshBasicMaterial({ color: 0x2f6df6, wireframe: true, transparent: true, opacity: .5 });
  const dr = new D.DRACOLoader(); dr.setDecoderPath("/three/libs/"); const gl = new G.GLTFLoader(); gl.setDRACOLoader(dr);
  const have = {}; let cur = null, want = 0, mode = "final", from = "final", split = 1, spin = 0, vel = 0, tilt = .12, drag = null, on = false, raf = 0, grow = 0;
  function load(i, tries = 0) {
    return have[i] ||= gl.loadAsync(`/models/${LIST[i][0]}.glb`).then((g) => {
      const m = g.scene, b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), o = new THREE.Group(); m.position.sub(c); o.add(m); o.scale.setScalar(1 / Math.max(s.y * 1.12, Math.hypot(s.x, s.z) * .62)); o.userData.front = 0;
      const ms = []; m.traverse((q) => q.isMesh && ms.push(q)); ms.forEach((q) => { { q.userData.mat = q.material; const w = new THREE.Mesh(q.geometry, line); w.userData.wire = true; w.visible = false; q.add(w); } }); return o;
    }).catch(async (e) => { have[i] = null; if (tries > 3) throw e; await new Promise((d) => setTimeout(d, 900)); return load(i, tries + 1); });
  }
  async function show(i) { want = i; [...pick.children].forEach((b, k) => b.setAttribute("aria-pressed", k === i)); const o = await load(i).catch(() => null); if (!o || want !== i) return; box.clear(); box.add(o); cur = o; grow = 0; spin = -.9; vel = 0; kick(); const n = (i + 1) % LIST.length; if (!have[n]) setTimeout(() => load(n).catch(() => {}), 700); }
  const dress = (m) => cur.traverse((q) => { if (q.userData.wire) q.visible = m === "wire"; else if (q.isMesh) q.material = m === "wire" ? body : m === "clay" ? clay : q.userData.mat; });
  let W = 1, H = 1; const size = () => { W = view.clientWidth; H = view.clientHeight; r.setSize(W, H, false); cam.aspect = W / H; cam.position.set(0, 0, 2.75 / Math.min(1, W / H * .92)); cam.updateProjectionMatrix(); if (!raf) draw(); };
  function draw() { if (!cur) return; box.rotation.set(tilt, spin, 0); const g = 1 - Math.pow(1 - grow, 3); box.scale.setScalar(.72 + .28 * g); r.setScissorTest(false); r.clear(); const x = Math.round(W * split);
    if (split >= 1) { dress(mode); r.render(scene, cam); } else { r.setScissorTest(true); r.setScissor(0, 0, x, H); dress(mode); r.render(scene, cam); r.setScissor(x, 0, W - x, H); dress(from); r.render(scene, cam); } }
  let last = 0; function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; grow = Math.min(1, grow + dt * 1.6); if (split < 1) split = Math.min(1, split + dt * 1.5); if (drag === null) { spin += vel + dt * .32; vel *= .94; } draw(); raf = on && !document.hidden ? requestAnimationFrame(loop) : 0; }
  const kick = () => { if (on && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver((e) => { on = e.at(-1).isIntersecting; kick(); }).observe(view); document.addEventListener("visibilitychange", kick); new ResizeObserver(size).observe(view);
  view.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); }); view.addEventListener("pointermove", (e) => { if (!drag) return; const dx = (e.clientX - drag[0]) * .009; spin += dx; vel = dx * .6; if (e.pointerType === "mouse") tilt = Math.max(-.5, Math.min(.9, tilt + (e.clientY - drag[1]) * .005)); drag = [e.clientX, e.clientY]; });
  ["pointerup", "pointercancel"].forEach((k) => view.addEventListener(k, () => drag = null)); view.addEventListener("keydown", (e) => { const d = { ArrowLeft: -.09, ArrowRight: .09 }[e.key]; if (d) { e.preventDefault(); vel += d; } });
  modes.forEach((b) => b.addEventListener("click", () => { if (b.dataset.m === mode) return; from = mode; mode = b.dataset.m; split = 0; modes.forEach((q) => q.setAttribute("aria-pressed", q === b)); kick(); }));
  pick.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i); });
  r.domElement.addEventListener("webglcontextrestored", () => { env(); kick(); });
  size(); show(0);
}

const mark = document.getElementById("endmark"); near(mark, async () => { try { const { logo } = await import("/logo3d.js"); logo(mark, { color: "#2f6df6", size: 1.25 }); } catch (e) { mark.remove(); } });
