window.CarSprites = (function () {
  'use strict';

  function adjustBrightness(hex, factor) {
    const clean = (hex || '#5B8CFF').replace('#', '');
    if (clean.length !== 6) return hex;
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function drawWheel(ctx, x, y, radius, angle, accentColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Tire rubber
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0D1017';
    ctx.fill();
    ctx.lineWidth = Math.max(2, radius * 0.16);
    ctx.strokeStyle = '#1E2430';
    ctx.stroke();

    // Rim ring
    const rimR = radius * 0.58;
    ctx.beginPath();
    ctx.arc(0, 0, rimR, 0, Math.PI * 2);
    ctx.fillStyle = '#232A38';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = accentColor || '#A0A7B4';
    ctx.stroke();

    // 5 Spokes
    ctx.strokeStyle = '#CFD8DC';
    ctx.lineWidth = Math.max(1.3, radius * 0.1);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * rimR * 0.9, Math.sin(a) * rimR * 0.9);
      ctx.stroke();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = accentColor || '#FFFFFF';
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draw any of the 8 arcade drag racing cars facing RIGHT at (x, y) with given width & height.
   */
  function drawCar(ctx, {
    slug = 'apex-gt',
    color = '#5B8CFF',
    x = 0,
    y = 0,
    width = 148,
    height = 54,
    wheelAngle = 0,
    pitchAngle = 0,
    headlightOn = true
  }) {
    ctx.save();
    ctx.translate(x + width * 0.5, y + height * 0.5);
    ctx.rotate(pitchAngle);
    ctx.translate(-width * 0.5, -height * 0.5);

    const w = width;
    const h = height;
    const darkShade = adjustBrightness(color, 0.65);
    const lightShade = adjustBrightness(color, 1.25);

    // Ground underglow shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.92, w * 0.46, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Headlight beam cone
    if (headlightOn) {
      const grad = ctx.createLinearGradient(w * 0.92, h * 0.58, w * 1.45, h * 0.62);
      grad.addColorStop(0, 'rgba(255, 250, 210, 0.42)');
      grad.addColorStop(1, 'rgba(255, 250, 210, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.93, h * 0.52);
      ctx.lineTo(w * 1.45, h * 0.42);
      ctx.lineTo(w * 1.45, h * 0.84);
      ctx.lineTo(w * 0.93, h * 0.68);
      ctx.closePath();
      ctx.fill();
    }

    // Body silhouette by car model
    const bodyGrad = ctx.createLinearGradient(0, h * 0.15, 0, h * 0.82);
    bodyGrad.addColorStop(0, lightShade);
    bodyGrad.addColorStop(0.45, color);
    bodyGrad.addColorStop(1, darkShade);

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.2;

    if (slug === 'nitro-muscle') {
      // Classic V8 Muscle Dragster with supercharger blower
      ctx.beginPath();
      ctx.moveTo(w * 0.06, h * 0.76);
      ctx.lineTo(w * 0.08, h * 0.42);
      ctx.lineTo(w * 0.32, h * 0.40);
      ctx.lineTo(w * 0.44, h * 0.20);
      ctx.lineTo(w * 0.64, h * 0.20);
      ctx.lineTo(w * 0.74, h * 0.39);
      ctx.lineTo(w * 0.95, h * 0.43);
      ctx.lineTo(w * 0.96, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Chrome V8 Blower Scoop on hood
      ctx.fillStyle = '#CFD8DC';
      ctx.fillRect(w * 0.75, h * 0.27, w * 0.11, h * 0.13);
      ctx.fillStyle = '#FF5252';
      ctx.fillRect(w * 0.84, h * 0.29, w * 0.03, h * 0.09);

      // Cabin window
      ctx.fillStyle = '#111622';
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h * 0.24);
      ctx.lineTo(w * 0.62, h * 0.24);
      ctx.lineTo(w * 0.70, h * 0.39);
      ctx.lineTo(w * 0.40, h * 0.39);
      ctx.closePath();
      ctx.fill();
    } else if (slug === 'phantom-f1') {
      // Open-Wheel Formula Drag Racer
      // Rear & front carbon wings
      ctx.fillStyle = '#1E2433';
      ctx.fillRect(w * 0.05, h * 0.24, w * 0.10, h * 0.24);
      ctx.fillRect(w * 0.87, h * 0.58, w * 0.12, h * 0.14);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.10, h * 0.70);
      ctx.lineTo(w * 0.16, h * 0.45);
      ctx.lineTo(w * 0.42, h * 0.40);
      ctx.lineTo(w * 0.52, h * 0.26);
      ctx.lineTo(w * 0.65, h * 0.42);
      ctx.lineTo(w * 0.94, h * 0.58);
      ctx.lineTo(w * 0.94, h * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Driver helmet
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(w * 0.56, h * 0.36, h * 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else if (slug === 'vortex-pro') {
      // Long-wheelbase Pro Stock Dragster with Wheelie Bar & Parachute
      ctx.strokeStyle = '#A0A7B4';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(w * 0.02, h * 0.80);
      ctx.lineTo(w * 0.14, h * 0.68);
      ctx.stroke();

      // Tall drag wing
      ctx.fillStyle = '#1E2433';
      ctx.fillRect(w * 0.07, h * 0.20, w * 0.11, h * 0.24);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.76);
      ctx.lineTo(w * 0.16, h * 0.44);
      ctx.lineTo(w * 0.40, h * 0.40);
      ctx.lineTo(w * 0.52, h * 0.22);
      ctx.lineTo(w * 0.68, h * 0.25);
      ctx.lineTo(w * 0.97, h * 0.58);
      ctx.lineTo(w * 0.97, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Canopy
      ctx.fillStyle = '#111622';
      ctx.beginPath();
      ctx.moveTo(w * 0.52, h * 0.26);
      ctx.lineTo(w * 0.66, h * 0.28);
      ctx.lineTo(w * 0.76, h * 0.45);
      ctx.lineTo(w * 0.48, h * 0.45);
      ctx.closePath();
      ctx.fill();
    } else if (slug === 'thunder-bolt') {
      // Futuristic Cyberpunk Electric Wedge
      ctx.beginPath();
      ctx.moveTo(w * 0.07, h * 0.76);
      ctx.lineTo(w * 0.13, h * 0.34);
      ctx.lineTo(w * 0.42, h * 0.20);
      ctx.lineTo(w * 0.68, h * 0.25);
      ctx.lineTo(w * 0.96, h * 0.56);
      ctx.lineTo(w * 0.95, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Neon LED light strip
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.38);
      ctx.lineTo(w * 0.92, h * 0.58);
      ctx.stroke();

      // Tinted glass
      ctx.fillStyle = '#0E131D';
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h * 0.24);
      ctx.lineTo(w * 0.65, h * 0.28);
      ctx.lineTo(w * 0.82, h * 0.47);
      ctx.lineTo(w * 0.36, h * 0.43);
      ctx.closePath();
      ctx.fill();
    } else if (slug === 'blaze-rally') {
      // Widebody Turbo Rally Hot-Hatch
      ctx.fillStyle = '#1E2433';
      ctx.fillRect(w * 0.08, h * 0.22, w * 0.09, h * 0.08);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.10, h * 0.76);
      ctx.lineTo(w * 0.13, h * 0.27);
      ctx.lineTo(w * 0.54, h * 0.24);
      ctx.lineTo(w * 0.72, h * 0.41);
      ctx.lineTo(w * 0.94, h * 0.48);
      ctx.lineTo(w * 0.95, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111622';
      ctx.beginPath();
      ctx.moveTo(w * 0.38, h * 0.28);
      ctx.lineTo(w * 0.53, h * 0.28);
      ctx.lineTo(w * 0.68, h * 0.42);
      ctx.lineTo(w * 0.38, h * 0.42);
      ctx.closePath();
      ctx.fill();
    } else if (slug === 'eclipse-proto') {
      // Le Mans Endurance Hypercar with Shark Fin
      ctx.fillStyle = '#1E2433';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.42);
      ctx.lineTo(w * 0.40, h * 0.22);
      ctx.lineTo(w * 0.40, h * 0.42);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.07, h * 0.76);
      ctx.lineTo(w * 0.11, h * 0.44);
      ctx.lineTo(w * 0.30, h * 0.41);
      ctx.lineTo(w * 0.42, h * 0.21);
      ctx.lineTo(w * 0.63, h * 0.22);
      ctx.lineTo(w * 0.78, h * 0.42);
      ctx.lineTo(w * 0.96, h * 0.52);
      ctx.lineTo(w * 0.96, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111622';
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h * 0.25);
      ctx.lineTo(w * 0.61, h * 0.26);
      ctx.lineTo(w * 0.74, h * 0.42);
      ctx.lineTo(w * 0.44, h * 0.42);
      ctx.closePath();
      ctx.fill();
    } else {
      // Default & 'apex-gt' & 'cyber-drift' Sleek Supercar / JDM Tuner
      // Rear GT wing
      ctx.fillStyle = '#1E2433';
      ctx.beginPath();
      ctx.moveTo(w * 0.06, h * 0.27);
      ctx.lineTo(w * 0.14, h * 0.27);
      ctx.lineTo(w * 0.16, h * 0.43);
      ctx.lineTo(w * 0.08, h * 0.43);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.76);
      ctx.lineTo(w * 0.11, h * 0.42);
      ctx.lineTo(w * 0.28, h * 0.39);
      ctx.lineTo(w * 0.42, h * 0.21);
      ctx.lineTo(w * 0.66, h * 0.23);
      ctx.lineTo(w * 0.83, h * 0.42);
      ctx.lineTo(w * 0.96, h * 0.52);
      ctx.lineTo(w * 0.96, h * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cabin cockpit
      ctx.fillStyle = '#111622';
      ctx.beginPath();
      ctx.moveTo(w * 0.44, h * 0.25);
      ctx.lineTo(w * 0.64, h * 0.26);
      ctx.lineTo(w * 0.78, h * 0.42);
      ctx.lineTo(w * 0.41, h * 0.42);
      ctx.closePath();
      ctx.fill();
    }

    // Racing side stripe & LED headlight accent
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(w * 0.93, h * 0.58, w * 0.025, h * 0.04, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Taillight glow
    ctx.fillStyle = '#FF5252';
    ctx.fillRect(w * 0.07, h * 0.47, w * 0.025, h * 0.09);

    // Wheels (rear larger drag slicks for muscle/dragster)
    const rearR = (slug === 'nitro-muscle' || slug === 'vortex-pro') ? h * 0.25 : h * 0.22;
    const frontR = (slug === 'nitro-muscle' || slug === 'vortex-pro') ? h * 0.19 : h * 0.22;
    drawWheel(ctx, w * 0.25, h * 0.76, rearR, wheelAngle, color);
    drawWheel(ctx, w * 0.77, h * 0.76, frontR, wheelAngle, color);

    ctx.restore();
  }

  return {
    drawCar
  };
})();
