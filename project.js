// CONFIG sudah ada di config.js — edit di sana!

// Light mode ("Fancy Daydream" + Whimsical Atelier) permanen
document.documentElement.classList.remove("dark");
document.body.classList.remove("dark");

// ── Magic wand sparkle cursor trail ───────────────────────
const TRAIL_COUNT = 8;
const dots = [];
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const positions = Array.from({ length: TRAIL_COUNT }, () => ({ x: mouse.x, y: mouse.y }));
const sparkles = ["✦", "✧", "⋆", "✦", "✧", "⋆", "✦", "✧"];
const colors = [
  "#f472b6", "#e879f9", "#c084fc", "#e2b464",
  "#f07ca8", "#c084fc", "#f472b6", "#e2b464"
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

document.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });

let trailAngle = 0;
function animateTrail() {
  trailAngle += 1.5;
  positions[0].x += (mouse.x - positions[0].x) * 0.35;
  positions[0].y += (mouse.y - positions[0].y) * 0.35;
  for (let i = 1; i < TRAIL_COUNT; i++) {
    positions[i].x += (positions[i-1].x - positions[i].x) * 0.45;
    positions[i].y += (positions[i-1].y - positions[i].y) * 0.45;
  }
  dots.forEach((d, i) => {
    d.style.left = positions[i].x + "px";
    d.style.top  = positions[i].y + "px";
    d.style.transform = `translate(-50%, -50%) rotate(${trailAngle + i * 24}deg)`;
  });
  requestAnimationFrame(animateTrail);
}
animateTrail();

// ── Footer ────────────────────────────────────────────────
document.getElementById("footer-name").textContent = CONFIG.name;
document.getElementById("footer-year").textContent = new Date().getFullYear();

// ── Ambil project dari Supabase (fallback ke config.js) ──
function escapeDetailHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[m]));
}

async function loadProjectDetail() {
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get("id");

  const { projects } =
    typeof fetchPortfolioProjects === "function"
      ? await fetchPortfolioProjects()
      : { projects: (CONFIG.projects || []).map((item, i) => ({ ...item, id: i })) };

  let currentIdx = 0;
  if (idParam !== null) {
    currentIdx = projects.findIndex((item) => String(item.id) === String(idParam));
  }
  const p = currentIdx >= 0 ? projects[currentIdx] : null;

  if (!p) {
    document.querySelector("main").innerHTML = `
      <div class="stationery-frame rounded-3xl text-center py-24 px-6">
        <p class="font-fancy italic text-2xl text-purple-950">Project tidak ditemukan.</p>
        <a href="index.html" class="btn-fancy mt-6 h-10 px-6 text-sm">← Kembali</a>
      </div>`;
    return;
  }

  const isIT = p.category === "it";
  const tagClass = isIT ? "tag-it" : "tag-nonit";
  const tags = Array.isArray(p.tags) ? p.tags : [];
  const highlights = Array.isArray(p.highlights) ? p.highlights : [];
  const gallery = Array.isArray(p.gallery) ? p.gallery : [];

  // Title & page title
  document.title = `${p.title} — ${CONFIG.name}`;
  document.getElementById("project-title").textContent = p.title;

  // Cover image
  const cover = document.getElementById("project-cover");
  if (p.cover) {
    cover.innerHTML = `<img src="${escapeDetailHtml(p.cover)}" alt="${escapeDetailHtml(p.title)}" class="w-full h-full object-cover">`;
  } else {
    cover.innerHTML = `
      <div class="text-center px-6">
        <i class="fas ${isIT ? "fa-code" : "fa-palette"} text-6xl text-roseRibbon mb-3 float-bob"></i>
        <p class="font-fancy italic text-lg text-berry font-semibold">${escapeDetailHtml(p.title)}</p>
      </div>`;
  }

  // Category badge
  document.getElementById("project-category-badge").className = `tag ${tagClass} mb-3 inline-flex`;
  document.getElementById("project-category-badge").textContent = isIT ? "IT Project ✦" : "Non-IT Project ✦";

  // External link
  const linkEl = document.getElementById("project-link");
  if (p.link && p.link !== "#") {
    linkEl.href = p.link;
  } else {
    linkEl.classList.add("opacity-50", "pointer-events-none");
    linkEl.innerHTML = `<i class="fas fa-external-link-alt"></i> No Live Link`;
  }

  // Tags
  const tagsEl = document.getElementById("project-tags");
  tagsEl.innerHTML = "";
  tags.forEach((t) => {
    tagsEl.innerHTML += `<span class="tag">${escapeDetailHtml(t)}</span>`;
  });

  // Meta info
  const meta = [
    { icon: "fas fa-calendar", label: "Year", value: p.year || "—" },
    { icon: "fas fa-user", label: "My Role", value: p.role || "—" },
    { icon: "fas fa-clock", label: "Duration", value: p.duration || "—" },
    { icon: "fas fa-tag", label: "Category", value: isIT ? "IT" : "Non-IT" },
  ];
  const metaEl = document.getElementById("project-meta");
  metaEl.innerHTML = "";
  meta.forEach((m) => {
    metaEl.innerHTML += `
      <div class="fancy-card scallop-top card-hover p-4 pt-6 text-center">
        <i class="${m.icon} text-roseDeep mb-2 text-base"></i>
        <p class="text-xs text-mauve mb-1">${m.label}</p>
        <p class="font-semibold text-purple-950 text-sm">${escapeDetailHtml(m.value)}</p>
      </div>`;
  });

  // Description
  document.getElementById("project-desc").textContent = p.desc;

  // Highlights
  const hlEl = document.getElementById("project-highlights");
  hlEl.innerHTML = "";
  if (highlights.length) {
    highlights.forEach((h) => {
      hlEl.innerHTML += `
        <li class="fancy-card card-hover flex items-start gap-3 p-4 !rounded-2xl">
          <span class="w-6 h-6 rounded-full bg-gradient-to-tr from-roseRibbon via-purple-400 to-goldFoil flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
            <i class="fas fa-check text-white text-[10px]"></i>
          </span>
          <span class="text-sm text-berry/85 leading-relaxed">${escapeDetailHtml(h)}</span>
        </li>`;
    });
  } else {
    document.getElementById("section-highlights").classList.add("hidden");
  }

  // Gallery (Polaroid Style)
  if (gallery.length) {
    document.getElementById("section-gallery").classList.remove("hidden");
    const galleryEl = document.getElementById("project-gallery");
    galleryEl.innerHTML = "";
    gallery.forEach((img, i) => {
      const tilt = i % 2 === 0 ? "-1.2deg" : "1.2deg";
      galleryEl.innerHTML += `
        <div class="polaroid-card rounded-2xl p-2.5 pb-4" style="transform: rotate(${tilt});">
          <div class="washi-tape ${i % 2 === 1 ? "washi-tape-gold" : ""}"></div>
          <div class="rounded-xl overflow-hidden aspect-video bg-blush border border-roseRibbon/20">
            <img src="${escapeDetailHtml(img)}" alt="Gallery" class="w-full h-full object-cover">
          </div>
        </div>`;
    });
  }

  // Prev / Next navigation
  const prevEl = document.getElementById("prev-project");
  const nextEl = document.getElementById("next-project");
  if (currentIdx > 0) {
    const prevProj = projects[currentIdx - 1];
    prevEl.href = `project.html?id=${encodeURIComponent(prevProj.id)}`;
    prevEl.innerHTML = `<i class="fas fa-arrow-left transition-transform duration-300 group-hover:-translate-x-1"></i> ${escapeDetailHtml(prevProj.title)}`;
  } else {
    prevEl.classList.add("invisible");
  }
  if (currentIdx < projects.length - 1) {
    const nextProj = projects[currentIdx + 1];
    nextEl.href = `project.html?id=${encodeURIComponent(nextProj.id)}`;
    nextEl.innerHTML = `${escapeDetailHtml(nextProj.title)} <i class="fas fa-arrow-right transition-transform duration-300 group-hover:translate-x-1"></i>`;
  } else {
    nextEl.classList.add("invisible");
  }
}

loadProjectDetail();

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

const starSprinkles = Array.from({ length: 30 }, () => createSprinkle(true));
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
  const interactive = e.target.closest("a, button, .polaroid-card, .fancy-card, .stationery-frame");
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
