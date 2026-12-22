import { GAME_CONFIG } from './config.js';
import { storage } from './storage.js';

function pseudoHash(seed) {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export class Background {
  constructor() {
    this.width = GAME_CONFIG.CANVAS_WIDTH;
    this.height = GAME_CONFIG.CANVAS_HEIGHT;
    this.groundHeight = GAME_CONFIG.GROUND_HEIGHT;

    // Continuous world-space scroll distances (fixes skyline & forest parallax bugs)
    this.skyScroll = 0;
    this.farScroll = 0;
    this.midScroll = 0;
    this.nearScroll = 0;
    this.groundScroll = 0;
    this.timeSec = 0;

    this.stars = [];
    this.clouds = [];
    this.asteroids = [];
    this.leaves = [];
    this.windStreaks = [];
    this.moonCanvas = null;

    this.initProceduralElements();
    this.initMoonCanvas();
  }

  initMoonCanvas() {
    if (typeof document === 'undefined') return;
    const size = 120;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const mctx = c.getContext('2d');
    if (!mctx) return;

    const cx = size / 2;
    const cy = size / 2;
    const moonGrad = mctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 38);
    moonGrad.addColorStop(0, '#fffef2');
    moonGrad.addColorStop(0.65, '#f8f0c6');
    moonGrad.addColorStop(1, '#d9d3ad');
    mctx.fillStyle = moonGrad;
    mctx.beginPath();
    mctx.arc(cx, cy, 35, 0, Math.PI * 2);
    mctx.fill();

    // Subtle lunar craters
    mctx.fillStyle = 'rgba(148, 138, 108, 0.24)';
    mctx.beginPath();
    mctx.arc(cx + 12, cy + 8, 7, 0, Math.PI * 2);
    mctx.arc(cx + 18, cy - 8, 4.5, 0, Math.PI * 2);
    mctx.arc(cx + 2, cy + 16, 5.5, 0, Math.PI * 2);
    mctx.fill();

    // True transparent crescent cutout using destination-out
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(cx - 14, cy - 9, 32, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'source-over';

    this.moonCanvas = c;
  }

  initProceduralElements() {
    this.stars = [];
    for (let i = 0; i < 64; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.height - this.groundHeight - 90),
        size: 0.7 + Math.random() * 2.1,
        twinkleSpeed: 1.4 + Math.random() * 3.0,
        phase: Math.random() * Math.PI * 2,
        flare: i % 9 === 0,
      });
    }

    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({
        x: (i / 7) * (this.width + 240) - 80,
        y: 36 + Math.random() * 145,
        speed: 6 + Math.random() * 12,
        scale: 0.55 + Math.random() * 0.72,
        layer: i % 2, // 0 = far wispy, 1 = mid volumetric
      });
    }

    this.asteroids = [];
    for (let i = 0; i < 7; i++) {
      const vertices = [];
      for (let v = 0; v < 9; v++) {
        vertices.push(0.76 + Math.sin(v * 2.1 + i * 1.4) * 0.16 + pseudoHash(i * 19 + v) * 0.14);
      }
      this.asteroids.push({
        x: Math.random() * this.width * 1.4,
        y: 44 + Math.random() * 250,
        speed: 7 + Math.random() * 14,
        size: 9 + Math.random() * 16,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.55),
        vertices,
      });
    }

    this.leaves = [];
    const leafColors = ['#c2410c', '#ea580c', '#f59e0b', '#991b1b', '#d97706'];
    for (let i = 0; i < 36; i++) {
      this.leaves.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.height - this.groundHeight),
        vx: -26 - Math.random() * 72,
        vy: 26 + Math.random() * 68,
        size: 3.5 + Math.random() * 5.2,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 2.6),
        swayPhase: Math.random() * Math.PI * 2,
        color: leafColors[i % leafColors.length],
      });
    }

    this.windStreaks = [];
    for (let i = 0; i < 12; i++) {
      this.windStreaks.push({
        x: Math.random() * this.width,
        y: 35 + Math.random() * (this.height - this.groundHeight - 70),
        len: 28 + Math.random() * 52,
        speedMul: 0.9 + Math.random() * 0.9,
        alpha: 0.08 + Math.random() * 0.14,
      });
    }
  }

  update(pipeSpeedPxPerSec, dt, isScrolling) {
    this.timeSec += dt;
    if (!isScrolling) return;

    this.skyScroll += pipeSpeedPxPerSec * 0.03 * dt;
    this.farScroll += pipeSpeedPxPerSec * 0.12 * dt;
    this.midScroll += pipeSpeedPxPerSec * 0.28 * dt;
    this.nearScroll += pipeSpeedPxPerSec * 0.48 * dt;
    this.groundScroll = (this.groundScroll + pipeSpeedPxPerSec * dt) % 32;

    this.windStreaks.forEach((ws) => {
      ws.x -= pipeSpeedPxPerSec * ws.speedMul * dt;
      if (ws.x + ws.len < 0) {
        ws.x = this.width + 20 + Math.random() * 60;
        ws.y = 35 + Math.random() * (this.height - this.groundHeight - 70);
      }
    });

    const theme = storage.data.selectedTheme;
    if (theme === 'day') {
      this.clouds.forEach((c) => {
        const factor = c.layer === 0 ? 0.04 : 0.09;
        c.x -= (c.speed + pipeSpeedPxPerSec * factor) * dt;
        if (c.x < -160) {
          c.x = this.width + 130;
          c.y = 36 + Math.random() * 145;
        }
      });
    } else if (theme === 'night') {
      this.stars.forEach((s) => {
        s.phase += s.twinkleSpeed * dt;
      });
    } else if (theme === 'space') {
      this.stars.forEach((s) => {
        s.phase += s.twinkleSpeed * dt;
      });
      this.asteroids.forEach((a) => {
        a.x -= (a.speed + pipeSpeedPxPerSec * 0.06) * dt;
        a.angle += a.rotSpeed * dt;
        if (a.x < -60) {
          a.x = this.width + 65;
          a.y = 44 + Math.random() * 250;
        }
      });
    } else if (theme === 'forest') {
      this.leaves.forEach((l) => {
        l.swayPhase += dt * 3.2;
        l.x += (l.vx - pipeSpeedPxPerSec * 0.14 + Math.sin(l.swayPhase) * 16) * dt;
        l.y += l.vy * dt;
        l.angle += l.rotSpeed * dt;
        if (l.x < -20 || l.y > this.height - this.groundHeight) {
          l.x = this.width + 20 + Math.random() * 40;
          l.y = Math.random() * (this.height - this.groundHeight - 100);
        }
      });
    }
  }

  drawSky(ctx, themeObj, themeKey) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (themeKey === 'day') {
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.45, '#38bdf8');
      grad.addColorStop(0.78, '#bae6fd');
      grad.addColorStop(1, '#fef3c7');
    } else if (themeKey === 'night') {
      grad.addColorStop(0, '#030712');
      grad.addColorStop(0.48, '#0f172a');
      grad.addColorStop(0.84, '#1e3a5f');
      grad.addColorStop(1, '#1e293b');
    } else if (themeKey === 'space') {
      grad.addColorStop(0, '#030014');
      grad.addColorStop(0.42, '#1e1b4b');
      grad.addColorStop(0.76, '#4a044e');
      grad.addColorStop(1, '#0f172a');
    } else if (themeKey === 'forest') {
      grad.addColorStop(0, '#451a03');
      grad.addColorStop(0.32, '#9a3412');
      grad.addColorStop(0.68, '#ea580c');
      grad.addColorStop(1, '#fde68a');
    } else if (themeObj.sky.length === 3) {
      grad.addColorStop(0, themeObj.sky[0]);
      grad.addColorStop(0.55, themeObj.sky[1]);
      grad.addColorStop(1, themeObj.sky[2]);
    } else {
      grad.addColorStop(0, themeObj.sky[0]);
      grad.addColorStop(1, themeObj.sky[1]);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  _drawVolumetricCloud(ctx, x, y, scale, isFar) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Cool atmospheric underside shadow
    ctx.fillStyle = isFar ? 'rgba(186, 230, 253, 0.55)' : 'rgba(148, 163, 184, 0.42)';
    ctx.beginPath();
    ctx.ellipse(24, 10, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main sunlit volumetric cloud body
    const cloudGrad = ctx.createLinearGradient(0, -32, 0, 14);
    cloudGrad.addColorStop(0, isFar ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 253, 245, 0.96)');
    cloudGrad.addColorStop(0.68, isFar ? 'rgba(224, 242, 254, 0.72)' : 'rgba(226, 232, 240, 0.90)');
    cloudGrad.addColorStop(1, isFar ? 'rgba(186, 230, 253, 0.42)' : 'rgba(148, 163, 184, 0.72)');
    ctx.fillStyle = cloudGrad;

    ctx.beginPath();
    ctx.arc(0, 2, 18, 0, Math.PI * 2);
    ctx.arc(17, -11, 24, 0, Math.PI * 2);
    ctx.arc(38, -6, 20, 0, Math.PI * 2);
    ctx.arc(54, 4, 15, 0, Math.PI * 2);
    ctx.arc(24, 6, 19, 0, Math.PI * 2);
    ctx.fill();

    // Warm sunlit top highlight rim
    ctx.fillStyle = 'rgba(255, 251, 235, 0.55)';
    ctx.beginPath();
    ctx.arc(16, -15, 16, Math.PI * 1.05, Math.PI * 1.85);
    ctx.arc(37, -10, 13, Math.PI * 1.05, Math.PI * 1.85);
    ctx.fill();

    ctx.restore();
  }

  _drawSunbeams(ctx, originX, originY, color) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(this.timeSec * 0.28 + i * 1.3) * 18;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX - 240 + i * 75 + sway, this.height - this.groundHeight);
      ctx.lineTo(originX - 185 + i * 75 + sway, this.height - this.groundHeight);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawWindStreaks(ctx, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    this.windStreaks.forEach((ws) => {
      ctx.globalAlpha = ws.alpha;
      ctx.beginPath();
      ctx.moveTo(ws.x, ws.y);
      ctx.lineTo(ws.x + ws.len, ws.y);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawParallaxLayer(ctx, themeKey) {
    const playableBottom = this.height - this.groundHeight;

    if (themeKey === 'day') {
      // Soft glowing sun & crepuscular sunbeams
      const sunX = this.width - 96;
      const sunY = 92;
      const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
      sunHalo.addColorStop(0, 'rgba(255, 253, 235, 0.95)');
      sunHalo.addColorStop(0.22, 'rgba(254, 240, 138, 0.52)');
      sunHalo.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
      ctx.fill();
      this._drawSunbeams(ctx, sunX, sunY, 'rgba(255, 251, 235, 0.065)');

      // Far wispy clouds
      this.clouds.forEach((c) => {
        if (c.layer === 0) this._drawVolumetricCloud(ctx, c.x, c.y, c.scale * 0.85, true);
      });

      // Distant snow-capped alpine mountain range
      const farPeakGrad = ctx.createLinearGradient(0, playableBottom - 185, 0, playableBottom);
      farPeakGrad.addColorStop(0, '#f1f5f9');
      farPeakGrad.addColorStop(0.28, '#94a3b8');
      farPeakGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = farPeakGrad;
      this.drawMountainRange(ctx, this.farScroll, playableBottom - 122, 100, 56);

      // Aerial perspective haze between ranges
      const haze = ctx.createLinearGradient(0, playableBottom - 140, 0, playableBottom - 35);
      haze.addColorStop(0, 'rgba(224, 242, 254, 0)');
      haze.addColorStop(1, 'rgba(224, 242, 254, 0.52)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, playableBottom - 140, this.width, 105);

      // Sunlit emerald foothills
      const midHillGrad = ctx.createLinearGradient(0, playableBottom - 98, 0, playableBottom);
      midHillGrad.addColorStop(0, '#4ade80');
      midHillGrad.addColorStop(0.55, '#16a34a');
      midHillGrad.addColorStop(1, '#14532d');
      ctx.fillStyle = midHillGrad;
      this.drawMountainRange(ctx, this.midScroll, playableBottom - 62, 70, 28);

      // Foreground volumetric clouds
      this.clouds.forEach((c) => {
        if (c.layer === 1) this._drawVolumetricCloud(ctx, c.x, c.y, c.scale, false);
      });

      this._drawWindStreaks(ctx, '#ffffff');
    } else if (themeKey === 'night') {
      // Faint atmospheric aurora ribbon
      ctx.save();
      const auroraGrad = ctx.createLinearGradient(0, 60, this.width, 180);
      auroraGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      auroraGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.08)');
      auroraGrad.addColorStop(0.7, 'rgba(167, 139, 250, 0.07)');
      auroraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 120);
      for (let x = 0; x <= this.width; x += 24) {
        const y = 95 + Math.sin(x * 0.014 + this.timeSec * 0.45) * 24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(this.width, 195);
      ctx.lineTo(0, 195);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twinkling stars with diffraction cross-flares
      this.stars.forEach((s) => {
        const alpha = 0.25 + Math.abs(Math.sin(s.phase)) * 0.75;
        ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        if (s.flare && alpha > 0.7) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${alpha * 0.6})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(s.x - 5, s.y);
          ctx.lineTo(s.x + 5, s.y);
          ctx.moveTo(s.x, s.y - 5);
          ctx.lineTo(s.x, s.y + 5);
          ctx.stroke();
        }
      });

      // Soft glowing true crescent moon (no opaque cutout disc!)
      const moonX = this.width - 135;
      const moonY = 26;
      const moonGlow = ctx.createRadialGradient(moonX + 60, moonY + 60, 10, moonX + 60, moonY + 60, 95);
      moonGlow.addColorStop(0, 'rgba(255, 250, 210, 0.36)');
      moonGlow.addColorStop(0.5, 'rgba(186, 230, 253, 0.14)');
      moonGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX + 60, moonY + 60, 95, 0, Math.PI * 2);
      ctx.fill();
      if (this.moonCanvas) {
        ctx.drawImage(this.moonCanvas, moonX, moonY);
      }

      // Smooth scrolling far & near metropolis skylines (BUG FIXED: uses farScroll & midScroll)
      this.drawCitySkyline(ctx, this.farScroll, playableBottom - 68, 52, 46, 108, '#0f1d3a', false, 11);
      const cityMist = ctx.createLinearGradient(0, playableBottom - 140, 0, playableBottom);
      cityMist.addColorStop(0, 'rgba(56, 189, 248, 0)');
      cityMist.addColorStop(1, 'rgba(56, 189, 248, 0.18)');
      ctx.fillStyle = cityMist;
      ctx.fillRect(0, playableBottom - 140, this.width, 140);
      this.drawCitySkyline(ctx, this.midScroll, playableBottom - 16, 44, 34, 96, '#14264a', true, 37);

      this._drawWindStreaks(ctx, 'rgba(186, 230, 253, 0.7)');
    } else if (themeKey === 'space') {
      // Soft glowing volumetric nebula clouds
      const neb1 = ctx.createRadialGradient(this.width * 0.25, 160, 20, this.width * 0.25, 160, 210);
      neb1.addColorStop(0, 'rgba(217, 70, 239, 0.22)');
      neb1.addColorStop(0.55, 'rgba(109, 40, 217, 0.10)');
      neb1.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, this.width, this.height);

      const neb2 = ctx.createRadialGradient(this.width * 0.78, 280, 10, this.width * 0.78, 280, 190);
      neb2.addColorStop(0, 'rgba(34, 211, 238, 0.20)');
      neb2.addColorStop(0.55, 'rgba(59, 130, 246, 0.08)');
      neb2.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, this.width, this.height);

      const starColors = ['#ffffff', '#67e8f9', '#f472b6', '#bfdbfe'];
      this.stars.forEach((s, idx) => {
        const alpha = 0.25 + Math.abs(Math.sin(s.phase)) * 0.75;
        ctx.fillStyle = starColors[idx % starColors.length];
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        if (s.flare && alpha > 0.65) {
          ctx.strokeStyle = starColors[idx % starColors.length];
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(s.x - 6, s.y);
          ctx.lineTo(s.x + 6, s.y);
          ctx.moveTo(s.x, s.y - 6);
          ctx.lineTo(s.x, s.y + 6);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;

      // Realistic shaded rotating asteroids with rim light & craters
      this.asteroids.forEach((a) => {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.angle);

        const rockGrad = ctx.createRadialGradient(-a.size * 0.35, -a.size * 0.35, 1, 0, 0, a.size * 1.1);
        rockGrad.addColorStop(0, '#94a3b8');
        rockGrad.addColorStop(0.42, '#475569');
        rockGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = rockGrad;
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.35)';
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        for (let i = 0; i < a.vertices.length; i++) {
          const r = a.size * a.vertices[i];
          const ang = (i / a.vertices.length) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
          else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crater details
        ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
        ctx.beginPath();
        ctx.arc(a.size * 0.2, a.size * 0.12, a.size * 0.22, 0, Math.PI * 2);
        ctx.arc(-a.size * 0.24, -a.size * 0.18, a.size * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      this._drawWindStreaks(ctx, 'rgba(232, 121, 249, 0.55)');
    } else if (themeKey === 'forest') {
      // Giant golden-hour sun & atmospheric valley glow
      const sunX = this.width * 0.72;
      const sunY = playableBottom - 134;
      const sunHalo = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 165);
      sunHalo.addColorStop(0, '#fef9c3');
      sunHalo.addColorStop(0.28, 'rgba(253, 186, 116, 0.65)');
      sunHalo.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 165, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
      ctx.fill();
      this._drawSunbeams(ctx, sunX, sunY, 'rgba(254, 243, 199, 0.06)');

      // Scrolling distant misty mountain range (BUG FIXED: uses farScroll)
      const mGrad = ctx.createLinearGradient(0, playableBottom - 175, 0, playableBottom);
      mGrad.addColorStop(0, '#9a3412');
      mGrad.addColorStop(1, '#431407');
      ctx.fillStyle = mGrad;
      this.drawMountainRange(ctx, this.farScroll, playableBottom - 122, 110, 44);

      // Scrolling far & near pine ridges (BUG FIXED: uses midScroll & nearScroll)
      ctx.fillStyle = '#6c2b12';
      this.drawPineForest(ctx, this.midScroll, playableBottom - 44, 42, 0.82, 13);

      const mist = ctx.createLinearGradient(0, playableBottom - 112, 0, playableBottom);
      mist.addColorStop(0, 'rgba(251, 146, 60, 0)');
      mist.addColorStop(1, 'rgba(253, 186, 116, 0.34)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, playableBottom - 112, this.width, 112);

      ctx.fillStyle = '#3b1608';
      this.drawPineForest(ctx, this.nearScroll, playableBottom - 6, 56, 1.18, 29);

      // Realistic veined autumn leaves fluttering on the breeze
      this.leaves.forEach((l) => {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.angle);
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.moveTo(-l.size * 1.15, 0);
        ctx.quadraticCurveTo(0, -l.size * 0.72, l.size * 1.15, 0);
        ctx.quadraticCurveTo(0, l.size * 0.72, -l.size * 1.15, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-l.size * 0.85, 0);
        ctx.lineTo(l.size * 0.9, 0);
        ctx.stroke();
        ctx.restore();
      });

      this._drawWindStreaks(ctx, 'rgba(254, 243, 199, 0.45)');
    }
  }

  draw(ctx, themeObj) {
    const themeKey = storage.data.selectedTheme;
    this.drawSky(ctx, themeObj, themeKey);
    this.drawParallaxLayer(ctx, themeKey);
  }

  drawGround(ctx, themeObj) {
    const y = this.height - this.groundHeight;
    const w = this.width;

    // Beveled architectural sky-deck terrace
    const baseGrad = ctx.createLinearGradient(0, y, 0, this.height);
    baseGrad.addColorStop(0, themeObj.ground);
    baseGrad.addColorStop(0.28, themeObj.ground);
    baseGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, y, w, this.groundHeight);

    // Top turf / alloy cap strip with highlight bevel
    const stripGrad = ctx.createLinearGradient(0, y, 0, y + 16);
    stripGrad.addColorStop(0, themeObj.groundAccent);
    stripGrad.addColorStop(1, 'rgba(15, 23, 42, 0.75)');
    ctx.fillStyle = stripGrad;
    ctx.fillRect(0, y, w, 16);

    // Specular sunlit lip along top edge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(0, y, w, 2);

    // Scrolling diagonal stone/alloy tread seams
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const offset = this.groundScroll % 32;
    for (let x = -32; x < w + 32; x += 32) {
      ctx.moveTo(x - offset, y + 16);
      ctx.lineTo(x - offset + 14, y + this.groundHeight);
    }
    ctx.stroke();

    // Subtle vertical panel rivets
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    for (let x = -32; x < w + 32; x += 32) {
      ctx.beginPath();
      ctx.arc(x - offset + 8, y + 8, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp drop seam shadows
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.moveTo(0, y + 16);
    ctx.lineTo(w, y + 16);
    ctx.stroke();
  }

  drawMountainRange(ctx, scroll, baseY, pad, amp) {
    ctx.beginPath();
    ctx.moveTo(-pad, this.height);
    for (let x = -pad; x < this.width + pad; x += 10) {
      const sample = x + scroll;
      const y =
        baseY +
        Math.sin(sample * 0.008) * amp +
        Math.cos(sample * 0.021) * (amp * 0.32) +
        Math.sin(sample * 0.047) * (amp * 0.1);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(this.width + pad, this.height);
    ctx.closePath();
    ctx.fill();
  }

  drawCitySkyline(ctx, scroll, baseY, slotWidth, minH, maxH, color, withWindows, seedOffset) {
    const startIdx = Math.floor(scroll / slotWidth) - 1;
    const count = Math.ceil(this.width / slotWidth) + 3;
    const buildings = [];

    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const idx = startIdx + i;
      const x = idx * slotWidth - scroll;
      const hRand = pseudoHash(idx + seedOffset);
      const wRand = pseudoHash(idx * 3.1 + seedOffset + 7);
      const w = slotWidth * (0.76 + wRand * 0.28);
      const h = minH + hRand * (maxH - minH);
      buildings.push({ x, w, h, idx });

      ctx.fillRect(x, baseY - h, w + 1, this.height - (baseY - h));

      // Subtle rooftop parapet & antenna spire with blinking aviation light
      if (hRand > 0.62) {
        const ax = x + w * 0.5;
        ctx.fillRect(ax - 1, baseY - h - 14, 2, 14);
        if (Math.sin(this.timeSec * 3.5 + idx) > 0.25) {
          ctx.fillStyle = 'rgba(248, 113, 113, 0.85)';
          ctx.beginPath();
          ctx.arc(ax, baseY - h - 15, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = color;
        }
      }
    }

    if (withWindows) {
      buildings.forEach((b) => {
        if (b.h > 42 && b.w > 24) {
          const rows = Math.floor((b.h - 14) / 14);
          const cols = Math.floor((b.w - 10) / 11);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const lit = pseudoHash(b.idx * 53 + r * 17 + c * 7);
              if (lit > 0.42) {
                ctx.fillStyle = lit > 0.82 ? 'rgba(186, 230, 253, 0.72)' : 'rgba(254, 224, 130, 0.72)';
                ctx.fillRect(b.x + 7 + c * 11, baseY - b.h + 10 + r * 14, 4, 6);
              }
            }
          }
        }
      });
    }
  }

  drawPineForest(ctx, scroll, baseY, slotWidth, scale, seedOffset) {
    const startIdx = Math.floor(scroll / slotWidth) - 1;
    const count = Math.ceil(this.width / slotWidth) + 3;

    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const idx = startIdx + i;
      const r1 = pseudoHash(idx + seedOffset);
      const r2 = pseudoHash(idx * 2.3 + seedOffset + 19);
      const x = idx * slotWidth - scroll + (r2 - 0.5) * 14;
      const h = (52 + r1 * 56) * scale;
      const w = (24 + h * 0.28) * scale;

      ctx.moveTo(x, baseY + 12);
      ctx.lineTo(x - w * 0.58, baseY - h * 0.26);
      ctx.lineTo(x - w * 0.26, baseY - h * 0.26);
      ctx.lineTo(x - w * 0.72, baseY - h * 0.58);
      ctx.lineTo(x - w * 0.34, baseY - h * 0.58);
      ctx.lineTo(x, baseY - h);
      ctx.lineTo(x + w * 0.34, baseY - h * 0.58);
      ctx.lineTo(x + w * 0.72, baseY - h * 0.58);
      ctx.lineTo(x + w * 0.26, baseY - h * 0.26);
      ctx.lineTo(x + w * 0.58, baseY - h * 0.26);
      ctx.closePath();
    }
    ctx.fill();
  }
}
