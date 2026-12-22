import { GAME_CONFIG } from './config.js';
import { storage } from './storage.js';
import { particles } from './particles.js';
import { drawProfessionalBird, getSkinById } from './birdRenderer.js';
import {
  applyFlapImpulse,
  checkCoinPickup,
  checkPipeCollision,
  computeNextPipeTopHeight,
  stepBirdKinematics,
} from './physics.js';

export class Bird {
  constructor() {
    this.radius = GAME_CONFIG.BIRD_RADIUS;
    this.reset();
  }

  reset() {
    this.x = GAME_CONFIG.BIRD_START_X;
    this.y = GAME_CONFIG.CANVAS_HEIGHT / 2 - 30;
    this.velocity = 0;
    this.rotation = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.scaleVel = 0;
    this.wingPhase = 0;
    this.wingImpulse = 0;
    this.beakOpen = 0;
    this.idleTime = 0;
    this.timeSec = 0;
    this.trailTimer = 0;
    this.invulnTimer = 0;
    this.isDead = false;
  }

  jump() {
    if (this.isDead) return;
    const next = applyFlapImpulse(this, GAME_CONFIG);
    this.velocity = next.velocity;
    this.scaleX = next.scaleX;
    this.scaleY = next.scaleY;
    this.scaleVel = next.scaleVel;
    this.wingImpulse = next.wingImpulse;
    this.beakOpen = next.beakOpen;
    particles.spawnJumpDust(this.x - 14, this.y + 5);
  }

  update(dt, isSimulating) {
    this.timeSec += dt;
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    if (!isSimulating) {
      this.idleTime += dt;
      this.y = GAME_CONFIG.CANVAS_HEIGHT / 2 - 30 + Math.sin(this.idleTime * 4.6) * 7;
      this.rotation = Math.cos(this.idleTime * 4.6) * 0.06;
      this.wingPhase += dt * 11;
      this.scaleX = 1;
      this.scaleY = 1;
      this.scaleVel = 0;
      return;
    }

    const next = stepBirdKinematics(this, dt, GAME_CONFIG);
    this.velocity = next.velocity;
    this.y = next.y;
    this.rotation = next.rotation;
    this.scaleX = next.scaleX;
    this.scaleY = next.scaleY;
    this.scaleVel = next.scaleVel;
    this.wingPhase = next.wingPhase;
    this.wingImpulse = next.wingImpulse;
    this.beakOpen = next.beakOpen;

    if (!this.isDead) {
      const skin = getSkinById(storage.data.selectedSkin);
      this.trailTimer += dt;
      if (skin.hasTrail && this.trailTimer >= 0.025) {
        this.trailTimer = 0;
        particles.spawnRainbowTrail(this.x - 14, this.y);
      } else if (skin.hasShadowTrail && this.trailTimer >= 0.032) {
        this.trailTimer = 0;
        particles.spawnShadowTrail(this.x - 12, this.y);
      } else if (skin.hasElectric && this.trailTimer >= 0.065) {
        this.trailTimer = 0;
        particles.spawnElectricSpark(this.x - 6, this.y + (Math.random() - 0.5) * 14);
      }
    }
  }

  draw(ctx) {
    drawProfessionalBird(ctx, {
      x: this.x,
      y: this.y,
      scale: 1,
      scaleX: this.scaleX,
      scaleY: this.scaleY,
      rotation: this.rotation,
      velocity: this.velocity,
      wingPhase: this.wingPhase,
      wingImpulse: this.wingImpulse,
      beakOpen: this.beakOpen,
      isDead: this.isDead,
      skinId: storage.data.selectedSkin,
      themeId: storage.data.selectedTheme,
      timeSec: this.timeSec,
      invulnBlink: this.invulnTimer > 0,
      showShadow: true,
    });
  }
}

export class Pipe {
  constructor() {
    this.x = 0;
    this.topHeight = 0;
    this.bottomHeight = 0;
    this.width = GAME_CONFIG.PIPE_WIDTH;
    this.gap = GAME_CONFIG.DIFFICULTIES.normal.pipeGap;
    this.passed = false;
    this.active = false;
    this.coin = {
      active: false,
      y: 0,
      collected: false,
      pulse: 0,
    };
  }

  getCoinWorldY() {
    return this.coin.y + Math.sin(this.coin.pulse) * 4.5;
  }

  reset(x, topHeight, gap) {
    this.x = x;
    this.gap = gap;
    this.topHeight = topHeight;
    this.bottomHeight = Math.max(
      GAME_CONFIG.PIPE_MIN_HEIGHT,
      GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - this.topHeight - this.gap
    );
    this.passed = false;
    this.active = true;
    this.coin.collected = false;
    this.coin.pulse = Math.random() * Math.PI * 2;
    if (Math.random() < GAME_CONFIG.COIN_SPAWN_CHANCE) {
      this.coin.active = true;
      this.coin.y = this.topHeight + this.gap / 2;
    } else {
      this.coin.active = false;
    }
  }

  update(speedPxPerSec, dt) {
    this.x -= speedPxPerSec * dt;
    if (this.coin.active && !this.coin.collected) {
      this.coin.pulse += dt * 4.8;
    }
  }

  /**
   * Draws a realistic beveled architectural Sky-Pylon column with directional
   * metallic shading, recessed glowing energy channel, diagonal bracing,
   * ambient occlusion under the lip cap, and riveted beacon housing.
   */
  _drawPylonSection(ctx, x, y, w, h, isTop, themeObj) {
    if (h <= 0) return;

    const lipH = Math.min(GAME_CONFIG.PIPE_LIP_HEIGHT, h);
    const overhang = GAME_CONFIG.PIPE_LIP_OVERHANG;
    const outline = themeObj.pipeOutline || '#0f172a';
    const coreColor = themeObj.pipeCore || '#5eead4';

    const shaftY = isTop ? y : y + lipH;
    const shaftH = Math.max(0, h - lipH);
    const capY = isTop ? y + shaftH : y;

    const bodyGrad = ctx.createLinearGradient(x, 0, x + w, 0);
    bodyGrad.addColorStop(0, outline);
    bodyGrad.addColorStop(0.12, themeObj.pipeLip);
    bodyGrad.addColorStop(0.32, themeObj.pipeHighlight || themeObj.pipe);
    bodyGrad.addColorStop(0.62, themeObj.pipe);
    bodyGrad.addColorStop(0.92, themeObj.pipeLip);
    bodyGrad.addColorStop(1, outline);

    ctx.save();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;

    if (shaftH > 0) {
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(x, shaftY, w, shaftH);

      // Sunlit left bevel highlight & deep right shadow strip
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(x + 4, shaftY, 5, shaftH);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
      ctx.fillRect(x + w - 9, shaftY, 6, shaftH);

      // Subtle horizontal masonry/alloy seam bands & diagonal cross-trusses
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.3;
      for (let ry = shaftY + 28; ry < shaftY + shaftH - 12; ry += 34) {
        ctx.beginPath();
        ctx.moveTo(x + 4, ry);
        ctx.lineTo(x + w - 4, ry);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.beginPath();
        ctx.moveTo(x + 6, ry + 1.5);
        ctx.lineTo(x + w - 6, ry + 1.5);
        ctx.stroke();

        // Corner panel bolts
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(x + 9, ry - 4, 1.2, 0, Math.PI * 2);
        ctx.arc(x + w - 9, ry - 4, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      }

      // Recessed armored energy trench & luminous core
      const coreW = 9;
      const coreX = x + (w - coreW) / 2;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
      ctx.fillRect(coreX - 3, shaftY + 3, coreW + 6, Math.max(0, shaftH - 6));

      ctx.shadowColor = coreColor;
      ctx.shadowBlur = 10;
      const coreGrad = ctx.createLinearGradient(coreX, 0, coreX + coreW, 0);
      coreGrad.addColorStop(0, coreColor);
      coreGrad.addColorStop(0.5, '#ffffff');
      coreGrad.addColorStop(1, coreColor);
      ctx.fillStyle = coreGrad;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(coreX, shaftY + 5, coreW, Math.max(0, shaftH - 10));
      ctx.globalAlpha = 1;
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      // Ambient occlusion shadow cast onto the shaft directly adjacent to collar cap
      const aoY = isTop ? capY - 12 : capY + lipH;
      const aoGrad = ctx.createLinearGradient(0, aoY, 0, aoY + 12);
      if (isTop) {
        aoGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
        aoGrad.addColorStop(1, 'rgba(2, 6, 23, 0.45)');
      } else {
        aoGrad.addColorStop(0, 'rgba(2, 6, 23, 0.45)');
        aoGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      }
      ctx.fillStyle = aoGrad;
      ctx.fillRect(x, aoY, w, 12);

      // Outer structural border
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.9;
      ctx.strokeRect(x, shaftY, w, shaftH);
    }

    // Beveled armored collar cap facing the flight gap
    const capX = x - overhang;
    const capW = w + overhang * 2;
    const capGrad = ctx.createLinearGradient(capX, capY, capX + capW, capY + lipH);
    capGrad.addColorStop(0, themeObj.pipeHighlight || themeObj.pipe);
    capGrad.addColorStop(0.45, themeObj.pipeLip);
    capGrad.addColorStop(1, outline);

    ctx.fillStyle = capGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(capX, capY, capW, lipH, 5);
    ctx.fill();
    ctx.stroke();

    // Top specular rim along cap edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(capX + 5, capY + 2.2);
    ctx.lineTo(capX + capW - 5, capY + 2.2);
    ctx.stroke();

    // Glowing recessed beacon strip
    ctx.shadowColor = coreColor;
    ctx.shadowBlur = 9;
    ctx.fillStyle = coreColor;
    ctx.fillRect(capX + 13, capY + lipH / 2 - 2.6, capW - 26, 5.2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.fillRect(capX + 16, capY + lipH / 2 - 1.0, capW - 32, 2.0);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Corner machined rivets
    ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
    ctx.beginPath();
    ctx.arc(capX + 7, capY + lipH / 2, 1.9, 0, Math.PI * 2);
    ctx.arc(capX + capW - 7, capY + lipH / 2, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  draw(ctx, themeObj) {
    if (!this.active) return;

    const playableH = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT;
    const bottomY = playableH - this.bottomHeight;
    const coreColor = themeObj.pipeCore || '#5eead4';

    // Volumetric beacon light field glowing softly across the flight gate
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, this.topHeight, 0, bottomY);
    beamGrad.addColorStop(0, coreColor);
    beamGrad.addColorStop(0.22, 'rgba(255, 255, 255, 0)');
    beamGrad.addColorStop(0.78, 'rgba(255, 255, 255, 0)');
    beamGrad.addColorStop(1, coreColor);
    ctx.globalAlpha = 0.14 + Math.sin(this.coin.pulse * 0.7) * 0.04;
    ctx.fillStyle = beamGrad;
    ctx.fillRect(this.x + 4, this.topHeight, this.width - 8, Math.max(0, bottomY - this.topHeight));
    ctx.restore();

    this._drawPylonSection(ctx, this.x, 0, this.width, this.topHeight, true, themeObj);
    this._drawPylonSection(ctx, this.x, bottomY, this.width, this.bottomHeight, false, themeObj);

    // Radiant rotating faceted star-crystal token inside the gap
    if (this.coin.active && !this.coin.collected) {
      ctx.save();
      const cx = this.x + this.width / 2;
      const cy = this.getCoinWorldY();
      const spinScale = Math.max(0.32, Math.abs(Math.cos(this.coin.pulse * 0.85)));
      const r = GAME_CONFIG.COIN_RADIUS + 2.2;

      // Soft pulsing ambient halo
      const haloGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 2.1);
      haloGrad.addColorStop(0, 'rgba(254, 249, 195, 0.55)');
      haloGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.28)');
      haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);
      ctx.scale(spinScale, 1);

      const crystalGrad = ctx.createLinearGradient(-r, -r, r, r);
      crystalGrad.addColorStop(0, '#fef9c3');
      crystalGrad.addColorStop(0.38, '#7dd3fc');
      crystalGrad.addColorStop(0.75, '#0284c7');
      crystalGrad.addColorStop(1, '#1e3a8a');

      ctx.fillStyle = crystalGrad;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crystal facet highlights
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(r * 0.42, 0);
      ctx.lineTo(0, r * 0.14);
      ctx.lineTo(-r * 0.42, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(186, 230, 253, 0.52)';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.14);
      ctx.lineTo(r * 0.42, 0);
      ctx.lineTo(0, r * 0.75);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }
}

export class PipeSpawner {
  constructor() {
    this.pipes = [];
    this.maxPipes = 5;
    this.distanceSinceSpawn = 0;
    this.lastTopHeight = null;
    this.hasSpawnedFirst = false;
    for (let i = 0; i < this.maxPipes; i++) {
      this.pipes.push(new Pipe());
    }
  }

  reset() {
    this.pipes.forEach((p) => {
      p.active = false;
      p.passed = false;
      p.coin.active = false;
      p.coin.collected = false;
    });
    this.distanceSinceSpawn = 0;
    this.lastTopHeight = null;
    this.hasSpawnedFirst = false;
  }

  clearNearX(birdX, clearancePx = GAME_CONFIG.REVIVE_CLEARANCE_PX) {
    this.pipes.forEach((p) => {
      if (!p.active) return;
      const pipeCenter = p.x + p.width / 2;
      if (Math.abs(pipeCenter - birdX) < clearancePx) {
        p.active = false;
      }
    });
  }

  spawn(xPos, difficultyKey) {
    const pipe = this.pipes.find((p) => !p.active);
    if (!pipe) return;
    const diff = GAME_CONFIG.DIFFICULTIES[difficultyKey] || GAME_CONFIG.DIFFICULTIES.normal;
    const topHeight = computeNextPipeTopHeight(this.lastTopHeight, difficultyKey, Math.random, GAME_CONFIG);
    this.lastTopHeight = topHeight;
    pipe.reset(xPos, topHeight, diff.pipeGap);
  }

  update(dt, isActive) {
    if (!isActive) return;

    const diffKey = storage.data.selectedDifficulty || 'normal';
    const diff = GAME_CONFIG.DIFFICULTIES[diffKey] || GAME_CONFIG.DIFFICULTIES.normal;
    const dx = diff.pipeSpeed * dt;

    this.distanceSinceSpawn += dx;
    const threshold = this.hasSpawnedFirst ? diff.pipeSpacing : GAME_CONFIG.PIPE_INITIAL_LEAD_PX;
    if (this.distanceSinceSpawn >= threshold) {
      this.distanceSinceSpawn -= threshold;
      this.hasSpawnedFirst = true;
      this.spawn(GAME_CONFIG.CANVAS_WIDTH + 48, diffKey);
    }

    this.pipes.forEach((p) => {
      if (!p.active) return;
      p.update(diff.pipeSpeed, dt);
      if (p.x < -p.width - 28) {
        p.active = false;
      }
    });
  }

  draw(ctx, themeObj) {
    this.pipes.forEach((p) => p.draw(ctx, themeObj));
  }

  checkCollision(bird, onPassPipe, onCollectCoin) {
    let collided = false;
    this.pipes.forEach((p) => {
      if (!p.active) return;

      if (!p.passed && bird.x > p.x + p.width / 2) {
        p.passed = true;
        onPassPipe();
      }

      if (p.coin.active && !p.coin.collected) {
        const coinX = p.x + p.width / 2;
        const coinY = p.getCoinWorldY();
        if (checkCoinPickup(bird, coinX, coinY, GAME_CONFIG.COIN_RADIUS)) {
          p.coin.collected = true;
          onCollectCoin(coinX, coinY);
        }
      }

      if (bird.invulnTimer <= 0 && checkPipeCollision(bird, p, GAME_CONFIG)) {
        collided = true;
      }
    });
    return collided;
  }
}
