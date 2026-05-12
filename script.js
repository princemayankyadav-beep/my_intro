/* ─────────────────────────────────────────────
   Mayank Yadav · Portfolio · script.js
   ───────────────────────────────────────────── */

const root = document.documentElement;
const meter = document.querySelector(".scroll-meter span");
const revealItems = document.querySelectorAll("[data-reveal]");
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");
const tiltCards = document.querySelectorAll(".tilt-card");
const canvas = document.getElementById("kinetic-field");
const ctx = canvas.getContext("2d");
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
const liveTime = document.getElementById("live-time");
const themeToggleBtn = document.getElementById("theme-toggle");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0, height = 0;
let particles =[];
let pointer = { x: 0, y: 0, active: false };
let currentTheme = root.getAttribute('data-theme') || 'dark';

// ─── THEME TOGGLE ────────────────────────────
themeToggleBtn.addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", currentTheme);
  localStorage.setItem("theme", currentTheme);
});

// ─── CUSTOM CURSOR ───────────────────────────
let ringX = 0, ringY = 0;
let rafCursor;

function animateCursor() {
  ringX += (pointer.x - ringX) * 0.15;
  ringY += (pointer.y - ringY) * 0.15;

  if (cursorDot) {
    cursorDot.style.left = pointer.x + "px";
    cursorDot.style.top = pointer.y + "px";
  }
  if (cursorRing) {
    cursorRing.style.left = ringX + "px";
    cursorRing.style.top = ringY + "px";
  }

  rafCursor = requestAnimationFrame(animateCursor);
}

if (!prefersReducedMotion && cursorDot && cursorRing) {
  animateCursor();

  document.querySelectorAll("a, button, .tilt-card").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursorRing.style.width = "48px";
      cursorRing.style.height = "48px";
      // Using a CSS variable approach here is cleaner, but inline works nicely for transitions
      cursorRing.style.borderColor = currentTheme === 'light' ? "rgba(0, 119, 153, 0.8)" : "rgba(94, 240, 255, 0.8)";
      cursorDot.style.transform = "translate(-50%, -50%) scale(1.6)";
    });
    el.addEventListener("mouseleave", () => {
      cursorRing.style.width = "32px";
      cursorRing.style.height = "32px";
      cursorRing.style.borderColor = currentTheme === 'light' ? "rgba(0, 119, 153, 0.4)" : "rgba(94, 240, 255, 0.5)";
      cursorDot.style.transform = "translate(-50%, -50%) scale(1)";
    });
  });
}

// ─── LIVE CLOCK ──────────────────────────────
function updateClock() {
  if (!liveTime) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  liveTime.textContent = `${hh}:${mm}:${ss}`;
}
updateClock();
setInterval(updateClock, 1000);

// ─── CANVAS (Theme-Aware) ────────────────────
function setCanvasSize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// Particle color sets based on active theme
const PALETTES = {
  dark: {
    particles: [
      "rgba(94, 240, 255, 0.55)",   // cyan
      "rgba(122, 255, 200, 0.45)",  // mint
      "rgba(255, 190, 85, 0.35)",   // amber
      "rgba(181, 123, 255, 0.40)",  // violet
      "rgba(255, 107, 149, 0.30)",  // rose
    ],
    lines: [[94, 240, 255], [122, 255, 200], [181, 123, 255]],
    bg: ["rgba(94, 240, 255, 0.05)", "rgba(181, 123, 255, 0.02)", "rgba(0, 0, 0, 0)"]
  },
  light: {
    particles:[
      "rgba(0, 119, 153, 0.45)",    // dark cyan
      "rgba(0, 138, 94, 0.35)",     // dark mint
      "rgba(204, 102, 0, 0.25)",    // dark amber
      "rgba(107, 33, 204, 0.30)",   // dark violet
      "rgba(214, 36, 79, 0.20)",    // dark rose
    ],
    lines: [[0, 119, 153], [0, 138, 94], [107, 33, 204]],
    bg: ["rgba(0, 119, 153, 0.04)", "rgba(107, 33, 204, 0.02)", "rgba(255, 255, 255, 0)"]
  }
};

function createParticles() {
  const count = Math.min(80, Math.max(40, Math.floor((width * height) / 18000)));
  particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    size: i % 6 === 0 ? 2.4 : i % 4 === 0 ? 1.8 : 1.2,
    colorIndex: i % PALETTES.dark.particles.length,
    lineColorIndex: i % PALETTES.dark.lines.length,
    pulse: Math.random() * Math.PI * 2,
  }));
}

function drawField() {
  ctx.clearRect(0, 0, width, height);

  // Re-check theme inside draw loop to instantly adapt
  const palette = PALETTES[root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'];

  const gradient = ctx.createRadialGradient(width * 0.4, height * 0.4, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.8);
  gradient.addColorStop(0, palette.bg[0]);
  gradient.addColorStop(0.5, palette.bg[1]);
  gradient.addColorStop(1, palette.bg[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  particles.forEach((p, i) => {
    if (!prefersReducedMotion) {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.015;
    }

    if (p.x < -20) p.x = width + 20;
    if (p.x > width + 20) p.x = -20;
    if (p.y < -20) p.y = height + 20;
    if (p.y > height + 20) p.y = -20;

    for (let j = i + 1; j < particles.length; j++) {
      const o = particles[j];
      const dx = p.x - o.x, dy = p.y - o.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 140) {
        const alpha = 0.12 * (1 - dist / 140);
        const [r, g, b] = palette.lines[p.lineColorIndex];
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(o.x, o.y);
        ctx.stroke();
      }
    }

    if (pointer.active) {
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 220) {
        // Pointer connection line is always cyan-based, but darker in light mode
        const [pr, pg, pb] = palette.lines[0]; 
        ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${0.18 * (1 - dist / 220)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
    }

    const twinkle = 0.5 + 0.5 * Math.sin(p.pulse);
    const baseColor = palette.particles[p.colorIndex];
    ctx.globalAlpha = 0.6 + twinkle * 0.4;
    ctx.fillStyle = baseColor;
    const size = p.size * (0.8 + twinkle * 0.3);
    
    ctx.beginPath();
    ctx.arc(p.x, p.y, size/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  if (!prefersReducedMotion) requestAnimationFrame(drawField);
}

// ─── SCROLL ──────────────────────────────────
function updateScrollState() {
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  meter.style.width = `${Math.min(progress * 100, 100)}%`;

  let activeId = "home";
  sections.forEach((s) => {
    const rect = s.getBoundingClientRect();
    if (rect.top <= 160 && rect.bottom >= 160) activeId = s.id;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });
}

// ─── TILT ─────────────────────────────────────
function handleTilt(e) {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;

  card.style.setProperty("--rx", `${y * -5}deg`);
  card.style.setProperty("--ry", `${x * 6}deg`);
  card.style.setProperty("--tx", `${x * 3}px`);
  card.style.setProperty("--ty", `${y * 3}px`);
}

function clearTilt(e) {
  const card = e.currentTarget;
  card.style.setProperty("--rx", "0deg");
  card.style.setProperty("--ry", "0deg");
  card.style.setProperty("--tx", "0px");
  card.style.setProperty("--ty", "0px");
}

// ─── REVEAL ───────────────────────────────────
function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const siblings = Array.from(entry.target.parentElement.querySelectorAll("[data-reveal]"));
          const order = siblings.indexOf(entry.target);
          const delay = Math.min(order * 60, 260);
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
}

// ─── ICONS ────────────────────────────────────
function initIcons() {
  if (window.lucide) {
    window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
  }
}

// ─── MAGNETIC BUTTONS ─────────────────────────
function initMagneticButtons() {
  if (prefersReducedMotion) return;

  document.querySelectorAll(".button, .icon-link").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.22;
      const dy = (e.clientY - cy) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-2px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

// ─── TYPING EFFECT ────────────────────────────
function initCountUp() {
  const statNums = document.querySelectorAll(".stat-num");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = el.textContent.trim();
          if (/^\d+$/.test(target)) {
            const end = parseInt(target);
            let current = 0;
            const step = Math.max(1, Math.floor(end / 20));
            const interval = setInterval(() => {
              current = Math.min(current + step, end);
              el.textContent = current;
              if (current >= end) clearInterval(interval);
            }, 50);
          }
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.8 }
  );
  statNums.forEach((el) => observer.observe(el));
}

// ─── EVENTS ───────────────────────────────────
window.addEventListener("resize", () => {
  setCanvasSize();
  createParticles();
  if (prefersReducedMotion) drawField();
});

window.addEventListener("scroll", updateScrollState, { passive: true });

window.addEventListener("pointermove", (e) => {
  pointer = { x: e.clientX, y: e.clientY, active: true };
}, { passive: true });

window.addEventListener("pointerleave", () => { pointer.active = false; });

if (!prefersReducedMotion) {
  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", handleTilt);
    card.addEventListener("pointerleave", clearTilt);
  });
}

// ─── INIT ─────────────────────────────────────
setCanvasSize();
createParticles();
drawField();
updateScrollState();
initReveal();
initIcons();
initMagneticButtons();
initCountUp();