import type { Season } from "./season";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** Seconds before the particle appears, and seconds it then lives. */
  delay: number;
  life: number;
  color: string;
}

const FIREWORK_COLORS = ["#4ea7fc", "#f5b83d", "#f2647a", "#3fc28a"];
const GRAVITY = 90;

const between = (min: number, max: number) => min + Math.random() * (max - min);

function createSnow(width: number, height: number): Particle[] {
  // White flakes would vanish on the light theme.
  const color = document.documentElement.classList.contains("dark") ? "#eef1f6" : "#8fb4dc";
  const count = Math.min(140, Math.round(width / 9));
  return Array.from({ length: count }, () => {
    const size = between(1.2, 3.2);
    const vy = size * 45;
    return {
      x: Math.random() * width,
      y: -10,
      vx: between(-12, 12),
      vy,
      size,
      delay: between(0, 3),
      life: height / vy,
      color,
    };
  });
}

function createFireworks(width: number, height: number): Particle[] {
  return Array.from({ length: 6 }, (_, burst) => {
    const x = between(0.15, 0.85) * width;
    const y = between(0.15, 0.5) * height;
    const color = FIREWORK_COLORS[burst % FIREWORK_COLORS.length];
    return Array.from({ length: 44 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = between(50, 210);
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: between(1.2, 2.4),
        delay: burst * 0.4,
        life: between(0.9, 1.7),
        color,
      };
    });
  }).flat();
}

let running = false;

/** Snow or fireworks over the page, once. Skipped under reduced motion. */
export function playSeasonEffect(season: Season): void {
  if (running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:fixed;inset:0;width:${width}px;height:${height}px;pointer-events:none;z-index:50`;
  ctx.scale(pixelRatio, pixelRatio);
  document.body.appendChild(canvas);
  running = true;

  const isSnow = season === "christmas";
  const particles = isSnow ? createSnow(width, height) : createFireworks(width, height);
  const duration = Math.max(...particles.map((p) => p.delay + p.life));
  let start: number | undefined;

  // Positions follow from elapsed time, so the speed is the same at any refresh rate.
  function draw(now: number) {
    start ??= now;
    const elapsed = (now - start) / 1000;
    if (!ctx || elapsed >= duration) {
      canvas.remove();
      running = false;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      const age = elapsed - p.delay;
      if (age < 0 || age > p.life) continue;
      const progress = age / p.life;
      const x = p.x + p.vx * age + (isSnow ? Math.sin(age * 1.5 + p.size * 9) * 8 : 0);
      const y = p.y + p.vy * age + (isSnow ? 0 : (GRAVITY * age * age) / 2);
      ctx.globalAlpha = isSnow ? 0.9 * Math.min(1, (1 - progress) * 4) : 1 - progress;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}
