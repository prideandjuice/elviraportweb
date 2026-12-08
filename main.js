// CONFIG sudah ada di config.js — edit di sana!

// Light mode ("Fancy Daydream" + Whimsical Atelier) permanen
document.documentElement.classList.remove("dark");
document.body.classList.remove("dark");

// ── Static text ───────────────────────────────────────────
document.getElementById("hero-name").textContent = CONFIG.name;
document.getElementById("nav-logo").src = CONFIG.logo || "";
document.getElementById("hero-bio").textContent = CONFIG.bio;
document.getElementById("hero-photo").src = CONFIG.photo;
document.getElementById("footer-name").textContent = CONFIG.name;
document.getElementById("footer-year").textContent = new Date().getFullYear();
document.getElementById("about-text").textContent = CONFIG.biod;

// ── Typing effect ─────────────────────────────────────────
const typedEl = document.getElementById("typed-role");
let roleIdx = 0,
  charIdx = 0,
  deleting = false;
function typeRole() {
  const current = CONFIG.roles[roleIdx];
  typedEl.textContent = current.substring(0, deleting ? --charIdx : ++charIdx);
  if (!deleting && charIdx === current.length) {
    deleting = true;
    setTimeout(typeRole, 1500);
    return;
  }
  if (deleting && charIdx === 0) {
    deleting = false;
    roleIdx = (roleIdx + 1) % CONFIG.roles.length;
  }
  setTimeout(typeRole, deleting ? 60 : 100);
}
typeRole();

// ── Social links ──────────────────────────────────────────
const socialContainer = document.getElementById("social-links");
CONFIG.socials.forEach((s) => {
  const a = document.createElement("a");
  a.href = s.url;
  a.target = "_blank";
  a.title = s.label;
  a.className =
    "fancy-card social-wiggle w-10 h-10 !rounded-full flex items-center justify-center text-roseDeep hover:text-goldFoil transition-colors text-base";
  a.innerHTML = `<i class="${s.icon}"></i>`;
  socialContainer.appendChild(a);
});

// ── Live clock Medan (WIB UTC+7) ─────────────────────────
function updateClock() {
  const now = new Date().toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  document.getElementById("live-clock").textContent = now;
}
updateClock();
setInterval(updateClock, 1000);

// ── About stats ───────────────────────────────────────────
const statsGrid = document.getElementById("about-stats");
CONFIG.stats.forEach((s) => {
  statsGrid.innerHTML += `
    <div class="fancy-card card-hover p-4 text-center">
      <div class="text-3xl font-bold gradient-text font-fancy">${s.value}</div>
      <div class="text-xs font-medium text-mauve mt-1">${s.label}</div>
    </div>`;
});

// ── Projects (Polaroid Gallery with Washi Tape + Supabase) ──
const grid = document.getElementById("projects-grid");
const polaroidTilts = ["-1.4deg", "1.2deg", "-0.9deg", "1.4deg", "-1.1deg", "0.9deg"];
let allProjects = (CONFIG.projects || []).map((p, index) => ({ ...p, id: p.id ?? index }));
let activeProjectFilter = "all";

function escapeProjectHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[m]));
}

function renderProjects(filter = activeProjectFilter) {
  activeProjectFilter = filter;
  grid.innerHTML = "";
  const filtered = allProjects.filter((p) => filter === "all" || p.category === filter);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full fancy-card p-8 text-center text-sm text-mauve">
        Belum ada project di kategori ini.
      </div>`;
    return;
  }

  filtered.forEach((p, idx) => {
    const isIT = p.category === "it";
    const tagClass = isIT ? "tag-it" : "tag-nonit";
    const tags = Array.isArray(p.tags) ? p.tags : [];
    const tilt = polaroidTilts[idx % polaroidTilts.length];
    const tapeGold = idx % 2 === 1;
    const caption = p.role || (p.year ? `Crafted in ${p.year}` : "Featured Work");

    const coverHtml = p.cover
      ? `<img src="${escapeProjectHtml(p.cover)}" alt="${escapeProjectHtml(p.title)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">`
      : `<div class="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-strawberry to-peachCream/60 text-roseDeep">
           <i class="fas ${isIT ? "fa-code" : "fa-palette"} text-3xl mb-1.5"></i>
           <span class="font-hand text-lg text-mauve">${escapeProjectHtml(p.year || "Atelier")}</span>
         </div>`;

    const card = document.createElement("article");
    card.className = "group polaroid-card rounded-2xl p-4 pb-5 flex flex-col justify-between gap-3.5";
    card.style.transform = `rotate(${tilt})`;
    card.innerHTML = `
      <div class="washi-tape ${tapeGold ? "washi-tape-gold" : ""}"></div>
      <div class="space-y-3">
        <div class="rounded-xl overflow-hidden border border-roseRibbon/25 bg-blush aspect-[16/10]">
          ${coverHtml}
        </div>
        <div class="space-y-1.5 px-1">
          <div class="flex items-center justify-between gap-2">
            <span class="tag ${tagClass} shrink-0">${isIT ? "IT" : "Non-IT"}</span>
            <span class="font-hand text-lg text-mauve leading-none truncate">${escapeProjectHtml(caption)}</span>
          </div>
          <h3 class="font-fancy italic font-bold text-purple-950 text-xl leading-snug pt-0.5">${escapeProjectHtml(p.title)}</h3>
          <p class="text-xs sm:text-sm text-mauve leading-relaxed line-clamp-3">${escapeProjectHtml(p.desc)}</p>
        </div>
      </div>
      <div class="space-y-3 pt-2.5 border-t border-dashed border-roseRibbon/25 px-1">
        <div class="flex flex-wrap gap-1.5">${tags.map((t) => `<span class="tag">${escapeProjectHtml(t)}</span>`).join("")}</div>
        <a href="project.html?id=${encodeURIComponent(p.id)}"
           class="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-strawberry/80 hover:bg-roseRibbon text-berry hover:text-white text-xs font-semibold transition-colors">
          View Project <span class="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
        </a>
      </div>`;
    grid.appendChild(card);
  });
}

// Render awal dari config.js, lalu otomatis sinkronkan dari Supabase bila aktif
renderProjects();
(async () => {
  if (typeof fetchPortfolioProjects === "function") {
    const { projects } = await fetchPortfolioProjects();
    allProjects = projects;
    renderProjects(activeProjectFilter);
  }
})();

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderProjects(btn.dataset.filter);
  });
});

// ── Skills (Scalloped Recipe Cards + Bold Percentage) ────
const skillsGrid = document.getElementById("skills-grid");
CONFIG.skills.forEach((s) => {
  skillsGrid.innerHTML += `
    <div class="fancy-card scallop-top card-hover p-5 pt-7">
      <div class="flex items-center gap-3 mb-3.5">
        <div class="w-10 h-10 rounded-full border border-roseRibbon/35 bg-strawberry flex items-center justify-center text-roseDeep shadow-sm">
          <i class="${s.icon}"></i>
        </div>
        <span class="font-semibold text-purple-950 text-sm">${s.name}</span>
        <span class="ml-auto text-sm font-extrabold text-purple-950 tabular-nums px-2.5 py-0.5 rounded-full bg-strawberry/90 border border-roseRibbon/45">${s.level}%</span>
      </div>
      <div class="w-full h-2.5 bg-strawberry/70 rounded-full overflow-hidden border border-roseRibbon/30">
        <div class="skill-bar-fill" data-level="${s.level}"></div>
      </div>
    </div>`;
});

// ── Experience / Timeline (Satin Ribbon & Coquette Bow) ──
const timeline = document.getElementById("timeline");
timeline.innerHTML = `<div class="timeline-line"></div>`;
CONFIG.experience.forEach((e, i) => {
  const isGold = i % 2 === 1;
  const stroke = isGold ? "#E2B464" : "#F07CA8";
  const fill = isGold ? "#FFEAD9" : "#FDE4EE";
  timeline.innerHTML += `
    <div class="flex gap-6 mb-10 pl-12 relative fade-in" style="transition-delay:${i * 0.15}s">
      <div class="timeline-bow ${isGold ? "timeline-bow-gold" : ""} absolute left-0 top-4">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 11.5C9.5 8.5 5 8 4.5 11C4 14 8.5 14.5 11.5 12.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M12 11.5C14.5 8.5 19 8 19.5 11C20 14 15.5 14.5 12.5 12.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="12" cy="12" r="2" fill="${stroke}"/>
        </svg>
      </div>
      <div class="fancy-card card-hover p-5 sm:p-6 flex-1">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <h3 class="font-fancy italic font-bold text-purple-950 text-xl">${e.role}</h3>
          <span class="tag">${e.period}</span>
        </div>
        <p class="text-sm font-semibold text-roseRibbon mb-2">${e.company}</p>
        <p class="text-sm text-mauve leading-relaxed">${e.desc}</p>
      </div>
    </div>`;
});

// ── Scroll animations + skill bars ───────────────────────
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        entry.target.querySelectorAll(".skill-bar-fill").forEach((bar) => {
          bar.style.width = bar.dataset.level + "%";
        });
      }
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));

// ── Navbar active link on scroll ─────────────────────────
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");
window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach((link) =>
    link.classList.toggle("active-link", link.dataset.section === current),
  );
});

// ── Mobile menu ───────────────────────────────────────────
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobile-menu");
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle(
    "open",
    mobileMenu.classList.toggle("hidden") === false,
  );
});
document.querySelectorAll(".mobile-nav").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
    hamburger.classList.remove("open");
  });
});

// ── Contact links ─────────────────────────────────────────
const contactLinks = document.getElementById("contact-links");
CONFIG.socials.forEach((s) => {
  contactLinks.innerHTML += `
    <a href="${s.url}" target="_blank"
      class="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-blush border border-roseRibbon/25 hover:border-roseRibbon hover:bg-strawberry/50 transition-all">
      <div class="w-9 h-9 rounded-xl bg-buttercream border border-roseRibbon/25 flex items-center justify-center text-roseDeep text-base shrink-0">
        <i class="${s.icon}"></i>
      </div>
      <span class="font-semibold text-sm text-berry">${s.label}</span>
      <i class="fas fa-arrow-right ml-auto text-xs text-roseRibbon transition-transform duration-300 group-hover:translate-x-1"></i>
    </a>`;
});

// ── Magic wand sparkle cursor trail ───────────────────────
const TRAIL_COUNT = 8;
const dots = [];
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const positions = Array.from({ length: TRAIL_COUNT }, () => ({
  x: mouse.x,
  y: mouse.y,
}));
const sparkles = ["✦", "✧", "⋆", "✦", "✧", "⋆", "✦", "✧"];
const colors = [
  "#f472b6",
  "#e879f9",
  "#c084fc",
  "#e2b464",
  "#f07ca8",
  "#c084fc",
  "#f472b6",
  "#e2b464",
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

// ── Photo tilt effect ─────────────────────────────────────
const photoEl = document.getElementById("hero-photo");
photoEl.addEventListener("mousemove", (e) => {
  const rect = photoEl.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  photoEl.style.transform = `perspective(600px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale(1.05)`;
});
photoEl.addEventListener("mouseleave", () => {
  photoEl.style.transform =
    "perspective(600px) rotateY(0deg) rotateX(0deg) scale(1)";
});

// ── Back to top ───────────────────────────────────────────
const backBtn = document.getElementById("back-to-top");
window.addEventListener("scroll", () =>
  backBtn.classList.toggle("show", window.scrollY > 400),
);
backBtn.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);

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

const starSprinkles = Array.from({ length: 42 }, () => createSprinkle(true));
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
      x,
      y,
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
    "a, button, input, textarea, .polaroid-card, .fancy-card, .stationery-frame",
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
      if (s.y < -20) {
        starSprinkles[idx] = createSprinkle(false);
      }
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
