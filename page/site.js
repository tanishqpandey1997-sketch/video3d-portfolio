/* Films, reels, clips, timeline, tool graph. The 3D models are in models.js. */
(function () {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement;
  const mmss = (s) => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
  // name, title, seconds, page colour, what it is, tools, files
  const FILMS = [
    { id: "one-circle", t: "One c<em>i</em>rcle", n: "One circle", s: 40, bg: "26,6,8", wide: 1, say: "A launch film for CypherConnect. Every shot starts from a circle, because every cypher does.", by: "Blender, three.js, Python", src: ["one-circle-av1", "one-circle"], vtt: 1 },
    { id: "hold-up", t: "H<em>o</em>ld up", n: "Hold up", s: 36, bg: "199,190,250", say: "A saving app told with toys: burgers, sneakers and one very full vault.", by: "Blender, Python", src: ["hold-up-av1", "hold-up"], vtt: 1 },
    { id: "old-light", t: "Old l<em>i</em>ght", n: "Old light", s: 126, bg: "10,9,10", wide: 1, say: "A match is struck, and its light leaves home. Two minutes, drawn entirely in code.", by: "three.js, GLSL shaders, Python", src: ["old-light"] },
    { id: "unshell", t: "Un<em>s</em>hell", n: "Unshell", s: 54, bg: "232,235,241", say: "Practise the big room in VR, then walk into the real one.", by: "Blender, three.js, Python", src: ["unshell"] },
    { id: "slipkey", t: "Slipke<em>y</em>", n: "Slipkey", s: 28, bg: "216,215,212", say: "Four everyday objects that keep AI scams out.", by: "Blender, Python", src: ["slipkey"], vtt: 1 },
    { id: "likeness", t: "L<em>i</em>keness", n: "Likeness", s: 38, bg: "203,226,250", say: "A web page gets a face, and then gets yours.", by: "three.js, Python", src: ["likeness"], vtt: 1 },
    { id: "wapas", t: "Wapa<em>s</em>", n: "Wapas", s: 31, bg: "233,233,231", say: "Medicine boxes that find their own way back before they expire.", by: "three.js, Python", src: ["wapas"], vtt: 1 },
    { id: "documentary", t: "The c<em>y</em>pher", n: "Documentary", s: 172, bg: "24,24,26", wide: 1, say: "A short documentary on why CypherConnect exists. Interviews, cut and titled in code.", by: "Remotion, FFmpeg", src: ["documentary-av1", "documentary-hevc"] }
  ];
  const REELS = [["slipcam", "3 second mein awaaz copy", 41], ["dhol", "Dhol baje toh goosebumps kyun?", 30], ["hiphop", "Hip hop kaise bana?", 29], ["apna", "AI artists ko replace karega?", 36], ["cypher", "Spotify hai na, toh CypherConnect kyun?", 36], ["phone", "Phone jhooth bol raha hai", 23]], NEW = "?v=3"; // NEW: raise it when a video changes, so nobody gets the old one from memory
  // the photo licences ask for these names
  const CREDIT = { apna: "J. Cole photo: The Come Up Show, CC BY 2.0, cut out and made black and white", hiphop: "Kendrick Lamar photo: Kenny Sun, CC BY 2.0, cut out and made black and white. DJ Kool Herc photo: Bigtimepeace. 1963 film: US National Archives. Dancer: Mixkit", dhol: "Dhol damau film: Folk Music of Garhwal, CCRT (Internet Archive). Dhol damau and Jagar photos: Digvijay Singh Janoti, CC BY-SA 4.0, cropped and made black and white. Aarti and bhajan clips: Pexels", slipcam: "Phone and ATM clips: Pexels" };

  $("#films").innerHTML = FILMS.map((f) => `<section class="f${f.wide ? " is-wide" : ""}" id="${f.id}" data-bg="${f.bg}"><button class="f__p" type="button" data-play="${f.id}" aria-label="Play ${f.n}, ${mmss(f.s)}"><span class="clip" data-clip="${f.id}"></span><span class="go-play mono">${mmss(f.s)}</span></button><div class="f__t"><h2 class="mix">${f.t}</h2><p class="say">${f.say}</p><p class="mono">${f.by}</p></div></section>`).join("");
  $(".reels__r").innerHTML = REELS.map((r) => `<button class="rl" type="button" data-play="${r[0]}" aria-label="Play reel: ${r[1]}, ${mmss(r[2])}"><span class="clip" data-clip="${r[0]}"></span><span class="go-play mono">${mmss(r[2])}</span></button>`).join("");
  const props = ["vault", "cover-phone", "burger", "hourglass", "sneakers", "ice", "earbuds", "coffee", "gift"].map((n) => `<img src="/img/p-${n}.webp" alt="" loading="lazy" draggable="false">`).join("");
  $(".shelf__in").innerHTML = props + props; $("#yr").textContent = new Date().getFullYear();

  /* clips: the still shows at once. The video is fetched whole when its place comes near, one at a time, asked for again if it goes quiet, and drawn on a canvas */
  // downloads: whatever is on screen goes first, three at a time, and pushes out the ones that are not. A clip that fails goes back in the queue, so none can stay frozen. An open film stops them all and gets the whole connection
  const SMALL = matchMedia("(max-width: 700px)").matches || navigator.connection?.saveData, waiting = new Set(), running = new Set(); let filmOpen = false, hungry = () => false, speed = 0, calm = 0; // hungry: the streaming clip is on screen and still waiting for data
  async function get(c) {
    const stop = c.stop = new AbortController(), t0 = performance.now(), many = running.size; let t; const alive = () => { clearTimeout(t); t = setTimeout(() => stop.abort(), 6000); };
    try { alive(); const r = await fetch(c.url, { signal: stop.signal }); if (!r.ok) throw 0; const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); parts.push(value); } const b = new Blob(parts, { type: "video/mp4" }); speed = Math.max(speed * .7, b.size * 8 * Math.max(1, many) / (performance.now() - t0)); return URL.createObjectURL(b); }
    catch (e) { return null; } finally { clearTimeout(t); }
  }
  function next() {
    if (filmOpen || performance.now() < calm) return; const list = [...waiting].filter((c) => !(c.after > performance.now()) && (c.seen() || !hungry())).sort((a, b) => a.far() - b.far());
    for (const c of list) {
      if (running.size > 2) { if (!c.seen()) return; const out = [...running].filter((r) => !r.seen()).sort((a, b) => b.far() - a.far())[0]; if (!out) return; out.bumped = true; out.stop.abort(); running.delete(out); }
      waiting.delete(c); running.add(c); c.bumped = false;
      get(c).then((u) => { if (!c.bumped) running.delete(c); if (u) c.ready(u); else { if (!c.bumped && !filmOpen) c.after = performance.now() + 700; waiting.add(c); setTimeout(next, 750); } next(); });
    }
  }
  function moving(v, draw) { let on = false; const loop = () => { if (!on) return; if (v.readyState > 1) draw(); requestAnimationFrame(loop); }; return { play() { const p = v.play(); if (p) p.catch(() => {}); if (!on) { on = true; loop(); } }, stop() { v.pause(); on = false; } }; }
  const vids = []; // so one tap can start everything on a phone that refuses to autoplay
  addEventListener("pointerdown", () => vids.forEach((x) => x.want && x.v.paused && x.v.play().catch(() => {})), { passive: true });
  function clip(host, url, poster, paint, opt = {}) {
    const v = document.createElement("video"), cv = $("canvas", host) || host.appendChild(document.createElement("canvas")), x = cv.getContext("2d"), me = { v, want: false };
    if (poster && !$("img", host)) host.insertAdjacentHTML("afterbegin", `<img src="${poster}" alt="" decoding="async"${opt.now ? "" : ' loading="lazy"'}>`);
    v.muted = v.playsInline = v.loop = true; v.preload = "auto"; vids.push(me); let last = -1;
    const m = moving(v, () => { if (v.currentTime === last && !paint) return; last = v.currentTime; if (paint) paint(x, v, cv); else { if (cv.width !== v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; } x.drawImage(v, 0, 0); } host.classList.add("is-on"); });
    const set = () => me.want && !filmOpen && !document.hidden && v.src ? m.play() : m.stop(); me.set = set;
    let asked = false; const o = { url, seen: () => me.want, far: () => { const b = host.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - innerHeight / 2) + Math.abs(b.left + b.width / 2 - innerWidth / 2) / 4; }, ready(u) { v.src = u; set(); } };
    const ask = me.ask = () => { if (asked) return; asked = true; if (opt.stream) return flow(); waiting.add(o); next(); };
    // a long clip plays while it downloads; if it sticks, it starts again where it was
    if (opt.stream) me.rest = () => { if (v.src && v.readyState < 4) { me.held = v.currentTime; v.removeAttribute("src"); v.load(); } }; me.back = () => { if (me.held === undefined) return; v.src = url; v.currentTime = me.held; me.held = undefined; set(); };
    const flow = () => { hungry = () => me.want && v.readyState < 3; v.addEventListener("canplay", () => next()); v.src = url; set(); let was = -1, stuck = 0; setInterval(() => { if (!me.want || filmOpen || !v.src || document.hidden || v.readyState > 2) { stuck = 0; return; } const b = v.buffered, e = b.length ? b.end(b.length - 1) : 0; stuck = e === was ? stuck + 1 : 0; was = e; if (stuck > 6) { stuck = 0; const t = v.currentTime; v.load(); v.currentTime = t; set(); } }, 1000); };
    if (opt.now) ask(); else new IntersectionObserver((e) => e.at(-1).isIntersecting && ask(), { rootMargin: "130% 0%" }).observe(host);
    new IntersectionObserver((e) => { me.want = e.at(-1).isIntersecting; if (me.want) { ask(); if (opt.stream && hungry()) running.forEach((c) => c.seen() || c.stop.abort()); next(); } set(); }, { threshold: .15 }).observe(host); me.early = !opt.stream; return me;
  }
  // once the opening is over, fetch the rest quietly, nearest first, so they are ready before anyone scrolls there
  (function rest() { if (root.dataset.intro !== "done" || document.readyState !== "complete") return setTimeout(rest, 300); if (!navigator.connection?.saveData) { vids.forEach((x) => x.early && x.ask()); (function last() { if (waiting.size || running.size || filmOpen) return setTimeout(last, 400); vids.forEach((x) => x.ask()); })(); } })();
  const all = () => vids.forEach((x) => x.set()); document.addEventListener("visibilitychange", all);
  $$("[data-clip]").forEach((h) => clip(h, `/loops/${SMALL ? "s/" : ""}${h.dataset.clip}.mp4${NEW}`, `/loops/${h.dataset.clip}.jpg${NEW}`, null, { now: h.dataset.clip === "mix" }));

  /* raw to final: both takes sit side by side in one video, so they can never drift */
  (function () {
    const el = $("#rawv"), b = $("#rawsnd"); let x = .5, to = .5, touched = false, drag = false;
    const c = clip(el, "/loops/raw-final.mp4?v=2", null, (g, v) => { if (!touched) to = .5 + Math.sin(performance.now() / 1500) * .3; x += (to - x) * .16; el.style.setProperty("--x", x.toFixed(4)); const w = 540, cut = Math.round(w * x); if (cut > 0) g.drawImage(v, 0, 0, cut, 960, 0, 0, cut, 960); if (cut < w) g.drawImage(v, w + cut, 0, w - cut, 960, cut, 0, w - cut, 960); }, { stream: true });
    const still = new Image(); still.onload = () => { const cv = $("canvas", el); if (!el.classList.contains("is-on")) { const g = cv.getContext("2d"); g.drawImage(still, 0, 0, 270, 960, 0, 0, 270, 960); g.drawImage(still, 810, 0, 270, 960, 270, 0, 270, 960); cv.style.opacity = 1; } }; still.src = "/loops/raw-final.jpg";
    const at = (e) => { const r = el.getBoundingClientRect(); touched = true; to = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); el.setAttribute("aria-valuenow", Math.round(to * 100)); };
    el.addEventListener("pointerdown", (e) => { drag = true; el.setPointerCapture(e.pointerId); at(e); }); el.addEventListener("pointermove", (e) => drag && at(e)); ["pointerup", "pointercancel"].forEach((k) => el.addEventListener(k, () => drag = false));
    el.addEventListener("keydown", (e) => { const d = { ArrowLeft: -.08, ArrowRight: .08 }[e.key]; if (d) { e.preventDefault(); touched = true; to = Math.max(0, Math.min(1, to + d)); el.setAttribute("aria-valuenow", Math.round(to * 100)); } });
    b.addEventListener("click", () => { c.v.muted = !c.v.muted; if (!c.v.muted) c.v.currentTime = 0; b.textContent = c.v.muted ? "Sound on" : "Sound off"; b.setAttribute("aria-pressed", !c.v.muted); });
    new IntersectionObserver((e) => { if (!e.at(-1).isIntersecting && !c.v.muted) b.click(); }).observe(el);
  })();

  /* the film player */
  const dlg = $("dialog.film"), vid = $("video", dlg), pic = $("img", dlg); let watch, slow, seen = 0, seenAt = 0;
  function open(id) {
    const f = FILMS.find((q) => q.id === id), tall = !f, src = f ? f.src : [id], T = { "av1": 'video/mp4; codecs="av01.0.08M.08"', "hevc": 'video/mp4; codecs="hvc1.1.6.L120.90"' };
    dlg.classList.toggle("is-tall", tall); pic.src = `/loops/${id}.jpg`; pic.classList.remove("is-off"); vid.innerHTML = ""; vid.removeAttribute("src");
    const pick = src.find((s) => { const k = /-(av1|hevc)$/.exec(s); return !k || vid.canPlayType(T[k[1]]) === "probably"; }) || src.at(-1); vid.src = SMALL || speed < 15000 ? `/films/s/${id}.mp4${NEW}` : `/films/${pick}.mp4${NEW}`; // speed is in kbit/s, measured on the previews
    if (f && f.vtt) vid.innerHTML = `<track kind="captions" srclang="en" label="English" src="/films/${id}.vtt">`;
    dlg.setAttribute("aria-label", f ? f.n : REELS.find((r) => r[0] === id)[1]); $(".film__c").textContent = CREDIT[id] || ""; filmOpen = true; running.forEach((c) => c.stop.abort()); vids.forEach((x) => x.rest && x.rest()); dlg.classList.add("is-wait"); all(); dlg.showModal(); vid.play().catch(() => {}); seenAt = performance.now(); seen = 0;
    clearTimeout(slow); slow = setTimeout(() => { if (dlg.open && vid.currentTime < .1 && vid.readyState < 3 && !vid.src.includes("/films/s/")) { vid.src = `/films/s/${id}.mp4${NEW}`; vid.play().catch(() => {}); } }, 3000); clearInterval(watch); watch = setInterval(() => { const now = performance.now(), b = vid.buffered, end = b.length ? b.end(b.length - 1) : 0; if (end !== seen || vid.readyState > 2 || vid.paused && vid.currentTime > 0) { seen = end; seenAt = now; return; } if (now - seenAt > 7000) { const t = vid.currentTime; seenAt = now; vid.load(); vid.currentTime = t; vid.play().catch(() => {}); } }, 1000);
  }
  vid.addEventListener("playing", () => { pic.classList.add("is-off"); dlg.classList.remove("is-wait"); }); vid.addEventListener("waiting", () => dlg.classList.add("is-wait")); dlg.addEventListener("close", () => { clearInterval(watch); clearTimeout(slow); vid.pause(); vid.removeAttribute("src"); vid.innerHTML = ""; vid.load(); filmOpen = false; calm = performance.now() + 900; setTimeout(() => { if (filmOpen) return; vids.forEach((x) => x.back && x.back()); next(); }, 950); all(); });
  $(".film__x").addEventListener("click", () => dlg.close()); dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-play]"); if (b) open(b.dataset.play); });

  /* opening: the counter sits on the controller's screen, the camera pulls back, wire becomes clay becomes the finished render. After that the pointer moves the cut */
  (function () {
    const d = $("#dev"), im = $$("img", d), boot = $(".boot"), num = $("b", boot), FULL = { wire: [-.02, -.02], clay: [-.02, 1.02], final: [1.02, 1.02] }, skip = root.dataset.intro === "done"; let raf = 0, k = .12, hold = "final";
    const p = { a: 1.02, b: 1.02 }, to = { a: 1.02, b: 1.02 }, put = () => { for (const q in p) d.style.setProperty("--" + q, p[q].toFixed(4)); };
    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    function step() { let far = 0; for (const q in p) { p[q] += (to[q] - p[q]) * k; far = Math.max(far, Math.abs(to[q] - p[q])); } put(); raf = far > .0008 ? requestAnimationFrame(step) : 0; if (!raf && !d.matches(":hover")) d.classList.remove("is-cut"); }
    const run = () => { if (!raf) raf = requestAnimationFrame(step); }, press = () => $$(".modes button", d).forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === hold)), rest = () => { [to.a, to.b] = FULL[hold]; k = .09; run(); };
    const done = () => { p.a = p.b = to.a = to.b = 1.02; put(); d.style.transform = d.style.transformOrigin = ""; d.classList.remove("is-cut"); root.dataset.name = "in"; root.dataset.intro = "done"; measure(); };
    if (!skip) {
      history.scrollRestoration = "manual"; scrollTo(0, 0); p.a = p.b = -.02; put(); let hurry = false; const t00 = performance.now(), soon = () => hurry = true; ["pointerdown", "wheel", "keydown", "touchmove"].forEach((e) => addEventListener(e, soon, { passive: true, once: true }));
      // where the camera starts: so close that the screen fills the window
      const shot = () => { d.style.transform = ""; const r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .461; return { cx, cy, S: Math.max(innerWidth / (r.width * .505), innerHeight / (r.height * .495)), X: innerWidth / 2, Y: innerHeight / 2 }; };
      let g = shot(); d.style.transformOrigin = "50% 46.1%";
      const cam = (e) => { const s = Math.exp(Math.log(g.S) * (1 - e)), f = (s - 1) / (g.S - 1 || 1), x = (g.X - g.cx) * f, y = (g.Y - g.cy) * f; d.style.transform = `translateX(-50%) translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`; num.style.transform = `translate(calc(-50% + ${(g.cx + x - g.X).toFixed(2)}px), calc(-50% + ${(g.cy + y - g.Y).toFixed(2)}px)) scale(${(s / g.S).toFixed(4)})`; };
      cam(0); addEventListener("resize", () => { if (root.dataset.intro === "wait") { g = shot(); cam(0); } });
      const ready = Promise.race([Promise.all([...im.map((i) => i.decode().catch(() => {})), document.fonts ? document.fonts.load('400 100px "Geist"').catch(() => {}) : 0]), new Promise((r) => setTimeout(r, 9000))]); let ok = false; ready.then(() => ok = true);
      (function wait() { if (root.dataset.intro !== "wait") return done(); if (!ok || performance.now() - t00 < (hurry ? 500 : 1500)) return setTimeout(wait, 40); go(); })();
      function go() {
        const B = window.BOOT || { n: 0 }; B.off = true; const n0 = B.n; let t0;
        requestAnimationFrame(function f(t) { t0 = t0 || t; const s = (t - t0) / 1000, c = Math.min(1, s / .35), n = n0 + (100 - n0) * c; num.textContent = ("0" + Math.floor(n)).slice(n >= 100 ? -3 : -2).replace("0100", "100"); boot.style.setProperty("--n", n / 100);
          if (s < .5) return requestAnimationFrame(f); if (root.dataset.intro === "wait") { root.dataset.intro = "go"; g = shot(); }
          const u = s - .5; cam(ease(part(u, 0, 1.75))); p.b = part(u, .75, 1.65) * 1.04 - .02; p.a = part(u, 1.2, 2.1) * 1.04 - .02; put(); num.style.opacity = 1 - part(u, .75, 1.1); d.classList.toggle("is-cut", u > .75 && u < 2.05); if (u > 1.15) root.dataset.name = "in"; if (u < 2.15) requestAnimationFrame(f); else done(); });
      }
      // a hidden tab gets no frames: finish quietly if the visitor is away
      document.addEventListener("visibilitychange", () => { if (document.hidden && root.dataset.intro === "go") done(); });
    } else root.dataset.name = "in";
    const at = (e) => { if (root.dataset.intro !== "done") return; const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (e.target.closest(".modes")) return rest(); to.a = x - .11; to.b = x + .11; k = .2; d.classList.add("is-cut"); run(); };
    d.addEventListener("pointermove", at); d.addEventListener("pointerdown", at); d.addEventListener("pointerleave", () => root.dataset.intro === "done" && rest()); d.addEventListener("pointercancel", () => root.dataset.intro === "done" && rest());
    d.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b || root.dataset.intro !== "done") return; hold = b.dataset.m; press(); d.classList.add("is-cut"); rest(); });
  })();

  /* page colour and timeline both follow the middle of the screen */
  const secs = $$("[data-bg]"), names = { top: "Opening", raw: "Raw to final", reels: "Reels", models: "3D models", tools: "Tools", contact: "Contact" };
  const cut = secs.map((el) => { const f = FILMS.find((q) => q.id === el.id), id = el.id || "top"; return { el, id, n: f ? f.n : names[id], s: f ? f.s : id === "raw" ? 22 : id === "reels" ? REELS.reduce((a, r) => a + r[2], 0) : 0, img: f ? id : { raw: "raw-final", reels: "cypher", top: "mix" }[id] }; });
  const track = $(".tl__t"), head = $(".tl > i"), code = $(".tl__h b"), name = $(".tl__h span");
  track.innerHTML = cut.map((c) => `<a href="#${c.id}" class="${c.img ? "" : "is-flat"}" style="flex-grow:${c.s || 22};${c.img ? `background-image:url(/loops/${c.img}.jpg)` : ""}" aria-label="Go to ${c.n}" title="${c.n}"></a>`).join("");
  const bl = $$("a", track), nav = $(".nav"); let now = -1, tick = 0, lastY = 0, B = [];
  const measure = () => { B = bl.map((b) => { const r = b.getBoundingClientRect(); return [r.left, r.width]; }); see(); };
  function see() {
    tick = 0; const mid = innerHeight / 2; let i = 0; secs.forEach((s, k) => { if (s.getBoundingClientRect().top <= mid) i = k; });
    const r = secs[i].getBoundingClientRect(), top = i ? mid : -scrollY + 0, q = i ? Math.max(0, Math.min(1, (mid - r.top) / r.height)) : Math.max(0, Math.min(1, scrollY / Math.max(1, r.height - mid))), end = i === secs.length - 1 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    head.style.transform = `translateX(${(B[i][0] + B[i][1] * (end ? 1 : q)).toFixed(1)}px)`; const sec = cut.slice(0, i).reduce((a, c) => a + c.s, 0) + cut[i].s * q; code.textContent = String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(Math.floor(sec % 60)).padStart(2, "0");
    if (i !== now) { now = i; bl.forEach((b, k) => { b.classList.toggle("is-now", k === i); k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); name.textContent = cut[i].n; const c = secs[i].dataset.bg.split(",").map(Number); root.style.setProperty("--page", `rgb(${c})`); document.body.classList.toggle("on-blue", c[2] > 200 && c[0] < 90); document.body.classList.toggle("on-dark", c[0] * .3 + c[1] * .59 + c[2] * .11 < 125); $("meta[name=theme-color]").content = `rgb(${c})`; }
    const y = scrollY; nav.classList.toggle("is-up", y > 60); if (Math.abs(y - lastY) > 6) { nav.classList.toggle("is-away", y > lastY && y > 300); lastY = y; }
  }
  const ask = () => { if (!tick) tick = requestAnimationFrame(see); }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", measure); measure(); addEventListener("load", measure);
  new IntersectionObserver((e) => $(".shelf").classList.toggle("is-off", !e.at(-1).isIntersecting)).observe($(".shelf"));

  (function () {
    const L = $$(".f__t > *, .raw__t > *, .reels h2, .rl, .models__h > *, .tools__h > *, .end h2, .end__l"); let y0 = scrollY, t0 = performance.now(), fast = false; L.forEach((e) => e.classList.add("rv"));
    addEventListener("scroll", () => { const t = performance.now(), v = Math.abs(scrollY - y0) / Math.max(8, t - t0); fast = v > 5; y0 = scrollY; t0 = t; }, { passive: true });
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { if (fast || e.boundingClientRect.top < 0) e.target.classList.add("is-now"); e.target.classList.add("is-in"); o.unobserve(e.target); } }), { rootMargin: "0px 0px 6% 0px" }); L.forEach((e) => o.observe(e));
  })();

  /* tool graph, laid out like a node editor */
  (function () {
    const g = $("#graph"), svg = $("svg", g), every = ["one-circle", "hold-up", "old-light", "unshell", "slipkey", "likeness", "wapas", "phone", "documentary", "reels"];
    const TOOLS = [["Blender", "Models, light, renders", ["one-circle", "hold-up", "unshell", "slipkey", "phone", "reels"]], ["three.js", "3D scenes in code", ["one-circle", "old-light", "unshell", "likeness", "wapas", "reels"]], ["GLSL shaders", "Fire, stars, galaxies", ["old-light"]], ["Remotion", "Edits, titles, captions", ["documentary"]], ["Python", "Music and sound effects", ["one-circle", "hold-up", "old-light", "unshell", "slipkey", "likeness", "wapas", "phone", "reels"]], ["Kokoro", "The narrator’s voice", ["one-circle", "hold-up", "unshell", "slipkey", "likeness", "wapas"]], ["FFmpeg", "Joins it all, exports it", every]];
    const label = { phone: "Phone jhooth", reels: "Hip hop reels" }, img = { reels: "cypher" }, nodes = {}, links = [];
    const add = (id, cls, html, x, y) => { const b = document.createElement("button"); b.type = "button"; b.className = "node " + cls; b.innerHTML = html; g.append(b); nodes[id] = { b, x, y, id }; };
    TOOLS.forEach((t, i) => add("t" + i, "is-tool", `<b>${t[0]}</b><span>${t[1]}</span>`, i % 2 ? .07 : 0, (i + .1) / TOOLS.length));
    every.forEach((f, i) => add(f, "is-film", `<img src="/loops/${img[f] || f}.jpg" alt="" loading="lazy" draggable="false"><b>${label[f] || FILMS.find((q) => q.id === f).n}</b>`, i % 2 ? .93 : 1, (i + .1) / every.length));
    TOOLS.forEach((t, i) => t[2].forEach((f) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); svg.append(p); links.push({ p, a: "t" + i, b: f }); }));
    let W, H, pinned = null; const lay = () => { W = g.clientWidth; H = g.clientHeight; const small = W < 640; for (const n of Object.values(nodes)) { n.w = n.b.offsetWidth; n.h = n.b.offsetHeight; n.px = Math.round((small ? Math.round(n.x) : n.x) * (W - n.w)); n.py = Math.round(n.y * (H - 10)); place(n); } wires(); };
    const place = (n) => n.b.style.transform = `translate(${n.px}px, ${n.py}px)`;
    const wires = () => links.forEach((l) => { const a = nodes[l.a], b = nodes[l.b], x = a.px + a.w, y = a.py + a.h / 2, X = b.px, Y = b.py + b.h / 2, c = Math.max(34, Math.abs(X - x) * .5); l.p.setAttribute("d", `M${x} ${y}C${x + c} ${y} ${X - c} ${Y} ${X} ${Y}`); });
    const hot = (id) => { const on = new Set(id ? [id] : []); links.forEach((l) => { const h = id && (l.a === id || l.b === id); l.p.classList.toggle("is-hot", !!h); if (h) { on.add(l.a); on.add(l.b); svg.append(l.p); } }); g.classList.toggle("is-hot", !!id); for (const n of Object.values(nodes)) n.b.classList.toggle("is-hot", on.has(n.id)); };
    for (const n of Object.values(nodes)) { let s = null, moved = false;
      n.b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && hot(n.id)); n.b.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !s && hot(pinned)); n.b.addEventListener("focus", () => n.b.matches(":focus-visible") && hot(n.id));
      n.b.addEventListener("pointerdown", (e) => { s = [e.clientX - n.px, e.clientY - n.py, e.clientX, e.clientY]; moved = false; n.b.setPointerCapture(e.pointerId); });
      n.b.addEventListener("pointermove", (e) => { if (!s || !moved && Math.hypot(e.clientX - s[2], e.clientY - s[3]) < 5) return; moved = true; n.px = Math.max(0, Math.min(W - n.w, e.clientX - s[0])); n.py = Math.max(0, Math.min(H - n.h, e.clientY - s[1])); place(n); wires(); });
      ["pointerup", "pointercancel"].forEach((k) => n.b.addEventListener(k, () => s = null)); n.b.addEventListener("click", () => { if (moved) return; pinned = pinned === n.id ? null : n.id; hot(pinned); }); }
    new ResizeObserver(() => g.clientWidth !== W && lay()).observe(g); lay(); document.fonts && document.fonts.ready.then(lay); pinned = "t0"; hot("t0");
  })();
})();
