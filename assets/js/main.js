/* =========================================================
   EDIT: content for the hero section
   ========================================================= */

// Words that type out after "I build ..." in the hero heading.
const TYPED_WORDS = [
  "fast servers.",
  "useful tools.",
  "web apps.",
  "smart software.",
];

// Lines that play in the hero terminal.
// cmd = typed with a "$" prompt; out = printed instantly; muted = grey text.
const TERMINAL_SCRIPT = [
  { cmd: "whoami" },
  { out: "ratish · software developer" },
  { cmd: "cat skills.txt" },
  { out: "[skill], [skill], [skill]" },
  { cmd: "ls projects/" },
  { out: "[project-one]  [project-two]  [project-three]" },
  { cmd: "echo $STATUS" },
  { out: "[what you're up to right now]" },
  { muted: "# edit me in assets/js/main.js" },
];

/* =========================================================
   Behaviour (no need to edit below this line)
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

document.documentElement.classList.remove("no-js");
$("#year").textContent = new Date().getFullYear();

/* ---------- Nav: background on scroll, hide on scroll down, mobile menu ---------- */
const nav = $("#nav");
const toggle = $("#nav-toggle");
const links = $("#nav-links");
let lastY = 0;

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 20);
  nav.classList.toggle("hidden", y > lastY && y > 400 && !links.classList.contains("open"));
  lastY = y;

  const max = document.documentElement.scrollHeight - window.innerHeight;
  $(".progress").style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
}, { passive: true });

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
});
$$("a", links).forEach((a) => a.addEventListener("click", () => {
  links.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}));

/* ---------- Highlight the nav link for the section on screen ---------- */
const sections = $$("main section[id]");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    $$("a", links).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => sectionObserver.observe(s));

/* ---------- Reveal elements as they scroll in, count up stats ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = $$(".reveal", el.parentElement);
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 5) * 80}ms`;
    el.classList.add("in");
    const num = $(".stat__num[data-count]", el);
    if (num) countUp(num);
    revealObserver.unobserve(el);
  });
}, { threshold: 0.12 });
$$(".reveal").forEach((el) => revealObserver.observe(el));

function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion || !target) { el.textContent = target.toLocaleString(); return; }
  const start = performance.now();
  const dur = 1400;
  const step = (now) => {
    const t = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased).toLocaleString();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Typing words in the hero heading ---------- */
(function typeLoop() {
  const el = $("#typed");
  if (!el || !TYPED_WORDS.length) return;
  if (reduceMotion) { el.textContent = TYPED_WORDS[0]; return; }
  let word = 0, char = 0, deleting = false;
  const tick = () => {
    const current = TYPED_WORDS[word];
    char += deleting ? -1 : 1;
    el.textContent = current.slice(0, char);
    let delay = deleting ? 40 : 85;
    if (!deleting && char === current.length) { deleting = true; delay = 1800; }
    else if (deleting && char === 0) { deleting = false; word = (word + 1) % TYPED_WORDS.length; delay = 350; }
    setTimeout(tick, delay);
  };
  el.textContent = "";
  setTimeout(tick, 600);
})();

/* ---------- Terminal animation ---------- */
(function terminal() {
  const term = $("#term");
  if (!term) return;
  const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const lineHtml = (l) => l.cmd !== undefined ? `<span class="p">$</span> ${escape(l.cmd)}`
    : l.muted !== undefined ? `<span class="n">${escape(l.muted)}</span>`
    : `<span class="o">${escape(l.out)}</span>`;

  if (reduceMotion) { term.innerHTML = TERMINAL_SCRIPT.map(lineHtml).join("\n"); return; }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function play() {
    for (;;) {
      term.innerHTML = "";
      for (const line of TERMINAL_SCRIPT) {
        if (line.cmd !== undefined) {
          const row = document.createElement("span");
          term.appendChild(row);
          for (let i = 0; i <= line.cmd.length; i++) {
            row.innerHTML = `<span class="p">$</span> ${escape(line.cmd.slice(0, i))}<span class="caret"></span>`;
            await sleep(55 + Math.random() * 50);
          }
          row.innerHTML = lineHtml(line);
          await sleep(250);
        } else {
          term.insertAdjacentHTML("beforeend", lineHtml(line));
          await sleep(320);
        }
        term.insertAdjacentHTML("beforeend", "\n");
      }
      term.insertAdjacentHTML("beforeend", `<span class="p">$</span> <span class="caret"></span>`);
      await sleep(5000);
    }
  }
  // Start when the hero is visible.
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { play(); obs.disconnect(); }
  }).observe(term);
})();

/* ---------- Cursor glow and card tilt (mouse only) ---------- */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
  const glow = $(".cursor-glow");
  window.addEventListener("pointermove", (e) => {
    glow.style.opacity = "1";
    glow.style.transform = `translate(${e.clientX - 260}px, ${e.clientY - 260}px)`;
  }, { passive: true });

  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

/* ---------- Hero background: drifting points that link up near each other and the cursor ---------- */
(function field() {
  const canvas = $("#field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999 };
  let w, h, points, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(Math.floor((w * h) / 16000), 110);
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const linkDist = 130;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (!reduceMotion) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let j = i + 1; j < points.length; j++) {
        const q = points[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < linkDist) {
          ctx.strokeStyle = `rgba(124, 92, 255, ${0.22 * (1 - d / linkDist)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(56, 232, 198, ${0.45 * (1 - md / 180)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = "rgba(200, 210, 255, 0.55)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  canvas.parentElement.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  window.addEventListener("resize", resize);
  resize();
  draw();
})();
