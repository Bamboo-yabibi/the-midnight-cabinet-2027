(() => {
  "use strict";

  /* Edit the wishes here. */
  const CURIOS = {
    flowers:  { no: "I",   name: "Pressed blooms, still hopeful",      wish: "May you bloom in places you once thought were impossible.",
                thName: "ดอกไม้ทับแห้งที่ยังเปี่ยมด้วยความหวัง", thWish: "ขอให้คุณผลิบานในที่ที่ครั้งหนึ่งเคยคิดว่าเป็นไปไม่ได้", notes: [523, 659, 784] },
    moth:     { no: "II",  name: "A moth who is unafraid of the dark", wish: "May the unknown be kind to you.",
                thName: "ผีเสื้อราตรีผู้ไม่หวาดกลัวความมืด", thWish: "ขอให้สิ่งที่ยังไม่รู้ อ่อนโยนต่อคุณ", notes: [440, 554, 740] },
    bottle:   { no: "III", name: "One small letter, kept in glass",    wish: "May you find beauty in the little things.",
                thName: "จดหมายฉบับน้อยที่เก็บรักษาไว้ในขวดแก้ว", thWish: "ขอให้คุณพบความงดงามในสิ่งเล็ก ๆ รอบตัว", notes: [587, 740, 880] },
    mushroom: { no: "IV",  name: "Moss caps, in no hurry at all",      wish: "May you grow at your own pace.",
                thName: "หมวกเห็ดกลางมอส ผู้ไม่เคยเร่งรีบ", thWish: "ขอให้คุณเติบโตตามจังหวะของตัวเอง", notes: [392, 494, 659] },
    ammonite: { no: "V",   name: "A spiral that keeps beginning",      wish: "May you have the courage to begin again.",
                thName: "เกลียววนที่เริ่มต้นใหม่เสมอ", thWish: "ขอให้คุณมีความกล้าที่จะเริ่มต้นใหม่อีกครั้ง", notes: [494, 622, 831] },
    star:     { no: "VI",  name: "A very small universe",              wish: "May your little universe become a beautiful place to live.",
                thName: "จักรวาลดวงจิ๋ว", thWish: "ขอให้จักรวาลเล็ก ๆ ของคุณ กลายเป็นที่ที่น่าอยู่และงดงาม", notes: [659, 831, 988] }
  };
  const MAX = 3;

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const room = $("room"), interior = $("interior"), card = $("card"), finale = $("finale");
  const selectedObjects = [];
  let sealed = false; /* true once the lantern is lit */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* English on top, smaller Thai underneath */
  function bilingual(el, en, th) {
    const span = document.createElement("span");
    span.className = "th";
    span.lang = "th";
    span.textContent = th;
    el.replaceChildren(en, span);
  }

  /* ---------- sound: synthesised, only ever after a click ---------- */
  let audio = null, muted = false;
  function chime(notes, gap = 0.12) {
    if (muted) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = audio || new Ctx();
    if (audio.state === "suspended") audio.resume();
    notes.forEach((freq, i) => {
      const t = audio.currentTime + i * gap;
      const osc = audio.createOscillator(), vol = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(vol).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }
  $("sound").addEventListener("click", () => {
    muted = !muted;
    $("sound").setAttribute("aria-pressed", String(!muted));
    bilingual($("sound-label"), muted ? "Sound off" : "Sound on", muted ? "ปิดเสียง" : "เปิดเสียง");
    if (!muted) chime([784]);
  });

  /* ---------- scenes (the browser Back button works too) ---------- */
  function show(scene) {
    if (scene === "final" && !selectedObjects.length) scene = "open";
    hideNotice();
    const isFinal = scene === "final";
    body.dataset.scene = scene === "closed" ? "closed" : "open";
    interior.inert = scene === "closed";
    finale.hidden = !isFinal;
    room.inert = isFinal;
    if (card.open) card.close();
    if (isFinal) {
      renderWishes();
      finale.scrollTop = 0;
      updateCountdown();
      $("hny").focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
    }
  }
  function go(scene) {
    history.pushState({ scene }, "");
    show(scene);
  }
  history.replaceState({ scene: "closed" }, "");
  addEventListener("popstate", (e) => show((e.state && e.state.scene) || "closed"));

  $("open").addEventListener("click", () => {
    chime([262, 330, 392, 523, 659], 0.16);
    go("open");
    setTimeout(() => interior.querySelector(".curio").focus({ preventScroll: true }), 1900);
  });

  /* ---------- wishes: choose between one and three ---------- */
  let lastCurio = null, noticeTimer = 0;
  const curios = interior.querySelectorAll(".curio");
  curios.forEach((button) => button.setAttribute("aria-pressed", "false"));

  function notify(en, th) {
    clearTimeout(noticeTimer);
    bilingual($("notice"), en, th);
    $("notice").classList.add("visible");
    noticeTimer = setTimeout(hideNotice, 3200);
  }
  function hideNotice() {
    clearTimeout(noticeTimer);
    $("notice").classList.remove("visible");
    $("notice").textContent = "";
  }
  function setChosen(button, chosen) {
    button.classList.toggle("chosen", chosen);
    button.setAttribute("aria-pressed", String(chosen));
  }
  function updateProgress() {
    const n = selectedObjects.length;
    bilingual($("count"), `${n} of ${MAX} wishes chosen`, `เลือกคำอวยพรแล้ว ${n} จาก ${MAX} ข้อ`);
    $("finish").disabled = !(n >= 1);
  }
  function openCard(button) {
    const id = button.dataset.id, item = CURIOS[id];
    bilingual($("card-no"), "Specimen No. " + item.no, "ของสะสมชิ้นที่ " + item.no);
    bilingual($("card-name"), item.name, item.thName);
    bilingual($("card-wish"), item.wish, item.thWish);
    /* reuse the drawing; strip ids so none are duplicated */
    const art = button.querySelector("svg").cloneNode(true);
    if (id !== "moth") art.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    else { const wing = art.querySelector("#moth-wing"); wing.id = "card-wing"; art.querySelector("use").setAttribute("href", "#card-wing"); }
    $("card-art").replaceChildren(art);
    card.showModal();
    chime(item.notes);
  }
  curios.forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id, at = selectedObjects.indexOf(id);
      lastCurio = button;
      hideNotice();
      if (sealed) {
        if (at > -1) openCard(button);
        else notify("Your lantern is already lit. Your wishes are kept.", "โคมของคุณจุดสว่างแล้ว คำอวยพรของคุณได้รับการเก็บรักษาไว้");
        return;
      }
      if (at > -1) {
        selectedObjects.splice(at, 1);
        setChosen(button, false);
        chime([330]);
      } else if (selectedObjects.length >= MAX) {
        notify("Your little cabinet can hold only three wishes.", "ตู้ใบน้อยของคุณเก็บคำอวยพรได้เพียงสามข้อ");
        return;
      } else {
        selectedObjects.push(id);
        setChosen(button, true);
        openCard(button);
      }
      updateProgress();
    });
  });

  function renderWishes() {
    $("chosen-wishes").replaceChildren(...selectedObjects.map((id) => {
      const li = document.createElement("li");
      bilingual(li, CURIOS[id].wish, CURIOS[id].thWish);
      return li;
    }));
  }
  $("card-close").addEventListener("click", () => card.close());
  card.addEventListener("click", (e) => { if (e.target === card) card.close(); });
  card.addEventListener("close", () => {
    if (body.dataset.scene !== "open" || !finale.hidden) return;
    if (lastCurio) lastCurio.focus({ preventScroll: true });
  });

  $("finish").addEventListener("click", () => {
    if (!(selectedObjects.length >= 1)) return;
    sealed = true;
    chime([392, 523, 659, 784, 1047, 1319], 0.18);
    go("final");
  });
  $("back").addEventListener("click", () => go("open"));
  $("restart").addEventListener("click", () => {
    selectedObjects.length = 0;
    sealed = false;
    curios.forEach((b) => setChosen(b, false));
    updateProgress();
    go("closed");
    $("open").focus({ preventScroll: true });
  });

  /* ---------- Thai for the fixed text in index.html ---------- */
  const THAI = [
    [".subtitle", "ของขวัญปีใหม่ชิ้นเล็ก ๆ"],
    [".intro p:nth-of-type(1)", "ณ ที่แห่งหนึ่ง ระหว่างวันวานและวันพรุ่งนี้..."],
    [".intro p:nth-of-type(2)", "มีบางสิ่งเล็ก ๆ กำลังรอคุณอยู่"],
    [".guide p", "เลือกของน่าพิศวงได้สูงสุดสามชิ้น แตะอีกครั้งเพื่อวางคืน"],
    ['[data-id="flowers"] .label', "ดอกไม้แห้ง"],
    ['[data-id="moth"] .label', "ผีเสื้อราตรี"],
    ['[data-id="bottle"] .label', "สารในขวดแก้ว"],
    ['[data-id="mushroom"] .label', "เห็ดกลางมอส"],
    ['[data-id="ammonite"] .label', "ก้นหอยโบราณ"],
    ['[data-id="star"] .label', "จักรวาลน้อย"],
    ["#sound-label", "เปิดเสียง"],
    ["#open", "เปิดตู้"],
    ["#count", `เลือกคำอวยพรแล้ว 0 จาก ${MAX} ข้อ`],
    ["#finish", "จุดโคมเที่ยงคืน"],
    ["#card-close", "เก็บคำอวยพรนี้ไว้"],
    ["#hny", "สวัสดีปีใหม่"],
    [".blessing", "ขอให้ปีนี้นำพาความมหัศจรรย์ที่ไม่คาดฝัน การเริ่มต้นอันอ่อนโยน และการค้นพบเล็ก ๆ ที่งดงามมาให้คุณ"],
    [".sign", "ด้วยความรัก จาก Yabibi"],
    ["#back", "กลับไปชมตู้อีกครั้ง"],
    ["#restart", "ปิดบานประตู แล้วเริ่มต้นใหม่"]
  ];
  THAI.forEach(([selector, th]) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.querySelectorAll(":scope > .th").forEach((old) => old.remove());
    const span = document.createElement("span");
    span.className = "th";
    span.lang = "th";
    span.textContent = th;
    el.append(span);
  });

  /* readability and spacing for the Thai lines */
  const style = document.createElement("style");
  style.textContent = `
    :root { --cab: min(84vw, 420px, calc((91vh - 470px) * .66)); }
    @media (min-width: 900px) { :root { --cab: min(420px, calc((100vh - 465px) * .66)); } }
    .label { line-height: 1.2; text-align: center; }
    .label .th { font-size: .85em; margin: 0; line-height: 1.5; color: #5a3b24; }
    .curio.chosen .label .th { color: #eee3c8; }
    .curio.chosen .label::after { content: none; }
    .curio.chosen .label .th::after { content: " ✦"; color: #ffe6a6; }
    .paper .th, .notice .th { color: #5a3b24; }
    .paper .brass .th { color: #eee3c8; }
    .finale h2 span.th { font-size: .45em; margin-top: 0; letter-spacing: normal; animation: none; }
    .sound .th { display: inline; margin-left: 6px; }
  `;
  document.head.append(style);

  /* ---------- finale decorations ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  function make(parent, className, styles) {
    const el = document.createElement("div");
    el.className = className;
    for (const [k, v] of Object.entries(styles)) el.style.setProperty(k, v);
    parent.appendChild(el);
    return el;
  }
  for (let i = 0; i < 70; i++) {
    const s = rand(1, 3) + "px";
    make($("sky"), "star", { left: rand(0, 100) + "%", top: rand(0, 85) + "%", width: s, height: s, "animation-delay": -rand(0, 3) + "s" });
  }
  const mothSVG = '<svg viewBox="0 0 100 80"><g fill="#d8c59c" stroke="#6d5438"><path d="M50 34C36 6 8 4 5 18s18 27 45 22c27 5 48-8 45-22S64 6 50 34z"/><path d="M50 42C28 40 16 58 26 68s22-6 24-20c2 14 14 30 24 20s-2-28-24-26z" fill="#a7855d"/></g><ellipse cx="50" cy="42" rx="3.5" ry="17" fill="#4a3524"/><g fill="#6e2a38"><circle cx="24" cy="22" r="4"/><circle cx="76" cy="22" r="4"/></g><path d="M49 26L38 10M51 26l11-16" stroke="#d9b96e" fill="none"/></svg>';
  [[6, 12], [80, 9], [12, 62], [84, 56], [66, 24]].forEach(([x, y], i) => {
    make($("moths"), "moth", {
      left: x + "%", top: y + "%", "--size": rand(34, 62) + "px", "--time": rand(6, 11) + "s",
      "--dx": (i % 2 ? -1 : 1) * rand(3, 9) + "vw", "animation-delay": -rand(0, 8) + "s"
    }).innerHTML = mothSVG;
  });

  function plantSVG(colour, kind) {
    let head;
    if (kind === 0) head = Array.from({ length: 7 }, (_, i) => `<ellipse cx="40" cy="22" rx="6" ry="14" fill="${colour}" transform="rotate(${i * 51} 40 34)"/>`).join("") + '<circle cx="40" cy="34" r="7" fill="#c5a05a"/>';
    else if (kind === 1) head = `<path d="M14 40C16 16 30 10 40 10s24 6 26 30q-26 8-52 0z" fill="${colour}"/><g fill="#f3e9cf"><circle cx="30" cy="26" r="3"/><circle cx="47" cy="20" r="2.5"/><circle cx="54" cy="33" r="3"/></g>`;
    else head = [[40, 14], [28, 24], [52, 24], [34, 38], [48, 40], [22, 40], [60, 38]].map(([x, y]) => `<path d="M40 70L${x} ${y}" stroke="#7d8b62"/><circle cx="${x}" cy="${y}" r="5" fill="#eadfc4"/>`).join("");
    return `<svg viewBox="0 0 80 160"><path d="M40 160Q34 100 40 ${kind === 2 ? 68 : 38}" stroke="#6f8057" stroke-width="3" fill="none"/><path d="M38 120Q8 116 6 88q30 4 32 32M40 100q28-2 34-30-30 4-34 30" fill="#48633f"/>${head}</svg>`;
  }
  const colours = ["#8e3a4a", "#b08a62", "#c9867c", "#7b2c3b"];
  [-3, 5, 13, 21, 71, 79, 87, 95].forEach((x, i) => {
    make($("garden"), "plant", {
      left: x + "%", "--w": `clamp(34px, ${rand(7, 11)}vw, ${rand(70, 115)}px)`,
      "--time": rand(3.5, 6) + "s", "animation-delay": -rand(0, 4) + "s"
    }).innerHTML = plantSVG(colours[i % colours.length], i % 3);
  });

  /* ---------- real clock on the cabinet and countdown ---------- */
  const NEW_YEAR = new Date(2027, 0, 1).getTime();
  function updateCountdown() {
    const left = NEW_YEAR - Date.now();
    if (left <= 0) {
      bilingual($("countdown"), "✦ 2027 is here. Welcome in. ✦", "✦ ปี 2027 มาถึงแล้ว ยินดีต้อนรับนะ ✦");
      return;
    }
    const mins = Math.ceil(left / 60000);
    const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    const unit = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    const parts = [d && unit(d, "day"), h && unit(h, "hour"), unit(m, "minute")].filter(Boolean);
    const thParts = [d && `${d} วัน`, h && `${h} ชั่วโมง`, `${m} นาที`].filter(Boolean);
    bilingual($("countdown"), `The new year arrives for you in ${parts.join(", ")}.`, `ปีใหม่จะมาถึงคุณในอีก ${thParts.join(" ")}`);
  }
  function tick() {
    const now = new Date();
    const m = now.getMinutes(), h = (now.getHours() % 12) + m / 60;
    $("hour-hand").setAttribute("transform", `rotate(${h * 30} 150 38)`);
    $("minute-hand").setAttribute("transform", `rotate(${m * 6} 150 38)`);
    updateCountdown();
  }
  tick();
  setInterval(tick, 10000);

  /* ---------- floating dust ---------- */
  const canvas = $("dust"), ctx = canvas.getContext("2d");
  let w = 0, h = 0, motes = [];
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    motes = Array.from({ length: Math.min(70, Math.round(w / 14)) }, () => ({
      x: rand(0, w), y: rand(0, h), r: rand(0.5, 2), vx: rand(-0.08, 0.08), vy: rand(-0.18, -0.03), p: rand(0, 6.3)
    }));
    draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const d of motes) {
      if (!calm) { d.x = (d.x + d.vx + w) % w; d.y = (d.y + d.vy + h) % h; }
      ctx.fillStyle = `rgba(240,214,150,${0.2 + 0.25 * (1 + Math.sin(t / 900 + d.p))})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function loop(t) { draw(t); requestAnimationFrame(loop); }
  addEventListener("resize", resize);
  resize();
  if (!calm) requestAnimationFrame(loop);
})();
