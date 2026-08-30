import { useEffect, useRef } from "react";

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  spin: number;
  angle: number;
  isStar?: boolean;
}

interface RuneRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export function MagicalEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const particles: SparkParticle[] = [];
    const rings: RuneRing[] = [];

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const colors = ["#f8e5b9", "#f3ca65", "#e5a83b", "#ffdd80", "#ffffff", "#b38f4d"];

    const spawnSparkBurst = (x: number, y: number, count = 28) => {
      // Add expanding runic shockwave ring
      rings.push({
        x,
        y,
        radius: 4,
        maxRadius: 75,
        alpha: 0.95,
        color: "#f3ca65",
      });

      // Add golden particles and glittering stars
      for (let i = 0; i < count; i++) {
        const speed = Math.random() * 4.8 + 1.5;
        const angle = Math.random() * Math.PI * 2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (Math.random() * 1.8),
          size: Math.random() * 3.5 + 1.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          decay: Math.random() * 0.024 + 0.016,
          spin: (Math.random() - 0.5) * 0.25,
          angle: Math.random() * Math.PI * 2,
          isStar: Math.random() > 0.4,
        });
      }
    };

    const handleClick = (e: MouseEvent) => {
      spawnSparkBurst(e.clientX, e.clientY, 32);
    };

    window.addEventListener("click", handleClick, { passive: true });

    // Expose global trigger for custom modal / door openings
    (window as any).triggerMagicalBurst = (x?: number, y?: number) => {
      const cx = x ?? window.innerWidth / 2;
      const cy = y ?? window.innerHeight / 2;
      spawnSparkBurst(cx, cy, 60);
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render & update runic rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.radius += (ring.maxRadius - ring.radius) * 0.12 + 1.5;
        ring.alpha -= 0.035;

        if (ring.alpha <= 0) {
          rings.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.lineWidth = 2;
        ctx.shadowColor = "#f3ca65";
        ctx.shadowBlur = 14;
        ctx.stroke();

        // Inner decorative circle
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, Math.max(0, ring.radius * 0.62), 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.globalAlpha = Math.max(0, ring.alpha * 0.55);
        ctx.stroke();
        ctx.restore();
      }

      // Render & update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // Gentle gravity
        p.vx *= 0.98;
        p.alpha -= p.decay;
        p.angle += p.spin;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 9;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.isStar) {
          // 4-pointed golden sparkle star
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s * 2.4);
          ctx.quadraticCurveTo(0, 0, s * 2.4, 0);
          ctx.quadraticCurveTo(0, 0, 0, s * 2.4);
          ctx.quadraticCurveTo(0, 0, -s * 2.4, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s * 2.4);
          ctx.fill();
        } else {
          // Circular ember
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("click", handleClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
