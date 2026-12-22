import { stepTraumaShake } from './physics.js';

const POOL_CAPACITY = 180;
const RING_CAPACITY = 18;
const POPUP_CAPACITY = 16;

class ParticleSystem {
  constructor() {
    this.pool = Array.from({ length: POOL_CAPACITY }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      color: '#ffffff',
      life: 0,
      maxLife: 1,
      type: 'feather',
      rotation: 0,
      rotSpeed: 0,
    }));
    this.rings = Array.from({ length: RING_CAPACITY }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 4,
      maxRadius: 34,
      color: '#38bdf8',
      life: 0,
      maxLife: 0.35,
      lineWidth: 2.5,
    }));
    this.popups = Array.from({ length: POPUP_CAPACITY }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: -56,
      text: '',
      color: '#ffffff',
      scale: 1,
      life: 0,
      maxLife: 0.85,
    }));
    this.cursor = 0;
    this.ringCursor = 0;
    this.popupCursor = 0;
    this.trauma = 0;
    this.shakeMaxPx = 14;
    this.shakeX = 0;
    this.shakeY = 0;
    this.flashAlpha = 0;
  }

  clear() {
    for (let i = 0; i < POOL_CAPACITY; i++) this.pool[i].active = false;
    for (let i = 0; i < RING_CAPACITY; i++) this.rings[i].active = false;
    for (let i = 0; i < POPUP_CAPACITY; i++) this.popups[i].active = false;
    this.trauma = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.flashAlpha = 0;
  }

  _spawn(x, y, vx, vy, size, color, maxLife, type) {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % POOL_CAPACITY;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.color = color;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.type = type;
    p.rotation = Math.random() * Math.PI * 2;
    p.rotSpeed = (Math.random() - 0.5) * 6;
  }

  spawnRing(x, y, color = 'rgba(224, 242, 254, 0.85)', maxRadius = 36, maxLife = 0.34, lineWidth = 2.4) {
    const r = this.rings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % RING_CAPACITY;
    r.active = true;
    r.x = x;
    r.y = y;
    r.radius = 6;
    r.maxRadius = maxRadius;
    r.color = color;
    r.life = maxLife;
    r.maxLife = maxLife;
    r.lineWidth = lineWidth;
  }

  spawnPopup(x, y, text, color = '#ffffff', scale = 1, maxLife = 0.88) {
    const pop = this.popups[this.popupCursor];
    this.popupCursor = (this.popupCursor + 1) % POPUP_CAPACITY;
    pop.active = true;
    pop.x = x;
    pop.y = y;
    pop.vy = -58;
    pop.text = text;
    pop.color = color;
    pop.scale = scale;
    pop.life = maxLife;
    pop.maxLife = maxLife;
  }

  triggerShake(traumaAmount = 0.85, maxPx = 14) {
    this.trauma = Math.min(1, Math.max(this.trauma, traumaAmount));
    this.shakeMaxPx = maxPx;
  }

  triggerFlash(alpha = 0.55) {
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  spawnFeathers(x, y, primaryColor, accentColor = '#ffffff') {
    this.spawnRing(x, y, primaryColor, 58, 0.42, 3.2);
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 230;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 65;
      const size = 3.5 + Math.random() * 4.4;
      const life = 0.6 + Math.random() * 0.5;
      const color = i % 3 === 0 ? accentColor : primaryColor;
      this._spawn(x, y, vx, vy, size, color, life, 'feather');
    }
  }

  spawnJumpDust(x, y) {
    this.spawnRing(x + 6, y + 6, 'rgba(255, 255, 255, 0.65)', 24, 0.24, 1.8);
    for (let i = 0; i < 7; i++) {
      const vx = -60 - Math.random() * 90;
      const vy = (Math.random() - 0.3) * 65;
      const size = 3.5 + Math.random() * 4.2;
      const life = 0.25 + Math.random() * 0.16;
      this._spawn(x, y, vx, vy, size, 'rgba(255, 255, 255, 0.78)', life, 'dust');
    }
  }

  spawnStars(x, y) {
    this.spawnRing(x, y, '#7dd3fc', 42, 0.36, 2.6);
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 60 + Math.random() * 155;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 20;
      const size = 3.2 + Math.random() * 3.6;
      const life = 0.38 + Math.random() * 0.25;
      this._spawn(x, y, vx, vy, size, i % 2 === 0 ? '#38bdf8' : '#fef08a', life, 'star');
    }
  }

  spawnRainbowTrail(x, y) {
    const colors = ['#ff5252', '#ffab40', '#ffee58', '#69f0ae', '#40c4ff', '#e040fb'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const vx = -55 - Math.random() * 45;
    const vy = (Math.random() - 0.5) * 28;
    this._spawn(x, y, vx, vy, 3.8 + Math.random() * 2.5, color, 0.28 + Math.random() * 0.14, 'dust');
  }

  spawnShadowTrail(x, y) {
    const vx = -75 - Math.random() * 35;
    const vy = (Math.random() - 0.5) * 20;
    const color = Math.random() > 0.35 ? 'rgba(15, 23, 42, 0.65)' : 'rgba(56, 189, 248, 0.5)';
    this._spawn(x, y, vx, vy, 5 + Math.random() * 4, color, 0.25 + Math.random() * 0.12, 'dust');
  }

  spawnElectricSpark(x, y) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 95;
    const color = Math.random() > 0.5 ? '#7dd3fc' : '#fef08a';
    this._spawn(x, y, Math.cos(angle) * speed - 40, Math.sin(angle) * speed, 2.5 + Math.random() * 2.2, color, 0.16 + Math.random() * 0.1, 'spark');
  }

  update(dt) {
    for (let i = 0; i < POOL_CAPACITY; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotSpeed * dt;

      if (p.type === 'feather') {
        p.vy += 240 * dt;
        p.vx *= Math.pow(0.24, dt);
        p.vy *= Math.pow(0.42, dt);
        p.x += Math.sin(p.life * 9 + i) * 18 * dt;
      } else if (p.type === 'dust') {
        const damp = Math.pow(0.06, dt);
        p.vx *= damp;
        p.vy *= damp;
        p.size += 5.5 * dt;
      } else if (p.type === 'star') {
        p.vy += 140 * dt;
        p.vx *= Math.pow(0.18, dt);
      } else if (p.type === 'spark') {
        p.vx *= Math.pow(0.08, dt);
        p.vy *= Math.pow(0.08, dt);
      }
    }

    for (let i = 0; i < RING_CAPACITY; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      const eased = 1 - Math.pow(1 - t, 3);
      r.radius = 6 + (r.maxRadius - 6) * eased;
    }

    for (let i = 0; i < POPUP_CAPACITY; i++) {
      const pop = this.popups[i];
      if (!pop.active) continue;
      pop.life -= dt;
      if (pop.life <= 0) {
        pop.active = false;
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= Math.pow(0.22, dt);
    }

    if (this.trauma > 0) {
      const result = stepTraumaShake(this.trauma, dt, 2.5);
      this.trauma = result.trauma;
      const offset = result.magnitude * this.shakeMaxPx;
      this.shakeX = (Math.random() * 2 - 1) * offset;
      this.shakeY = (Math.random() * 2 - 1) * offset;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 4.5);
    }
  }

  draw(ctx) {
    // Expanding vortex / shockwave rings
    for (let i = 0; i < RING_CAPACITY; i++) {
      const r = this.rings[i];
      if (!r.active) continue;
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * alpha;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < POOL_CAPACITY; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.type === 'feather') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-p.size * 1.6, 0);
        ctx.quadraticCurveTo(-p.size * 0.2, -p.size * 0.72, p.size * 1.45, 0);
        ctx.quadraticCurveTo(-p.size * 0.2, p.size * 0.72, -p.size * 1.6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.52)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-p.size * 1.75, 0);
        ctx.lineTo(p.size * 1.2, 0);
        ctx.stroke();
      } else if (p.type === 'dust') {
        const puff = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
        puff.addColorStop(0, p.color);
        puff.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = puff;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'star') {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 7;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          ctx.lineTo(0, -p.size * 1.35);
          ctx.lineTo(p.size * 0.34, -p.size * 0.34);
          ctx.rotate(Math.PI / 2);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.type === 'spark') {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.4);
        ctx.lineTo(0, 0);
        ctx.lineTo(p.size, p.size * 0.6);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  drawPopups(ctx) {
    for (let i = 0; i < POPUP_CAPACITY; i++) {
      const pop = this.popups[i];
      if (!pop.active) continue;
      const progress = 1 - pop.life / pop.maxLife;
      const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
      const bounce = progress < 0.18 ? 0.75 + (progress / 0.18) * 0.42 : 1.0;
      const fontSize = Math.round(15 * pop.scale * bounce);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${fontSize}px Outfit, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.lineJoin = 'round';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  applyShake(ctx) {
    if (this.trauma > 0) {
      ctx.save();
      ctx.translate(this.shakeX, this.shakeY);
      return true;
    }
    return false;
  }

  restoreShake(ctx, didShake) {
    if (didShake) ctx.restore();
  }

  drawFlash(ctx, width, height) {
    if (this.flashAlpha <= 0.005) return;
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${this.flashAlpha})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

export const particles = new ParticleSystem();
