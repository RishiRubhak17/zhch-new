import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export default function BackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let mouseX = width * 0.5;
    let mouseY = height * 0.3;
    let gridOffset = 0;
    let paused = document.hidden;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 768 ? 16 : 28;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.24,
      size: 1 + Math.random() * 1.5,
      alpha: 0.14 + Math.random() * 0.35,
    }));

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (paused) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle mouse radial glow
      const grad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 340);
      grad.addColorStop(0, 'rgba(126, 58, 242, 0.085)');
      grad.addColorStop(1, 'rgba(126, 58, 242, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Slowly drifting 64px architectural grid
      gridOffset = (gridOffset + 0.12) % 64;
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridOffset; x < width; x += 64) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = gridOffset; y < height; y += 64) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Floating particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.fillStyle = `rgba(192, 132, 252, ${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (!paused) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
