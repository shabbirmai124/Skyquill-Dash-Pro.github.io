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
   * Draws an original architectural Sky-Pylon column with a recessed glowing
   * energy channel, riveted collar cap, and horizontal stabilizer ribs.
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
    bodyGrad.addColorStop(0, themeObj.pipeLip);
    bodyGrad.addColorStop(0.28, themeObj.pipeHighlight || themeObj.pipe);
    bodyGrad.addColorStop(0.6, themeObj.pipe);
    bodyGrad.addColorStop(1, outline);

    ctx.save();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;

    if (shaftH > 0) {
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(x, shaftY, w, shaftH);
      ctx.strokeRect(x, shaftY, w, shaftH);

      // Recessed luminous core strip down the center
      const coreW = 8;
      const coreX = x + (w - coreW) / 2;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(coreX - 2, shaftY + 4, coreW + 4, Math.max(0, shaftH - 8));
      ctx.fillStyle = coreColor;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(coreX, shaftY + 6, coreW, Math.max(0, shaftH - 12));
      ctx.globalAlpha = 1;

      // Architectural cross-braces
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.6;
      for (let ry = shaftY + 28; ry < shaftY + shaftH - 12; ry += 32) {
        ctx.beginPath();
        ctx.moveTo(x + 6, ry);
        ctx.lineTo(x + w - 6, ry);
        ctx.stroke();
      }
    }

    // Beveled collar cap facing the gap
    const capX = x - overhang;
    const capW = w + overhang * 2;
    const capGrad = ctx.createLinearGradient(capX, capY, capX + capW, capY + lipH);
    capGrad.addColorStop(0, themeObj.pipeHighlight || themeObj.pipe);
    capGrad.addColorStop(0.55, themeObj.pipeLip);
    capGrad.addColorStop(1, outline);

    ctx.fillStyle = capGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(capX, capY, capW, lipH, 5);
    ctx.fill();
    ctx.stroke();

    // Glowing beacon bar on the collar face
    ctx.fillStyle = coreColor;
    ctx.fillRect(capX + 12, capY + lipH / 2 - 2.5, capW - 24, 5);

    // Subtle corner rivets
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(capX + 7, capY + lipH / 2, 1.8, 0, Math.PI * 2);
    ctx.arc(capX + capW - 7, capY + lipH / 2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  draw(ctx, themeObj) {
    if (!this.active) return;

    const playableH = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT;
    const bottomY = playableH - this.bottomHeight;

    this._drawPylonSection(ctx, this.x, 0, this.width, this.topHeight, true, themeObj);
    this._drawPylonSection(ctx, this.x, bottomY, this.width, this.bottomHeight, false, themeObj);

    // Radiant rotating diamond star-crystal token inside the gap
    if (this.coin.active && !this.coin.collected) {
      ctx.save();
      const cx = this.x + this.width / 2;
      const cy = this.coin.y + Math.sin(this.coin.pulse) * 4.5;
      const spinScale = Math.max(0.35, Math.abs(Math.cos(this.coin.pulse * 0.85)));
      const r = GAME_CONFIG.COIN_RADIUS + 1.5;

      ctx.translate(cx, cy);
      ctx.scale(spinScale, 1);

      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;

      const crystalGrad = ctx.createLinearGradient(-r, -r, r, r);
      crystalGrad.addColorStop(0, '#fef9c3');
      crystalGrad.addColorStop(0.5, '#38bdf8');
      crystalGrad.addColorStop(1, '#0284c7');

      ctx.fillStyle = crystalGrad;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.34, 0);
      ctx.lineTo(0, r * 0.25);
      ctx.lineTo(-r * 0.34, 0);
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
        if (checkCoinPickup(bird, coinX, p.coin.y, GAME_CONFIG.COIN_RADIUS)) {
          p.coin.collected = true;
          onCollectCoin(coinX, p.coin.y);
        }
      }

      if (bird.invulnTimer <= 0 && checkPipeCollision(bird, p, GAME_CONFIG)) {
        collided = true;
      }
    });
    return collided;
  }
}
