window.DragRaceEngine = (function () {
  'use strict';

  const BASE_SPEED = 8;
  const SPEED_MULTIPLIER = 1.25;
  const MAX_SPEED = 185;

  class DragRaceEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.mode = options.mode || 'solo'; // 'solo' | 'multiplayer'
      this.localGuestId = options.localGuestId || null;
      this.racers = [];
      this.particles = new window.CarAnimation.ParticleSystem();
      this.running = false;
      this.rafId = null;
      this.lastFrameTime = 0;
      this.bgScroll = 0;
      this.raceState = 'WAITING'; // WAITING | COUNTDOWN | RACING | FINISHED
      this.countdownValue = null;

      this.handleResize = this.resize.bind(this);
      window.addEventListener('resize', this.handleResize);
    }

    /**
     * Configure racers (1 racer in Solo Mode, 2-8 racers in Multiplayer Mode)
     */
    setRacers(racerList) {
      const list = this.mode === 'solo' ? racerList.slice(0, 1) : racerList.slice(0, 8);
      this.racers = list.map((r, idx) => ({
        guestId: r.guestId,
        nickname: r.nickname || `Lane ${idx + 1}`,
        laneNumber: r.laneNumber || idx + 1,
        carSlug: r.carSlug || 'apex-gt',
        carColor: r.carColor || '#5B8CFF',
        isLocal: r.guestId === this.localGuestId || (this.mode === 'solo' && idx === 0),
        targetProgress: Number(r.progress || 0),
        visualProgress: Number(r.progress || 0),
        wpm: Number(r.wpm || 0),
        cpm: Number(r.cpm || 0),
        accuracy: Number(r.accuracy ?? 100),
        speed: Number(r.speed || 0),
        wheelAngle: 0,
        pitchAngle: 0,
        finished: Boolean(r.finished),
        finishPosition: r.finishPosition || null,
        celebrated: false,
        lastInputTs: 0
      }));
      this.resize();
    }

    setRaceState(state, countdownVal = null) {
      this.raceState = state;
      this.countdownValue = countdownVal;
      if (state === 'RACING') {
        // Launch boost burst!
        this.racers.forEach((r) => {
          r.pitchAngle = -0.055;
        });
      }
    }

    /**
     * Update local player's typing speed & progress smoothly
     */
    updateLocalTelemetry({ progress, instantWpm, averageWpm, cpm, accuracy, didTypeCorrect }) {
      const me = this.racers.find((r) => r.isLocal);
      if (!me) return;

      me.targetProgress = Math.min(1, Math.max(me.targetProgress, progress));
      me.wpm = averageWpm;
      me.cpm = cpm;
      me.accuracy = accuracy;

      const effectiveWpm = Math.max(instantWpm || 0, averageWpm || 0);
      if (didTypeCorrect) {
        me.lastInputTs = performance.now();
        me.speed = Math.min(MAX_SPEED, BASE_SPEED + effectiveWpm * SPEED_MULTIPLIER);
        me.pitchAngle = -0.045;
      }

      if (me.targetProgress >= 1 && !me.finished) {
        me.finished = true;
      }
    }

    /**
     * Apply authoritative server snapshot for all cars (with smooth visual interpolation)
     */
    syncRemoteRacers(serverRacers) {
      for (const sr of serverRacers) {
        const local = this.racers.find((r) => r.guestId === sr.guestId);
        if (!local) continue;

        local.targetProgress = Math.min(1, Number(sr.progress || 0));
        local.wpm = Number(sr.wpm || 0);
        local.cpm = Number(sr.cpm || 0);
        local.accuracy = Number(sr.accuracy ?? 100);
        local.finished = Boolean(sr.finished);
        local.finishPosition = sr.finishPosition || local.finishPosition;

        if (!local.isLocal) {
          local.speed = Number(sr.speed || 0);
        }
      }
    }

    resize() {
      if (!this.canvas) return;
      const parent = this.canvas.parentElement;
      const cssWidth = parent ? parent.clientWidth : 960;
      const laneCount = Math.max(1, this.racers.length);
      const laneHeight = laneCount === 1 ? 150 : laneCount <= 4 ? 92 : 74;
      const headerStrip = 44;
      const cssHeight = headerStrip + laneCount * laneHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(cssWidth * dpr);
      this.canvas.height = Math.floor(cssHeight * dpr);
      this.canvas.style.height = `${cssHeight}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.viewWidth = cssWidth;
      this.viewHeight = cssHeight;
      this.headerStrip = headerStrip;
      this.laneHeight = laneHeight;
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastFrameTime = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
        this.lastFrameTime = now;
        this.update(dt, now);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener('resize', this.handleResize);
    }

    update(dt, now) {
      const startX = 68;
      const carW = Math.min(132, Math.max(88, this.laneHeight * 1.48));
      const finishX = Math.max(startX + 120, this.viewWidth - carW - 56);
      const trackLen = finishX - startX;

      let maxActiveSpeed = 0;

      this.racers.forEach((r, idx) => {
        // Gradual speed decay when typing pauses
        if (r.isLocal && this.raceState === 'RACING' && !r.finished) {
          if (now - r.lastInputTs > 650) {
            r.speed = Math.max(0, r.speed * Math.pow(0.25, dt));
          }
        }

        // Smooth visual interpolation toward targetProgress
        const diff = r.targetProgress - r.visualProgress;
        r.visualProgress += diff * Math.min(1, dt * 11);
        if (Math.abs(diff) < 0.0005) {
          r.visualProgress = r.targetProgress;
        }

        // Relax chassis launch pitch back to level
        r.pitchAngle += (0 - r.pitchAngle) * Math.min(1, dt * 8);

        // Rotate wheels proportionally to speed & progress delta
        const effectiveSpeed = this.raceState === 'RACING' ? Math.max(r.speed, Math.abs(diff) * 900) : 0;
        r.wheelAngle += (effectiveSpeed * 0.14) * dt;
        if (effectiveSpeed > maxActiveSpeed) maxActiveSpeed = effectiveSpeed;

        const carX = startX + r.visualProgress * trackLen;
        const laneTop = this.headerStrip + idx * this.laneHeight;
        const carH = Math.min(48, this.laneHeight * 0.56);
        const carY = laneTop + (this.laneHeight - carH) * 0.62;

        // Emit tire smoke & nitro exhaust flames when accelerating
        if (this.raceState === 'RACING' && effectiveSpeed > 25 && !r.finished) {
          if (Math.random() < 0.45) {
            this.particles.emitSmoke(carX + carW * 0.22, carY + carH * 0.86, effectiveSpeed / 120);
          }
          if (effectiveSpeed > 55 && Math.random() < 0.75) {
            this.particles.emitFlame(
              carX + carW * 0.05,
              carY + carH * 0.66,
              effectiveSpeed > 115 ? '#69F0AE' : '#FF9F43'
            );
          }
        }

        // Winner confetti burst upon crossing finish line
        if (r.finished && !r.celebrated && r.visualProgress >= 0.98) {
          r.celebrated = true;
          this.particles.emitConfetti(carX + carW * 0.6, carY + carH * 0.3, 40);
        }
      });

      // Parallax background scroll
      if (this.raceState === 'RACING') {
        this.bgScroll = (this.bgScroll + (30 + maxActiveSpeed * 1.4) * dt) % 1000;
      }

      this.particles.update(dt);
    }

    render() {
      const ctx = this.ctx;
      const w = this.viewWidth;
      const h = this.viewHeight;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);

      // 1. Night Arcade Stadium Sky & Parallax Skyline
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.headerStrip);
      skyGrad.addColorStop(0, '#0B0D13');
      skyGrad.addColorStop(1, '#161B28');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, this.headerStrip);

      // Parallax stadium light poles & skyline blocks
      ctx.fillStyle = '#1E2536';
      for (let i = 0; i < 16; i++) {
        const bx = ((i * 110 - this.bgScroll * 0.35) % (w + 120));
        const drawX = bx < -60 ? bx + w + 120 : bx;
        const bh = 14 + (i % 4) * 5;
        ctx.fillRect(drawX, this.headerStrip - bh, 48, bh);
      }

      // Distance milestone markers along top barrier (START, 25%, 50%, 75%, FINISH)
      const startX = 68;
      const carW = Math.min(132, Math.max(88, this.laneHeight * 1.48));
      const finishX = Math.max(startX + 120, w - carW - 56);
      const trackLen = finishX - startX;

      ctx.font = '700 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      [0, 0.25, 0.5, 0.75, 1].forEach((pct) => {
        const mx = startX + pct * trackLen + carW * 0.5;
        ctx.fillStyle = pct === 1 ? '#69F0AE' : '#A0A7B4';
        const label = pct === 0 ? 'START' : pct === 1 ? 'FINISH' : `${pct * 100}%`;
        ctx.fillText(label, mx, 26);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(mx - 1, 32, 2, 12);
      });

      // Compute live rankings for lane badges
      const ranked = [...this.racers].sort((a, b) => {
        if (a.finished && b.finished) return (a.finishPosition || 99) - (b.finishPosition || 99);
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.targetProgress - a.targetProgress;
      });
      const rankMap = new Map();
      ranked.forEach((r, idx) => rankMap.set(r.guestId, r.finishPosition || idx + 1));

      // 2. Render Horizontal Drag Strip Lanes
      this.racers.forEach((r, idx) => {
        const laneTop = this.headerStrip + idx * this.laneHeight;
        const lh = this.laneHeight;

        // Alternating dark asphalt lane surface
        ctx.fillStyle = idx % 2 === 0 ? '#151923' : '#191E2A';
        ctx.fillRect(0, laneTop, w, lh);

        // Highlight local player's lane subtly
        if (r.isLocal) {
          ctx.fillStyle = 'rgba(91, 140, 255, 0.07)';
          ctx.fillRect(0, laneTop, w, lh);
        }

        // Dashed asphalt center road markings (parallax scrolled)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 2;
        ctx.setLineDash([22, 18]);
        ctx.lineDashOffset = this.bgScroll;
        ctx.beginPath();
        ctx.moveTo(0, laneTop + lh * 0.52);
        ctx.lineTo(w, laneTop + lh * 0.52);
        ctx.stroke();
        ctx.setLineDash([]);

        // Lane divider line
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, laneTop + lh);
        ctx.lineTo(w, laneTop + lh);
        ctx.stroke();

        // Left Start Line
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(startX + carW * 0.85, laneTop + 4, 3, lh - 8);

        // Right Checkered Finish Line
        const finLineX = finishX + carW * 0.85;
        const sq = 7;
        for (let row = 0; row < Math.floor(lh / sq); row++) {
          for (let col = 0; col < 2; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? '#FFFFFF' : '#101218';
            ctx.fillRect(finLineX + col * sq, laneTop + row * sq, sq, sq);
          }
        }

        // Left Lane Badge (Rank + Player Nickname)
        const rank = rankMap.get(r.guestId) || idx + 1;
        ctx.fillStyle = rank === 1 ? '#69F0AE' : '#232938';
        ctx.beginPath();
        ctx.roundRect(10, laneTop + 10, 28, 22, 6);
        ctx.fill();

        ctx.fillStyle = rank === 1 ? '#0E131B' : '#FFFFFF';
        ctx.font = '800 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`#${rank}`, 24, laneTop + 25);

        ctx.textAlign = 'left';
        ctx.fillStyle = r.isLocal ? '#69F0AE' : '#FFFFFF';
        ctx.font = '700 13px Inter, Kanit, sans-serif';
        ctx.fillText(r.nickname, 46, laneTop + 25);

        // Right Live Telemetry Pill in Lane
        ctx.textAlign = 'right';
        ctx.fillStyle = '#A0A7B4';
        ctx.font = '700 12px Inter, sans-serif';
        const pctText = `${Math.round(r.targetProgress * 100)}%`;
        ctx.fillText(`${Math.round(r.wpm)} WPM · ${pctText}`, w - 14, laneTop + 25);

        // Speed lines behind fast-moving cars
        if (this.raceState === 'RACING' && r.speed > 65 && !r.finished) {
          const carX = startX + r.visualProgress * trackLen;
          const carH = Math.min(48, lh * 0.56);
          const carY = laneTop + (lh - carH) * 0.62;
          ctx.strokeStyle = 'rgba(105, 240, 174, 0.28)';
          ctx.lineWidth = 1.5;
          for (let s = 0; s < 3; s++) {
            const ly = carY + 10 + s * 12;
            const len = 24 + (r.speed * 0.35);
            ctx.beginPath();
            ctx.moveTo(carX - 8 - s * 10, ly);
            ctx.lineTo(carX - 8 - s * 10 - len, ly);
            ctx.stroke();
          }
        }
      });

      // 3. Render Particles (Smoke & Flames behind cars)
      this.particles.render(ctx);

      // 4. Render Side-View Cars Facing Right
      this.racers.forEach((r, idx) => {
        const laneTop = this.headerStrip + idx * this.laneHeight;
        const lh = this.laneHeight;
        const carH = Math.min(48, lh * 0.56);
        const carX = startX + r.visualProgress * trackLen;
        const carY = laneTop + (lh - carH) * 0.62;

        window.CarSprites.drawCar(ctx, {
          slug: r.carSlug,
          color: r.carColor,
          x: carX,
          y: carY,
          width: carW,
          height: carH,
          wheelAngle: r.wheelAngle,
          pitchAngle: r.pitchAngle,
          headlightOn: true
        });
      });
    }
  }

  return DragRaceEngine;
})();
