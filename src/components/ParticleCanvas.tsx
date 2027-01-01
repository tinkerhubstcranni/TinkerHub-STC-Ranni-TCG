import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ParticleCanvasHandle {
  burstPackRip: (x: number, y: number, width?: number) => void;
  burstCardReveal: (x: number, y: number, colors: string[]) => void;
  burstCardSwipe: (x: number, y: number, colors: string[]) => void;
  burstRareHolographic: (x: number, y: number) => void;
}

interface ParticleCanvasProps {
  ambientMode: 'none' | 'pack' | 'rare';
}

type ParticleKind = 'foil' | 'spark' | 'star' | 'orb' | 'ring';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  sizeY: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  flipPhase: number;
  flipSpeed: number;
  gravity: number;
  drag: number;
  glow: boolean;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  outerRadius: number,
  innerRadius: number,
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export const ParticleCanvas = forwardRef<ParticleCanvasHandle, ParticleCanvasProps>(
  ({ ambientMode }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const ambientModeRef = useRef(ambientMode);
    const reducedMotionRef = useRef(false);
    const timeoutIdsRef = useRef<number[]>([]);

    useEffect(() => {
      ambientModeRef.current = ambientMode;
    }, [ambientMode]);

    const addParticle = (p: Particle) => {
      if (reducedMotionRef.current && p.kind !== 'ring') return;
      if (particlesRef.current.length > 420) {
        particlesRef.current.splice(0, 40);
      }
      particlesRef.current.push(p);
    };

    useImperativeHandle(ref, () => ({
      burstPackRip(x: number, y: number, width = 280) {
        const foilPalette = ['#f5c542', '#ffe68c', '#ffffff', '#60a5fa', '#3b82f6', '#fde047'];
        // Foil shards along the horizontal tear seam
        for (let i = 0; i < 58; i++) {
          const offsetX = (Math.random() - 0.5) * width * 0.95;
          const speed = 120 + Math.random() * 440;
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
          addParticle({
            kind: 'foil',
            x: x + offsetX,
            y: y + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            size: 5 + Math.random() * 8,
            sizeY: 3 + Math.random() * 5,
            color: foilPalette[Math.floor(Math.random() * foilPalette.length)],
            alpha: 1,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.85,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 10,
            flipPhase: Math.random() * Math.PI * 2,
            flipSpeed: 6 + Math.random() * 10,
            gravity: 340,
            drag: 0.975,
            glow: Math.random() > 0.45,
          });
        }
        // Bright golden seam sparks
        for (let i = 0; i < 40; i++) {
          const offsetX = (Math.random() - 0.5) * width * 0.8;
          const angle = (Math.random() - 0.5) * Math.PI * 2;
          const speed = 140 + Math.random() * 380;
          addParticle({
            kind: i % 3 === 0 ? 'star' : 'spark',
            x: x + offsetX,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            size: i % 3 === 0 ? 5 + Math.random() * 5 : 2 + Math.random() * 3,
            sizeY: 2,
            color: Math.random() > 0.25 ? '#ffe893' : '#ffffff',
            alpha: 1,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.55,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 4,
            flipPhase: 0,
            flipSpeed: 0,
            gravity: 90,
            drag: 0.94,
            glow: true,
          });
        }
        // Expanding golden energy ring
        addParticle({
          kind: 'ring',
          x,
          y,
          vx: 0,
          vy: 0,
          size: 36,
          sizeY: 0,
          color: '#f5c542',
          alpha: 0.72,
          life: 0,
          maxLife: 0.58,
          rotation: 0,
          vRot: 0,
          flipPhase: 0,
          flipSpeed: 0,
          gravity: 0,
          drag: 1,
          glow: true,
        });
      },

      burstCardReveal(x: number, y: number, colors: string[]) {
        const count = 26;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
          const speed = 90 + Math.random() * 230;
          const isStar = i % 3 === 0;
          addParticle({
            kind: isStar ? 'star' : 'spark',
            x: x + (Math.random() - 0.5) * 140,
            y: y + (Math.random() - 0.5) * 190,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 35,
            size: isStar ? 5 + Math.random() * 5 : 2 + Math.random() * 3,
            sizeY: 2,
            color: colors[i % colors.length],
            alpha: 1,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.45,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 5,
            flipPhase: 0,
            flipSpeed: 0,
            gravity: 65,
            drag: 0.94,
            glow: true,
          });
        }
      },

      burstCardSwipe(x: number, y: number, colors: string[]) {
        for (let i = 0; i < 14; i++) {
          addParticle({
            kind: i % 4 === 0 ? 'star' : 'spark',
            x: x + (Math.random() - 0.5) * 90,
            y: y + (Math.random() - 0.5) * 110,
            vx: -110 - Math.random() * 190,
            vy: (Math.random() - 0.5) * 140,
            size: i % 4 === 0 ? 4 + Math.random() * 3.5 : 2 + Math.random() * 2.5,
            sizeY: 2,
            color: colors[i % colors.length],
            alpha: 0.9,
            life: 0,
            maxLife: 0.4 + Math.random() * 0.35,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 6,
            flipPhase: 0,
            flipSpeed: 0,
            gravity: 40,
            drag: 0.93,
            glow: true,
          });
        }
      },

      burstRareHolographic(x: number, y: number) {
        const holoPalette = [
          '#ffe57f',
          '#f5c542',
          '#ffffff',
          '#67e8f9',
          '#f9a8d4',
          '#c4b5fd',
          '#fde047',
        ];

        // Dual concentric shockwave rings
        addParticle({
          kind: 'ring',
          x,
          y,
          vx: 0,
          vy: 0,
          size: 48,
          sizeY: 0,
          color: '#ffe57f',
          alpha: 0.9,
          life: 0,
          maxLife: 0.78,
          rotation: 0,
          vRot: 0,
          flipPhase: 0,
          flipSpeed: 0,
          gravity: 0,
          drag: 1,
          glow: true,
        });

        // Wave 1: Grand radiant burst
        for (let i = 0; i < 84; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 130 + Math.random() * 440;
          const r = Math.random();
          const kind: ParticleKind = r < 0.4 ? 'star' : r < 0.74 ? 'foil' : 'spark';
          addParticle({
            kind,
            x: x + (Math.random() - 0.5) * 80,
            y: y + (Math.random() - 0.5) * 100,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 65,
            size:
              kind === 'star'
                ? 6 + Math.random() * 9
                : kind === 'foil'
                  ? 5 + Math.random() * 7
                  : 2.5 + Math.random() * 3.5,
            sizeY: 3 + Math.random() * 4.5,
            color: holoPalette[Math.floor(Math.random() * holoPalette.length)],
            alpha: 1,
            life: 0,
            maxLife: 1.05 + Math.random() * 1.15,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 9,
            flipPhase: Math.random() * Math.PI * 2,
            flipSpeed: 5 + Math.random() * 9,
            gravity: kind === 'foil' ? 210 : 75,
            drag: 0.96,
            glow: true,
          });
        }

        // Wave 2: Delayed prismatic shimmer cascade
        const t1 = window.setTimeout(() => {
          addParticle({
            kind: 'ring',
            x,
            y,
            vx: 0,
            vy: 0,
            size: 62,
            sizeY: 0,
            color: '#67e8f9',
            alpha: 0.65,
            life: 0,
            maxLife: 0.75,
            rotation: 0,
            vRot: 0,
            flipPhase: 0,
            flipSpeed: 0,
            gravity: 0,
            drag: 1,
            glow: true,
          });
          for (let i = 0; i < 48; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 110 + Math.random() * 290;
            addParticle({
              kind: i % 2 === 0 ? 'star' : 'orb',
              x: x + (Math.random() - 0.5) * 200,
              y: y + (Math.random() - 0.5) * 240,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 80,
              size: i % 2 === 0 ? 5 + Math.random() * 7 : 3 + Math.random() * 5,
              sizeY: 3,
              color: holoPalette[Math.floor(Math.random() * holoPalette.length)],
              alpha: 0.95,
              life: 0,
              maxLife: 1.0 + Math.random() * 1.1,
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 5,
              flipPhase: 0,
              flipSpeed: 0,
              gravity: -15,
              drag: 0.965,
              glow: true,
            });
          }
        }, 180);
        timeoutIdsRef.current.push(t1);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let width = window.innerWidth;
      let height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      let rafId = 0;
      let lastTime = performance.now();
      let ambientTimer = 0;

      const loop = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        ctx.clearRect(0, 0, width, height);

        const mode = ambientModeRef.current;
        if (!reducedMotionRef.current && mode !== 'none') {
          ambientTimer += dt;
          const interval = mode === 'rare' ? 0.055 : 0.28;
          if (ambientTimer >= interval) {
            ambientTimer = 0;
            const cx = width * 0.5;
            const cy = height * 0.49;

            if (mode === 'pack') {
              addParticle({
                kind: 'orb',
                x: cx + (Math.random() - 0.5) * 340,
                y: cy + (Math.random() - 0.5) * 380,
                vx: (Math.random() - 0.5) * 14,
                vy: -16 - Math.random() * 20,
                size: 1.5 + Math.random() * 2.2,
                sizeY: 1.5,
                color: Math.random() > 0.3 ? '#f5c542' : '#ffffff',
                alpha: 0.42,
                life: 0,
                maxLife: 2.2 + Math.random() * 1.4,
                rotation: 0,
                vRot: 0,
                flipPhase: 0,
                flipSpeed: 0,
                gravity: -4,
                drag: 0.995,
                glow: true,
              });
            } else if (mode === 'rare') {
              const rareColors = ['#ffe57f', '#f5c542', '#67e8f9', '#f9a8d4', '#ffffff'];
              // Orbit near card perimeter
              const edge = Math.floor(Math.random() * 4);
              const spreadW = Math.min(width * 0.34, 210);
              const spreadH = Math.min(height * 0.42, 270);
              let sx = cx;
              let sy = cy;
              if (edge === 0) {
                sx = cx + (Math.random() - 0.5) * spreadW * 2;
                sy = cy - spreadH + (Math.random() - 0.5) * 40;
              } else if (edge === 1) {
                sx = cx + (Math.random() - 0.5) * spreadW * 2;
                sy = cy + spreadH + (Math.random() - 0.5) * 30;
              } else if (edge === 2) {
                sx = cx - spreadW + (Math.random() - 0.5) * 45;
                sy = cy + (Math.random() - 0.5) * spreadH * 1.9;
              } else {
                sx = cx + spreadW + (Math.random() - 0.5) * 45;
                sy = cy + (Math.random() - 0.5) * spreadH * 1.9;
              }
              const isStar = Math.random() > 0.58;
              addParticle({
                kind: isStar ? 'star' : 'orb',
                x: sx,
                y: sy,
                vx: (sx - cx) * 0.08 + (Math.random() - 0.5) * 18,
                vy: -24 - Math.random() * 38,
                size: isStar ? 4.5 + Math.random() * 5.5 : 2 + Math.random() * 3.2,
                sizeY: 2,
                color: rareColors[Math.floor(Math.random() * rareColors.length)],
                alpha: 0.85,
                life: 0,
                maxLife: 1.4 + Math.random() * 1.2,
                rotation: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 2.5,
                flipPhase: 0,
                flipSpeed: 0,
                gravity: -12,
                drag: 0.99,
                glow: true,
              });
            }
          }
        }

        const list = particlesRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            list.splice(i, 1);
            continue;
          }

          const progress = p.life / p.maxLife;
          if (p.kind === 'ring') {
            p.size += dt * 620;
            const ringAlpha = p.alpha * (1 - progress) * (1 - progress);
            ctx.save();
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = Math.max(0, ringAlpha);
            ctx.lineWidth = Math.max(1, 5 * (1 - progress));
            ctx.shadowBlur = 24;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            continue;
          }

          p.vx *= Math.pow(p.drag, dt * 60);
          p.vy *= Math.pow(p.drag, dt * 60);
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vRot * dt;
          p.flipPhase += p.flipSpeed * dt;

          const fade =
            p.kind === 'orb'
              ? Math.sin(progress * Math.PI)
              : progress < 0.7
                ? 1
                : 1 - (progress - 0.7) / 0.3;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.max(0, p.alpha * fade);
          ctx.fillStyle = p.color;

          if (p.glow) {
            ctx.shadowBlur = p.kind === 'star' ? 14 : 10;
            ctx.shadowColor = p.color;
          }

          if (p.kind === 'foil') {
            const flipScale = Math.cos(p.flipPhase);
            ctx.scale(1, Math.max(0.18, Math.abs(flipScale)));
            ctx.fillRect(-p.size / 2, -p.sizeY / 2, p.size, p.sizeY);
          } else if (p.kind === 'star') {
            const pulse = 0.78 + Math.sin(progress * Math.PI * 4) * 0.22;
            drawFourPointStar(ctx, p.size * pulse, p.size * 0.26 * pulse);
          } else if (p.kind === 'orb') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.65, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
        timeoutIdsRef.current = [];
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />
    );
  },
);

ParticleCanvas.displayName = 'ParticleCanvas';
