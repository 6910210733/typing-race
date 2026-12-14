/* ==========================================================================
   TYPING DRAG RACING — AERODYNAMIC WIND & MOTION FX ENGINE (CarAeroFX)
   Auto-hooks onto race canvas car sprites + provides manual CarAeroFX API
   ========================================================================== */

(function () {
  class CarAeroFX {
    constructor() {
      this.windStreams = [];
      this.particles = [];
      this.ambientStreaks = [];
      this.carStates = new Map();
      this.lastTimestamp = performance.now();
      this.cachedWpm = 0;
      this.lastDomScan = 0;
    }

    /**
     * อ่านค่า WPM ปัจจุบันจากหน้าจอ Telemetry เพื่อคำนวณความแรงลมแม้กล้องแพนตามรถ
     */
    readLiveWpm(now) {
      if (now - this.lastDomScan < 140) return this.cachedWpm;
      this.lastDomScan = now;

      let detectedWpm = 0;
      const wpmEl =
        document.querySelector('#wpm, #speed-wpm, [data-stat="wpm"], .wpm-value');
      if (wpmEl) {
        const val = parseFloat(wpmEl.textContent.replace(/[^0-9.]/g, ''));
        if (!Number.isNaN(val)) detectedWpm = val;
      } else {
        // ค้นหาจากการ์ดที่มีคำว่า SPEED (WPM)
        const cards = document.querySelectorAll('div');
        for (let i = 0; i < cards.length; i++) {
          const txt = cards[i].textContent || '';
          if (txt.includes('SPEED (WPM)') && txt.length < 40) {
            const match = txt.replace('SPEED (WPM)', '').match(/(\d+(?:\.\d+)?)/);
            if (match) {
              detectedWpm = parseFloat(match[1]);
              break;
            }
          }
        }
      }
      this.cachedWpm = detectedWpm;
      return detectedWpm;
    }

    /**
     * ตรวจจับว่าเป็นรูปภาพรถแข่งหรือไม่
     */
    isCarImage(img, width, height) {
      if (!img) return false;
      const src = (img.src || img.currentSrc || '').toLowerCase();
      if (src.includes('/cars/') || src.includes('car-') || src.includes('_car')) {
        return true;
      }
      return false;
    }

    /**
     * อัปเดตสถานะและสร้างอนุภาคลมปะทะตัวถังรอบรถ 1 คัน
     */
    emitForCar(id, x, y, width, height, speedRatio, accentColor) {
      if (speedRatio <= 0.04) return;

      // 1. เส้นกระแสลมโค้งพาดผ่านหลังคาและฝากระโปรง (Roof & Hood Slipstream)
      if (Math.random() < 0.35 + speedRatio * 0.65) {
        const isTopFlow = Math.random() < 0.68;
        const startX = x + width * (0.72 + Math.random() * 0.35);
        const startY = isTopFlow
          ? y + height * (0.04 + Math.random() * 0.28)
          : y + height * (0.74 + Math.random() * 0.18);

        this.windStreams.push({
          x: startX,
          y: startY,
          length: 34 + speedRatio * 88 + Math.random() * 28,
          vx: -(220 + speedRatio * 560),
          curve: isTopFlow ? -(8 + speedRatio * 14) : 3,
          alpha: Math.min(0.22 + speedRatio * 0.45, 0.78),
          width: 1.4 + speedRatio * 1.1,
          color: speedRatio > 0.72 ? '#00F0FF' : '#E0F2FE',
          life: 1.0,
          decay: 1.9 + speedRatio * 1.3
        });
      }

      // 2. ลมวนท้ายสปอยเลอร์ (Rear Spoiler Vortex Ribbon)
      if (speedRatio > 0.32 && Math.random() < speedRatio * 0.48) {
        this.particles.push({
          type: 'vortex',
          x: x + width * 0.08,
          y: y + height * 0.24,
          vx: -(160 + speedRatio * 340),
          vy: (Math.random() - 0.5) * 18,
          phase: Math.random() * Math.PI * 2,
          amp: 3 + speedRatio * 5,
          length: 26 + speedRatio * 45,
          color: accentColor || '#38BDF8',
          alpha: 0.42,
          life: 1.0,
          decay: 2.2
        });
      }

      // 3. ควันยางล้อหลังตอนออกตัวหรือเร่งความเร็ว (Launch Tire Smoke)
      if (speedRatio < 0.62 && Math.random() < 0.48) {
        this.particles.push({
          type: 'smoke',
          x: x + width * 0.18,
          y: y + height * 0.84,
          vx: -(45 + speedRatio * 110) + (Math.random() - 0.5) * 24,
          vy: -(10 + Math.random() * 18),
          radius: 4 + Math.random() * 5,
          grow: 16,
          alpha: 0.32,
          life: 1.0,
          decay: 1.65
        });
      }

      // 4. เส้นสปีดไลน์เฉียดตัวถัง (High-Velocity Speed Streaks)
      if (speedRatio > 0.45 && Math.random() < speedRatio * 0.55) {
        this.particles.push({
          type: 'streak',
          x: x + width * (0.2 + Math.random() * 0.7),
          y: y + height * (0.1 + Math.random() * 0.8),
          vx: -(360 + speedRatio * 680),
          vy: 0,
          length: 30 + speedRatio * 75,
          color: accentColor || '#00F0FF',
          alpha: 0.48,
          life: 1.0,
          decay: 2.8
        });
      }
    }

    /**
     * วาดเอฟเฟกต์ใต้ท้องรถและเปลวไฟท่อไอเสียก่อนวาดตัวรถ
     */
    renderBehindCar(ctx, x, y, width, height, speedRatio, accentColor) {
      ctx.save();

      // แสงสะท้อนพื้นสนามใต้ท้องรถ (Ground Effect Underglow)
      const glowColor = accentColor || '#00F0FF';
      const glow = ctx.createRadialGradient(
        x + width * 0.5,
        y + height * 0.88,
        4,
        x + width * 0.5,
        y + height * 0.88,
        width * 0.56
      );
      glow.addColorStop(0, speedRatio > 0.1 ? 'rgba(0, 240, 255, 0.28)' : 'rgba(59, 130, 246, 0.16)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 14, y + height * 0.7, width + 28, height * 0.36);

      // เปลวไฟท่อไอเสียท้ายรถ (Exhaust Nitro Flame)
      if (speedRatio > 0.26) {
        const flicker = 0.72 + Math.random() * 0.52;
        const flameLen = (16 + speedRatio * 44) * flicker;
        const exX = x + width * 0.04;
        const exY = y + height * 0.73;

        const flameGrad = ctx.createLinearGradient(exX, exY, exX - flameLen, exY);
        flameGrad.addColorStop(0, '#FFFFFF');
        flameGrad.addColorStop(0.32, speedRatio > 0.68 ? '#00F0FF' : '#FFB800');
        flameGrad.addColorStop(0.7, '#FF3B5C');
        flameGrad.addColorStop(1, 'rgba(255, 59, 92, 0)');

        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(exX, exY - 3.8);
        ctx.lineTo(exX - flameLen, exY + (Math.random() - 0.5) * 3.5);
        ctx.lineTo(exX, exY + 3.8);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    /**
     * อัปเดตและวาดเส้นกระแสลม ควันยาง และลมวนทั้งหมดบน Canvas
     */
    renderParticles(ctx, dt) {
      ctx.save();

      // 1. ควันยาง & สปีดไลน์ & ลมวนสปอยเลอร์
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;

        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        if (p.type === 'smoke') {
          p.radius += p.grow * dt;
          ctx.fillStyle = `rgba(203, 213, 225, ${p.alpha * p.life})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'streak') {
          const grad = ctx.createLinearGradient(p.x, p.y, p.x - p.length, p.y);
          grad.addColorStop(0, 'rgba(0, 240, 255, 0)');
          grad.addColorStop(0.5, p.color);
          grad.addColorStop(1, 'rgba(0, 240, 255, 0)');
          ctx.strokeStyle = grad;
          ctx.globalAlpha = p.alpha * p.life;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.length, p.y);
          ctx.stroke();
        } else if (p.type === 'vortex') {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * p.life;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const steps = 10;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const vx = p.x - t * p.length;
            const vy = p.y + Math.sin(t * Math.PI * 2.5 + p.phase + p.life * 8) * p.amp * (1 - t * 0.4);
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.stroke();
        }
      }

      // 2. เส้นกระแสลมโค้งโต้ตัวถัง (Aerodynamic Wind Ribbons)
      for (let i = this.windStreams.length - 1; i >= 0; i--) {
        const w = this.windStreams[i];
        w.x += w.vx * dt;
        w.life -= w.decay * dt;

        if (w.life <= 0) {
          this.windStreams.splice(i, 1);
          continue;
        }

        const grad = ctx.createLinearGradient(w.x, w.y, w.x - w.length, w.y);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.45, w.color);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.globalAlpha = w.alpha * w.life;
        ctx.lineWidth = w.width;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.quadraticCurveTo(
          w.x - w.length * 0.5,
          w.y + w.curve,
          w.x - w.length,
          w.y
        );
        ctx.stroke();
      }

      ctx.restore();
    }

    /**
     * ประมวลผลการวาดรถ 1 คันพร้อมเอฟเฟกต์โต้ลมอัตโนมัติ
     */
    handleCarDraw(ctx, origDrawImage, args) {
      const img = args[0];
      let dx, dy, dw, dh;
      if (args.length === 3) {
        dx = args[1];
        dy = args[2];
        dw = img.width || 120;
        dh = img.height || 48;
      } else if (args.length === 5) {
        dx = args[1];
        dy = args[2];
        dw = args[3];
        dh = args[4];
      } else if (args.length === 9) {
        dx = args[5];
        dy = args[6];
        dw = args[7];
        dh = args[8];
      } else {
        return origDrawImage.apply(ctx, args);
      }

      const now = performance.now();
      const carKey = `${img.src || 'car'}_${Math.round(dy / 12)}`;
      let state = this.carStates.get(carKey);
      if (!state) {
        state = { lastX: dx, lastTime: now, smoothSpeed: 0 };
        this.carStates.set(carKey, state);
      }

      const dt = Math.min(Math.max((now - state.lastTime) / 1000, 0.008), 0.05);
      const vx = (dx - state.lastX) / dt;
      state.lastX = dx;
      state.lastTime = now;

      // ผสานความเร็วจริงบนหน้าจอกับค่า WPM ปัจจุบัน
      const liveWpm = this.readLiveWpm(now);
      const wpmRatio = Math.min(liveWpm / 95, 1.35);
      const screenMoveRatio = Math.min(Math.abs(vx) / 280, 1.35);
      const targetRatio = Math.max(wpmRatio, screenMoveRatio);
      state.smoothSpeed += (targetRatio - state.smoothSpeed) * 0.18;

      const speedRatio = state.smoothSpeed;

      // วาดเอฟเฟกต์ใต้ท้องรถ & เปลวไฟท่อไอเสียก่อนวาดตัวรถ
      this.renderBehindCar(ctx, dx, dy, dw, dh, speedRatio, '#00F0FF');

      // เพิ่มแรงสั่นเครื่องยนต์เบาๆ + หน้าเชิดเล็กน้อยตอนเร่งความเร็ว
      ctx.save();
      if (speedRatio > 0.05) {
        const vibY = Math.sin(now * 0.05) * (0.45 + speedRatio * 0.75);
        const pitch = -0.018 * Math.min(speedRatio, 1);
        ctx.translate(dx + dw * 0.5, dy + dh * 0.5 + vibY);
        ctx.rotate(pitch);
        ctx.translate(-(dx + dw * 0.5), -(dy + dh * 0.5));
      }
      const result = origDrawImage.apply(ctx, args);
      ctx.restore();

      // สร้างและวาดเส้นลมปะทะตัวถัง + ควันยาง + สปีดไลน์
      this.emitForCar(carKey, dx, dy, dw, dh, speedRatio, '#00F0FF');
      this.renderParticles(ctx, dt);

      return result;
    }
  }

  const aeroFX = new CarAeroFX();
  window.CarAeroFX = CarAeroFX;
  window.aeroFX = aeroFX;

  // Auto-hook CanvasRenderingContext2D.prototype.drawImage
  const origDrawImage = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (...args) {
    const img = args[0];
    if (aeroFX.isCarImage(img)) {
      return aeroFX.handleCarDraw(this, origDrawImage, args);
    }
    return origDrawImage.apply(this, args);
  };
})();
