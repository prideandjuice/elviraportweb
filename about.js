// CONFIG sudah ada di config.js — edit CONFIG.aboutPage di sana!

// Light mode ("Fancy Daydream" + Whimsical Atelier) permanen
document.documentElement.classList.remove("dark");
document.body.classList.remove("dark");

const about = CONFIG.aboutPage || {};

// ── Static content ────────────────────────────────────────
document.title = `About ${CONFIG.name} — Storybook`;
document.getElementById("footer-name").textContent = CONFIG.name;
document.getElementById("footer-year").textContent = new Date().getFullYear();
document.getElementById("about-photo").src = CONFIG.photo || "assets/potoku.jpg";
document.getElementById("about-photo-caption").textContent = `Hi, I'm ${CONFIG.name.split(" ")[0]} ✦`;
document.getElementById("about-greeting").textContent = about.greeting || "Welcome to my little storybook";
document.getElementById("about-headline").textContent = about.headline || "Behind the Pixels & Pretty Code";
document.getElementById("about-note").textContent = `"${about.note || CONFIG.biod}"`;
document.getElementById("note-author").textContent = CONFIG.name.split(" ")[0];

// ── Live clock Medan (WIB UTC+7) ─────────────────────────
function updateClock() {
  const now = new Date().toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const el = document.getElementById("about-live-clock");
  if (el) el.textContent = now;
}
updateClock();
setInterval(updateClock, 1000);

// ── Story paragraphs ──────────────────────────────────────
const storyEl = document.getElementById("about-story");
(about.story || [CONFIG.biod]).forEach((para) => {
  const p = document.createElement("p");
  p.textContent = para;
  storyEl.appendChild(p);
});

// ── Personality Traits ────────────────────────────────────
const traitsEl = document.getElementById("about-traits");
(about.traits || []).forEach((t) => {
  traitsEl.innerHTML += `
    <span class="tag gap-1.5 py-1 px-3.5">
      <i class="${t.icon} text-roseDeep text-[11px]"></i>
      <span>${t.text}</span>
    </span>`;
});

// ── Polaroid Moodboard / Snippets ─────────────────────────
const moodEl = document.getElementById("moodboard-grid");
const tilts = ["-2deg", "1.6deg", "-1.3deg", "2deg"];
(about.moodboard || []).forEach((m, i) => {
  moodEl.innerHTML += `
    <figure class="polaroid-card rounded-2xl p-3 pb-5 flex flex-col gap-3" style="transform: rotate(${tilts[i % tilts.length]});">
      <div class="washi-tape ${i % 2 === 1 ? "washi-tape-gold" : ""}"></div>
      <div class="rounded-xl overflow-hidden aspect-square bg-blush border border-roseRibbon/20">
        <img src="${m.image}" alt="${m.caption}" class="w-full h-full object-cover">
      </div>
      <figcaption class="font-hand text-xl text-berry text-center leading-tight px-1">${m.caption}</figcaption>
    </figure>`;
});

// ── Scroll reveal ─────────────────────────────────────────
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));

// ── Back to top ───────────────────────────────────────────
const backBtn = document.getElementById("back-to-top");
window.addEventListener("scroll", () =>
  backBtn.classList.toggle("show", window.scrollY > 360),
);
backBtn.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);

// ── Magic wand sparkle cursor trail ───────────────────────
const TRAIL_COUNT = 8;
const dots = [];
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const positions = Array.from({ length: TRAIL_COUNT }, () => ({ x: mouse.x, y: mouse.y }));
const sparkles = ["✦", "✧", "⋆", "✦", "✧", "⋆", "✦", "✧"];
const colors = [
  "#f472b6", "#e879f9", "#c084fc", "#e2b464",
  "#f07ca8", "#c084fc", "#f472b6", "#e2b464",
];
const container = document.getElementById("trail-container");

for (let i = 0; i < TRAIL_COUNT; i++) {
  const d = document.createElement("div");
  d.className = "trail-dot";
  d.textContent = sparkles[i];
  const size = 16 - i * 1.2;
  d.style.cssText = `font-size:${size}px;color:${colors[i]};opacity:${1 - i * 0.1};text-shadow:0 0 10px ${colors[i]};`;
  container.appendChild(d);
  dots.push(d);
}

document.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

let trailAngle = 0;
function animateTrail() {
  trailAngle += 1.5;
  positions[0].x += (mouse.x - positions[0].x) * 0.35;
  positions[0].y += (mouse.y - positions[0].y) * 0.35;
  for (let i = 1; i < TRAIL_COUNT; i++) {
    positions[i].x += (positions[i - 1].x - positions[i].x) * 0.45;
    positions[i].y += (positions[i - 1].y - positions[i].y) * 0.45;
  }
  dots.forEach((d, i) => {
    d.style.left = positions[i].x + "px";
    d.style.top = positions[i].y + "px";
    d.style.transform = `translate(-50%, -50%) rotate(${trailAngle + i * 24}deg)`;
  });
  requestAnimationFrame(animateTrail);
}
animateTrail();

// ── Whimsical Canvas (Tiny Star Sprinkles & Confetti) ────
const canvas = document.getElementById("whimsy-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
let W = (canvas ? (canvas.width = window.innerWidth) : 0);
let H = (canvas ? (canvas.height = window.innerHeight) : 0);

window.addEventListener("resize", () => {
  if (!canvas) return;
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
});

let motionEnabled = true;
const motionBtn = document.getElementById("motion-toggle-btn");
const motionStatus = document.getElementById("motion-status");

if (motionBtn) {
  motionBtn.addEventListener("click", () => {
    motionEnabled = !motionEnabled;
    if (motionStatus) motionStatus.textContent = motionEnabled ? "On" : "Off";
    motionBtn.setAttribute("aria-pressed", String(motionEnabled));
    document.body.classList.toggle("motion-paused", !motionEnabled);
  });
}

const sprinkleColors = ["#F472B6", "#C084FC", "#E2B464", "#F9A8D4", "#A855F7"];
const sprinkleTypes = ["star4", "star4", "star5", "dot"];

function createSprinkle(randomY = false) {
  const type = sprinkleTypes[Math.floor(Math.random() * sprinkleTypes.length)];
  const size =
    type === "dot"
      ? Math.random() * 2 + 1.5
      : type === "star5"
        ? Math.random() * 3 + 3.5
        : Math.random() * 4 + 3;
  return {
    x: Math.random() * (W || window.innerWidth),
    y: randomY
      ? Math.random() * (H || window.innerHeight)
      : (H || window.innerHeight) + 20 + Math.random() * 60,
    size,
    type,
    vy: Math.random() * 0.35 + 0.14,
    swayAmp: Math.random() * 0.35 + 0.12,
    swayPhase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.02,
    alpha: Math.random() * 0.55 + 0.25,
    twinkleSpeed: Math.random() * 0.014 + 0.005,
    color: sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)],
  };
}

const starSprinkles = Array.from({ length: 34 }, () => createSprinkle(true));
const confetti = [];
const popParticles = [];

function launchConfettiShower(count = 80) {
  const confettiColors = ["#F07CA8", "#FDE4EE", "#C084FC", "#E2B464", "#D95D8E"];
  for (let i = 0; i < count; i++) {
    confetti.push({
      x: Math.random() * W,
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 3.5,
      vy: Math.random() * 3 + 2.2,
      w: Math.random() * 8 + 5,
      h: Math.random() * 4 + 3,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
    });
  }
}

const confettiBtn = document.getElementById("confetti-btn");
if (confettiBtn) {
  confettiBtn.addEventListener("click", () => launchConfettiShower(95));
}

function createSprinkleBurst(x, y) {
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.8 + 0.9;
    popParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 3.5 + 2.5,
      type: i % 3 === 0 ? "star5" : "star4",
      rot: Math.random() * Math.PI * 2,
      color: sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)],
      life: 1,
    });
  }
}

window.addEventListener("mousedown", (e) => {
  if (!canvas) return;
  const interactive = e.target.closest(
    "a, button, .flip-card, .polaroid-card, .fancy-card, .stationery-frame, .sticky-note",
  );
  if (interactive) return;
  createSprinkleBurst(e.clientX, e.clientY);
});

function drawFourPointStar(x, y, size, color, alpha, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFivePointStar(x, y, size, color, alpha, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    const ox = Math.cos(outerAngle) * size;
    const oy = Math.sin(outerAngle) * size;
    const ix = Math.cos(innerAngle) * (size * 0.45);
    const iy = Math.sin(innerAngle) * (size * 0.45);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSprinkle(s) {
  if (s.type === "dot") {
    ctx.save();
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (s.type === "star5") {
    drawFivePointStar(s.x, s.y, s.size, s.color, s.alpha, s.rot);
  } else {
    drawFourPointStar(s.x, s.y, s.size, s.color, s.alpha, s.rot);
  }
}

function animateCanvas() {
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);

  starSprinkles.forEach((s, idx) => {
    if (motionEnabled) {
      s.y -= s.vy;
      s.swayPhase += 0.015;
      s.x += Math.sin(s.swayPhase) * s.swayAmp;
      s.rot += s.vRot;
      s.alpha += s.twinkleSpeed;
      if (s.alpha > 0.85 || s.alpha < 0.2) s.twinkleSpeed *= -1;
      if (s.y < -20) starSprinkles[idx] = createSprinkle(false);
    }
    drawSprinkle(s);
  });

  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.x += c.vx + Math.sin(c.rot) * 0.6;
    c.y += c.vy;
    c.rot += c.vRot;
    if (c.y > H + 30) {
      confetti.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }

  for (let i = popParticles.length - 1; i >= 0; i--) {
    const p = popParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.rot += 0.06;
    p.life -= 0.028;
    if (p.life <= 0) {
      popParticles.splice(i, 1);
      continue;
    }
    if (p.type === "star5") {
      drawFivePointStar(p.x, p.y, p.size, p.color, p.life, p.rot);
    } else {
      drawFourPointStar(p.x, p.y, p.size, p.color, p.life, p.rot);
    }
  }

  requestAnimationFrame(animateCanvas);
}

if (ctx) animateCanvas();
