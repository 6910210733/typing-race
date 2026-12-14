window.CarAnimation = (function () {
  'use strict';

  class ParticleSystem {
    constructor() {
      this.particles = [];
    }

    clear() {
      this.particles = [];
    }

    emitSmoke(x, y, intensity = 1) {
      const count = Math.min(3, Math.ceil(intensity * 2));
      for (let i = 0; i < count; i++) {
        this.particles.push({
          type: 'smoke',
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 4,
          vx: -45 - Math.random() * 65,
          vy: -10 - Math.random() * 22,
          radius: 4 + Math.random() * 5,
          alpha: 0.48,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25
        });
      }
    }

    emitFlame(x, y, color = '#FF9F43') {
      this.particles.push({
        type: 'flame',
        x,
        y: y + (Math.random() - 0.5) * 3,
        vx: -110 - Math.random() * 90,
        vy: (Math.random() - 0.5) * 14,
        radius: 4 + Math.random() * 4,
        color,
        alpha: 0.95,
        life: 0,
        maxLife: 0.16 + Math.random() * 0.08
      });
    }

    emitConfetti(x, y, count = 45) {
      const colors = ['#69F0AE', '#5B8CFF', '#FF9F43', '#FFD740', '#FF5252', '#E040FB'];
      for (let i = 0; i < count; i++) {
        this.particles.push({
          type: 'confetti',
          x,
          y,
          vx: (Math.random() - 0.5) * 260,
          vy: -120 - Math.random() * 180,
          size: 5 + Math.random() * 5,
          color: colors[i % colors.length],
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 10,
          alpha: 1,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.8
        });
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const ratio = p.life / p.maxLife;
        if (p.type === 'smoke') {
          p.radius += 16 * dt;
          p.alpha = 0.45 * (1 - ratio);
        } else if (p.type === 'flame') {
          p.radius *= 0.92;
          p.alpha = 1 - ratio;
        } else if (p.type === 'confetti') {
          p.vy += 340 * dt; // gravity
          p.angle += p.spin * dt;
          p.alpha = 1 - ratio * 0.7;
        }
      }
    }

    render(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        if (p.type === 'smoke') {
          ctx.fillStyle = '#B0B8C8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'flame') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'confetti') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        }
        ctx.restore();
      }
    }
  }

  return {
    ParticleSystem
  };
})();
