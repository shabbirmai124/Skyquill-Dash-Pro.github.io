import { GAME_CONFIG } from './config.js';

/**
 * Resolves a courier skin descriptor by ID.
 */
export function getSkinById(skinId) {
  return GAME_CONFIG.SKINS.find((s) => s.id === skinId) || GAME_CONFIG.SKINS[0];
}

/**
 * Renders the original Skyquill Dash swift-courier character:
 * - Sleek forward-swept glider silhouette with counter-shaded belly
 * - Flowing velocity-reactive aviator scarf fluttering behind the collar
 * - Forked swallowtail feathers for an unmistakable non-clone silhouette
 * - Crisp geometric swept wing with layered primary tips
 * - Expressive eye (optional cyber-visor, blink, KO states)
 * - Skin-specific flourishes (Solar Monarch crown, Tempest arcs, Aurora prism shimmer)
 * - Optional Deep Nebula glass dome
 */
export function drawProfessionalBird(ctx, opts) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    scaleX = 1,
    scaleY = 1,
    rotation = 0,
    velocity = 0,
    wingPhase = 0,
    wingImpulse = 0,
    beakOpen = 0,
    isDead = false,
    skinId = 'azure',
    themeId = 'day',
    timeSec = 0,
    invulnBlink = false,
    showShadow = true,
  } = opts;

  const skin = getSkinById(skinId);
  const isPrism = skin.id === 'prism';
  const hueBase = (timeSec * 135) % 360;

  const primaryColor = isPrism ? `hsl(${hueBase}, 90%, 66%)` : skin.color;
  const accentColor = isPrism ? `hsl(${(hueBase + 70) % 360}, 88%, 45%)` : skin.accent;
  const bellyColor = isPrism ? `hsl(${(hueBase + 165) % 360}, 95%, 90%)` : skin.belly || '#e6fffa';
  const scarfColor = isPrism ? `hsl(${(hueBase + 220) % 360}, 92%, 62%)` : skin.scarf || '#fb7185';
  const outlineColor = skin.outline || '#0b2f35';

  const blinkCycle = timeSec % 4.4;
  const isBlinking = !isDead && blinkCycle > 4.2 && blinkCycle < 4.32;

  const strokeWave = Math.sin(wingPhase);
  const wingAngle = isDead ? -0.35 : strokeWave * 0.45 + wingImpulse * 0.58;
  const wingScaleY = isDead ? 0.85 : 0.9 + Math.abs(Math.cos(wingPhase)) * 0.2;
  const scarfWave = Math.sin(timeSec * 13) * (isDead ? 1 : 3.2);
  const tailLift = Math.max(-0.22, Math.min(0.28, wingImpulse * 0.22 - velocity * 0.00025));

  ctx.save();
  ctx.translate(x, y);
  if (invulnBlink && Math.floor(timeSec * 16) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }
  ctx.rotate(rotation);
  ctx.scale(scale * scaleX, scale * scaleY);

  if (showShadow) {
    ctx.shadowColor = 'rgba(8, 15, 28, 0.34)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
  }

  // ── 1. FLOWING COURIER SCARF (behind tail & wing) ──
  ctx.save();
  ctx.translate(-6, 5.5);
  ctx.fillStyle = scarfColor;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -2);
  ctx.quadraticCurveTo(-9, -2.5 + scarfWave * 0.4, -21, 0.5 + scarfWave);
  ctx.lineTo(-17.5, 4 + scarfWave * 0.85);
  ctx.lineTo(-22.5, 7 + scarfWave * 1.15);
  ctx.quadraticCurveTo(-10, 6.5 + scarfWave * 0.4, 3, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ── 2. FORKED SWALLOWTAIL ──
  ctx.save();
  ctx.translate(-15, -1);
  ctx.rotate(tailLift);
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -3);
  ctx.lineTo(-14, -9);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-14.5, 8);
  ctx.lineTo(4, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ── 3. SLEEK SWEPT BODY ──
  const bodyGrad = ctx.createRadialGradient(-3, -7, 2, 0, 3, 22);
  if (isPrism) {
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.3, `hsl(${hueBase}, 96%, 74%)`);
    bodyGrad.addColorStop(0.75, `hsl(${(hueBase + 45) % 360}, 92%, 54%)`);
    bodyGrad.addColorStop(1, `hsl(${(hueBase + 100) % 360}, 86%, 38%)`);
  } else {
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.22, primaryColor);
    bodyGrad.addColorStop(0.78, primaryColor);
    bodyGrad.addColorStop(1, accentColor);
  }

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  // Aerodynamic swift silhouette: sleeker crown, tucked chest, forward momentum
  ctx.moveTo(17.5, -1);
  ctx.bezierCurveTo(16.5, -11, 6, -15, -4, -12.8);
  ctx.bezierCurveTo(-13, -10.8, -18, -5.5, -17.5, 1.8);
  ctx.bezierCurveTo(-16.5, 10, -7, 14.5, 4, 13.5);
  ctx.bezierCurveTo(13, 12.6, 17.8, 6.5, 17.5, -1);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Interior counter-shading & rim highlight
  ctx.save();
  ctx.clip();

  const bellyGrad = ctx.createRadialGradient(4, 10, 2, 3, 12, 16);
  bellyGrad.addColorStop(0, bellyColor);
  bellyGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = bellyGrad;
  ctx.beginPath();
  ctx.ellipse(4, 10.5, 14.5, 8.2, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(1, 0, 13, -Math.PI * 0.85, -Math.PI * 0.18);
  ctx.stroke();

  // Scarf collar knot wrapped around the throat
  ctx.fillStyle = scarfColor;
  ctx.beginPath();
  ctx.ellipse(1, 9, 13, 3.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(17.5, -1);
  ctx.bezierCurveTo(16.5, -11, 6, -15, -4, -12.8);
  ctx.bezierCurveTo(-13, -10.8, -18, -5.5, -17.5, 1.8);
  ctx.bezierCurveTo(-16.5, 10, -7, 14.5, 4, 13.5);
  ctx.bezierCurveTo(13, 12.6, 17.8, 6.5, 17.5, -1);
  ctx.closePath();
  ctx.stroke();

  // ── 4. POINTED SWIFT BEAK ──
  const jawGap = beakOpen * 2.1;
  ctx.save();
  ctx.translate(15, 0.5);
  ctx.rotate(-jawGap * 0.06);
  const beakGrad = ctx.createLinearGradient(0, -3.5, 12, 3);
  beakGrad.addColorStop(0, '#fde047');
  beakGrad.addColorStop(0.55, '#f59e0b');
  beakGrad.addColorStop(1, '#b45309');
  ctx.fillStyle = beakGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, -3.5);
  ctx.lineTo(12.5, 0.6);
  ctx.lineTo(-1, 3.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ── 5. AVIATOR EYE / VISOR ──
  const eyeX = 7.2;
  const eyeY = -3.8;

  // Subtle brass goggle rim
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isDead) {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(eyeX - 2.6, eyeY - 2.6);
    ctx.lineTo(eyeX + 2.6, eyeY + 2.6);
    ctx.moveTo(eyeX + 2.6, eyeY - 2.6);
    ctx.lineTo(eyeX - 2.6, eyeY + 2.6);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY + 1, 3.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (skin.visorColor) {
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = skin.visorColor;
    ctx.shadowColor = skin.visorColor;
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.ellipse(eyeX + 1.4, eyeY - 0.2, 2.3, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + 2, eyeY - 1.4, 1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.8, 0, Math.PI * 2);
    ctx.fill();

    const gazeY = Math.max(-1.2, Math.min(1.4, velocity * 0.004));
    const px = eyeX + 1.4;
    const py = eyeY + gazeY;

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(px, py, 2.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px + 0.2, py, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px + 0.9, py - 1.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Goggle strap sweeping back
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(eyeX - 6, eyeY - 1);
  ctx.lineTo(-13.5, eyeY - 3.5);
  ctx.stroke();

  // Optional fierce brow
  if (!isDead && (skin.fierceBrow || skin.visorColor)) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(eyeX - 5.2, eyeY - 6.8);
    ctx.lineTo(eyeX + 4.8, eyeY - 4.4);
    ctx.stroke();
  }

  // ── 6. GEOMETRIC SWEPT GLIDER WING ──
  ctx.save();
  ctx.translate(-2.5, 1.5);
  ctx.rotate(wingAngle);
  ctx.scale(1, wingScaleY);

  const wingGrad = ctx.createLinearGradient(-13, -7, 6, 8);
  wingGrad.addColorStop(0, '#f8fafc');
  wingGrad.addColorStop(0.32, primaryColor);
  wingGrad.addColorStop(1, accentColor);

  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(7.5, -1);
  ctx.lineTo(-15.5, -6.5);
  ctx.lineTo(-10.5, -0.5);
  ctx.lineTo(-14.5, 3.2);
  ctx.lineTo(-8, 4.5);
  ctx.lineTo(-10.5, 7.6);
  ctx.quadraticCurveTo(1.5, 6.2, 7.5, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(4, -1.6);
  ctx.lineTo(-10.5, -4.6);
  ctx.stroke();
  ctx.restore();

  // ── 7. BESPOKE SKIN FLOURISHES ──
  if (skin.hasCrown) {
    ctx.save();
    ctx.translate(1.5, -13.5);
    ctx.rotate(0.08);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, 1);
    ctx.lineTo(-7.5, -6.5);
    ctx.lineTo(-2.5, -2.5);
    ctx.lineTo(0, -8.5);
    ctx.lineTo(2.5, -2.5);
    ctx.lineTo(7.5, -6.5);
    ctx.lineTo(6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -1.6, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (skin.hasElectric && !isDead) {
    ctx.save();
    ctx.strokeStyle = '#a5f3fc';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.5;
    const arcPhase = Math.floor(timeSec * 14);
    for (let a = 0; a < 2; a++) {
      const baseAngle = (arcPhase * 1.7 + a * 3.1) % (Math.PI * 2);
      ctx.beginPath();
      for (let s = 0; s <= 4; s++) {
        const ang = baseAngle + s * 0.28;
        const rad = s % 2 === 0 ? 18.5 : 22.5;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * (rad * 0.85);
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  if (themeId === 'space') {
    ctx.save();
    const domeGrad = ctx.createRadialGradient(-4, -8, 3, 2, -1, 22);
    domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    domeGrad.addColorStop(0.55, 'rgba(125, 211, 252, 0.10)');
    domeGrad.addColorStop(1, 'rgba(232, 121, 249, 0.24)');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(2.5, -1, 20.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(2.5, -1, 17.5, -Math.PI * 0.76, -Math.PI * 0.44);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}
