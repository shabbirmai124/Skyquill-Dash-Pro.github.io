import { GAME_CONFIG } from './config.js';

/**
 * Resolves a courier skin descriptor by ID.
 */
export function getSkinById(skinId) {
  return GAME_CONFIG.SKINS.find((s) => s.id === skinId) || GAME_CONFIG.SKINS[0];
}

/**
 * Renders the Skyquill Dash realistic swift-courier character:
 * - Layered plumage shading with fine feather-barb accents and counter-shaded belly
 * - Flowing multi-segment cloth aviator scarf with woven fringe & dynamic flutter
 * - Individually contoured forked swallowtail feathers
 * - Articulated swept wing with covert, secondary, and fanned primary flight feathers
 * - Detailed brass aviator goggles with lens reflection, iris & catchlight (or cyber-visor)
 * - Curved shaded beak with nostril slit and flap animation
 * - Skin-specific flourishes (Solar Monarch jeweled crown, Tempest lightning arcs, Aurora shimmer)
 * - Reflective Deep Nebula glass helmet dome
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
  const hueBase = (timeSec * 125) % 360;

  const primaryColor = isPrism ? `hsl(${hueBase}, 82%, 62%)` : skin.color;
  const accentColor = isPrism ? `hsl(${(hueBase + 68) % 360}, 78%, 40%)` : skin.accent;
  const lightTone = isPrism ? `hsl(${(hueBase - 25 + 360) % 360}, 92%, 82%)` : '#f8fafc';
  const bellyColor = isPrism ? `hsl(${(hueBase + 165) % 360}, 90%, 92%)` : skin.belly || '#e6fffa';
  const scarfColor = isPrism ? `hsl(${(hueBase + 220) % 360}, 86%, 58%)` : skin.scarf || '#fb7185';
  const outlineColor = skin.outline || '#0b2f35';

  const blinkCycle = timeSec % 4.4;
  const isBlinking = !isDead && blinkCycle > 4.2 && blinkCycle < 4.32;

  const speedFactor = Math.min(1, Math.abs(velocity) / 420);
  const strokeWave = Math.sin(wingPhase);
  const wingAngle = isDead ? -0.42 : strokeWave * 0.48 + wingImpulse * 0.62;
  const wingScaleY = isDead ? 0.8 : 0.84 + Math.abs(Math.cos(wingPhase)) * 0.28;
  const scarfAmp = isDead ? 0.8 : 2.8 + speedFactor * 2.2 + wingImpulse * 1.8;
  const scarfWave1 = Math.sin(timeSec * 14) * scarfAmp;
  const scarfWave2 = Math.sin(timeSec * 14 - 1.1) * scarfAmp * 1.25;
  const tailLift = Math.max(-0.24, Math.min(0.3, wingImpulse * 0.22 - velocity * 0.00028));

  ctx.save();
  ctx.translate(x, y);
  if (invulnBlink && Math.floor(timeSec * 16) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }
  ctx.rotate(rotation);
  ctx.scale(scale * scaleX, scale * scaleY);

  if (showShadow) {
    ctx.shadowColor = 'rgba(4, 10, 22, 0.42)';
    ctx.shadowBlur = 11;
    ctx.shadowOffsetY = 5;
  }

  // ── 1. FLOWING LAYERED CLOTH SCARF (behind tail & wing) ──
  ctx.save();
  ctx.translate(-5, 5.8);
  const scarfGrad = ctx.createLinearGradient(4, -2, -26, 6);
  scarfGrad.addColorStop(0, scarfColor);
  scarfGrad.addColorStop(0.7, scarfColor);
  scarfGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = scarfGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -2.2);
  ctx.bezierCurveTo(-4, -3.5 + scarfWave1 * 0.45, -13, -1 + scarfWave1 * 0.9, -23.5, 0.6 + scarfWave2);
  ctx.lineTo(-19.5, 3.6 + scarfWave2 * 0.9);
  ctx.lineTo(-24.8, 6.9 + scarfWave2 * 1.12);
  ctx.bezierCurveTo(-15, 7 + scarfWave1 * 0.8, -6, 4.5 + scarfWave1 * 0.35, 3.2, 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle cloth fold highlight & shadow seam
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(1, -0.6);
  ctx.quadraticCurveTo(-9, -1.2 + scarfWave1 * 0.55, -20.5, 1.2 + scarfWave2 * 0.9);
  ctx.stroke();
  ctx.restore();

  // ── 2. REALISTIC FORKED SWALLOWTAIL FEATHERS ──
  ctx.save();
  ctx.translate(-14.5, -0.6);
  ctx.rotate(tailLift);
  ctx.lineJoin = 'round';

  const drawTailBlade = (tipX, tipY, baseY, width, gradTop, gradBot) => {
    const tGrad = ctx.createLinearGradient(4, baseY, tipX, tipY);
    tGrad.addColorStop(0, gradTop);
    tGrad.addColorStop(1, gradBot);
    ctx.fillStyle = tGrad;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, baseY - width * 0.45);
    ctx.quadraticCurveTo(tipX * 0.45, tipY - width * 0.25, tipX, tipY);
    ctx.quadraticCurveTo(tipX * 0.5, tipY + width * 0.55, 3.5, baseY + width * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central feather rachis shaft
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(3, baseY);
    ctx.lineTo(tipX + 1.5, tipY);
    ctx.stroke();
  };

  drawTailBlade(-16.5, -9.2, -1.6, 5.2, primaryColor, accentColor);
  drawTailBlade(-11.5, -0.2, 0.2, 4.6, accentColor, outlineColor);
  drawTailBlade(-17.2, 7.8, 2.2, 5.0, primaryColor, accentColor);
  ctx.restore();

  // ── 3. BACK WING TIP (for realistic 3D flight depth) ──
  if (!isDead) {
    ctx.save();
    ctx.translate(2, -4.5);
    ctx.rotate(wingAngle * 0.55 - 0.16);
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.quadraticCurveTo(-5, -10.5, -13.5, -13.5);
    ctx.quadraticCurveTo(-9, -4, -3, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ── 4. ANATOMICAL SWEPT BODY WITH VOLUMETRIC PLUMAGE ──
  const bodyGrad = ctx.createRadialGradient(-2, -8, 1.5, 0, 3, 23);
  if (isPrism) {
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.28, `hsl(${hueBase}, 90%, 74%)`);
    bodyGrad.addColorStop(0.72, `hsl(${(hueBase + 45) % 360}, 82%, 52%)`);
    bodyGrad.addColorStop(1, `hsl(${(hueBase + 100) % 360}, 78%, 34%)`);
  } else {
    bodyGrad.addColorStop(0, lightTone);
    bodyGrad.addColorStop(0.18, primaryColor);
    bodyGrad.addColorStop(0.74, primaryColor);
    bodyGrad.addColorStop(1, accentColor);
  }

  const traceBodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(18.2, -1.2);
    ctx.bezierCurveTo(17.2, -10.8, 7.2, -15.2, -3.5, -13.0);
    ctx.bezierCurveTo(-12.5, -11.0, -18.2, -5.2, -17.6, 1.8);
    ctx.bezierCurveTo(-16.8, 9.8, -7.2, 14.5, 4.4, 13.4);
    ctx.bezierCurveTo(13.2, 12.6, 18.4, 6.2, 18.2, -1.2);
    ctx.closePath();
  };

  ctx.fillStyle = bodyGrad;
  traceBodyPath();
  ctx.fill();

  // Disable drop shadow before internal layered shading
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  traceBodyPath();
  ctx.clip();

  // Soft counter-shaded breast plumage
  const bellyGrad = ctx.createRadialGradient(5, 11.5, 2, 4, 12, 17);
  bellyGrad.addColorStop(0, bellyColor);
  bellyGrad.addColorStop(0.65, bellyColor);
  bellyGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = bellyGrad;
  ctx.beginPath();
  ctx.ellipse(5, 11.2, 15.5, 8.8, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Subtle dorsal sunlit rim sheen
  const rimGrad = ctx.createLinearGradient(-12, -14, 14, -4);
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  rimGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.16)');
  rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.ellipse(1, -9.2, 15.5, 5.2, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Subtle layered chest feather arcs for tactile realism
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 0.85;
  for (let row = 0; row < 3; row++) {
    const ry = 4.5 + row * 2.8;
    const rxStart = -7 + row * 2;
    for (let col = 0; col < 4 - Math.floor(row / 2); col++) {
      ctx.beginPath();
      ctx.arc(rxStart + col * 4.4, ry, 2.3, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }

  // Warm ambient bounce light along lower chin
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(2, 2, 12.2, Math.PI * 0.15, Math.PI * 0.65);
  ctx.stroke();

  // Wrapped scarf collar with woven crease shadow
  const collarGrad = ctx.createLinearGradient(-8, 6, 12, 12);
  collarGrad.addColorStop(0, '#9f1239');
  collarGrad.addColorStop(0.35, scarfColor);
  collarGrad.addColorStop(0.75, scarfColor);
  collarGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = collarGrad;
  ctx.beginPath();
  ctx.ellipse(1.5, 9.2, 13.8, 3.6, -0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(1.5, 9.2, 13.5, 1.4, -0.09, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Crisp subtle contour outline
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.55;
  traceBodyPath();
  ctx.stroke();

  // ── 5. SCULPTED SWIFT BEAK ──
  const jawGap = beakOpen * 2.0;
  ctx.save();
  ctx.translate(15.2, 0.2);

  // Lower mandible
  ctx.save();
  ctx.rotate(jawGap * 0.08);
  const lowBeakGrad = ctx.createLinearGradient(0, 0, 10, 4);
  lowBeakGrad.addColorStop(0, '#d97706');
  lowBeakGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = lowBeakGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, 0.2);
  ctx.lineTo(10.8, 1.3);
  ctx.quadraticCurveTo(4, 3.9, -1, 3.7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Upper curved mandible
  ctx.save();
  ctx.rotate(-jawGap * 0.07);
  const upBeakGrad = ctx.createLinearGradient(0, -3.8, 12.5, 1.4);
  upBeakGrad.addColorStop(0, '#fef08a');
  upBeakGrad.addColorStop(0.45, '#f59e0b');
  upBeakGrad.addColorStop(1, '#92400e');
  ctx.fillStyle = upBeakGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-1.2, -3.4);
  ctx.quadraticCurveTo(6.5, -2.5, 12.8, 0.9);
  ctx.lineTo(-1, 1.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Specular ridge & nostril slit
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0.2, -2.2);
  ctx.quadraticCurveTo(5.5, -1.6, 10.2, 0.1);
  ctx.stroke();
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.ellipse(2.6, -1.0, 0.9, 0.45, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // ── 6. LEATHER STRAP & BRASS AVIATOR GOGGLES ──
  const eyeX = 7.4;
  const eyeY = -3.8;

  // Stitched leather goggle strap sweeping back
  const strapGrad = ctx.createLinearGradient(eyeX - 6, eyeY - 2, -14, eyeY - 5);
  strapGrad.addColorStop(0, '#78350f');
  strapGrad.addColorStop(1, '#3b1d0d');
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(eyeX - 4.5, eyeY - 0.5);
  ctx.quadraticCurveTo(-4, eyeY - 2.2, -14.2, eyeY - 3.6);
  ctx.stroke();
  ctx.strokeStyle = strapGrad;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(eyeX - 4.5, eyeY - 0.5);
  ctx.quadraticCurveTo(-4, eyeY - 2.2, -14.2, eyeY - 3.6);
  ctx.stroke();

  // Riveted metallic brass goggle bezel
  const brassGrad = ctx.createLinearGradient(eyeX - 6.5, eyeY - 6.5, eyeX + 6.5, eyeY + 6.5);
  brassGrad.addColorStop(0, '#fef08a');
  brassGrad.addColorStop(0.32, '#d97706');
  brassGrad.addColorStop(0.68, '#92400e');
  brassGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = brassGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 6.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner dark lens housing
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 5.2, 0, Math.PI * 2);
  ctx.fill();

  if (isDead) {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(eyeX - 2.5, eyeY - 2.5);
    ctx.lineTo(eyeX + 2.5, eyeY + 2.5);
    ctx.moveTo(eyeX + 2.5, eyeY - 2.5);
    ctx.lineTo(eyeX - 2.5, eyeY + 2.5);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.8;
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
    ctx.ellipse(eyeX + 1.4, eyeY - 0.1, 2.3, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(eyeX + 1.9, eyeY - 1.5, 0.9, 1.1, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sclera with subtle ambient shadow at top lid
    const scleraGrad = ctx.createRadialGradient(eyeX + 0.5, eyeY + 0.5, 1, eyeX, eyeY, 5.1);
    scleraGrad.addColorStop(0, '#ffffff');
    scleraGrad.addColorStop(0.78, '#e2e8f0');
    scleraGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = scleraGrad;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.85, 0, Math.PI * 2);
    ctx.fill();

    const gazeY = Math.max(-1.2, Math.min(1.4, velocity * 0.0038));
    const px = eyeX + 1.35;
    const py = eyeY + gazeY;

    // Multi-tone iris
    const irisGrad = ctx.createRadialGradient(px, py - 0.6, 0.3, px, py, 3.0);
    irisGrad.addColorStop(0, primaryColor);
    irisGrad.addColorStop(0.75, accentColor);
    irisGrad.addColorStop(1, '#020617');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(px, py, 2.95, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(px + 0.15, py, 1.75, 0, Math.PI * 2);
    ctx.fill();

    // Primary & secondary specular catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px + 0.9, py - 1.1, 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = (ctx.globalAlpha || 1) * 0.72;
    ctx.beginPath();
    ctx.arc(px - 0.9, py + 0.9, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (invulnBlink && Math.floor(timeSec * 16) % 2 === 0) {
      ctx.globalAlpha = 0.48;
    } else {
      ctx.globalAlpha = 1;
    }
  }

  // Subtle curved goggle glass glare arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 4.1, -Math.PI * 0.85, -Math.PI * 0.42);
  ctx.stroke();

  // Optional fierce brow
  if (!isDead && (skin.fierceBrow || skin.visorColor)) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(eyeX - 5.4, eyeY - 7.1);
    ctx.lineTo(eyeX + 4.9, eyeY - 4.5);
    ctx.stroke();
  }

  // ── 7. ARTICULATED MULTI-FEATHER GLIDER WING ──
  ctx.save();
  ctx.translate(-2.2, 1.2);
  ctx.rotate(wingAngle);
  ctx.scale(1, wingScaleY);

  // Soft cast shadow under wing on body
  ctx.fillStyle = 'rgba(8, 15, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-3, 4.8, 11.5, 4.2, 0.1, 0, Math.PI * 2);
  ctx.fill();

  const drawFeatherBlade = (tipX, tipY, rootX, rootY, thickness, colorTop, colorTip) => {
    const fGrad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
    fGrad.addColorStop(0, colorTop);
    fGrad.addColorStop(0.55, primaryColor);
    fGrad.addColorStop(1, colorTip);
    ctx.fillStyle = fGrad;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(rootX, rootY - thickness * 0.4);
    ctx.quadraticCurveTo((rootX + tipX) * 0.5, tipY - thickness * 0.6, tipX, tipY);
    ctx.quadraticCurveTo((rootX + tipX) * 0.52, tipY + thickness * 0.65, rootX, rootY + thickness * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // Primary flight feathers fanned at the trailing edge
  drawFeatherBlade(-18.2, -5.8, -1.5, -1.2, 4.6, primaryColor, accentColor);
  drawFeatherBlade(-16.8, -0.4, -2.0, 0.2, 4.4, primaryColor, accentColor);
  drawFeatherBlade(-14.2, 4.6, -2.0, 1.8, 4.1, primaryColor, accentColor);
  drawFeatherBlade(-10.5, 8.2, -1.0, 2.8, 3.8, primaryColor, accentColor);

  // Upper covert wing cap (smooth aerodynamic shoulder)
  const capGrad = ctx.createLinearGradient(-10, -6, 7, 5);
  capGrad.addColorStop(0, lightTone);
  capGrad.addColorStop(0.35, primaryColor);
  capGrad.addColorStop(1, accentColor);
  ctx.fillStyle = capGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(7.8, -1.2);
  ctx.quadraticCurveTo(-2.5, -6.5, -12.0, -3.2);
  ctx.quadraticCurveTo(-6.5, 3.2, 2.5, 4.0);
  ctx.quadraticCurveTo(6.8, 3.0, 7.8, -1.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit leading-edge wing highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5.2, -1.7);
  ctx.quadraticCurveTo(-1.8, -4.6, -9.2, -2.9);
  ctx.stroke();
  ctx.restore();

  // ── 8. BESPOKE SKIN FLOURISHES ──
  if (skin.hasCrown) {
    ctx.save();
    ctx.translate(1.8, -13.6);
    ctx.rotate(0.08);
    const cGrad = ctx.createLinearGradient(-7, -8, 7, 2);
    cGrad.addColorStop(0, '#fef08a');
    cGrad.addColorStop(0.5, '#f59e0b');
    cGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.25;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-6.2, 1.2);
    ctx.lineTo(-7.8, -6.6);
    ctx.lineTo(-2.6, -2.4);
    ctx.lineTo(0, -8.8);
    ctx.lineTo(2.6, -2.4);
    ctx.lineTo(7.8, -6.6);
    ctx.lineTo(6.2, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faceted center ruby & sapphire side gems
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -1.8, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-4.0, -1.2, 0.95, 0, Math.PI * 2);
    ctx.arc(4.0, -1.2, 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (skin.hasElectric && !isDead) {
    ctx.save();
    ctx.strokeStyle = '#e0f2fe';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 9;
    ctx.lineWidth = 1.35;
    const arcPhase = Math.floor(timeSec * 15);
    for (let a = 0; a < 2; a++) {
      const baseAngle = (arcPhase * 1.9 + a * 3.15) % (Math.PI * 2);
      ctx.beginPath();
      for (let s = 0; s <= 4; s++) {
        const ang = baseAngle + s * 0.27;
        const rad = s % 2 === 0 ? 18.2 : 22.8;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * (rad * 0.85);
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // Deep Nebula reflective glass dome helmet
  if (themeId === 'space') {
    ctx.save();
    const domeGrad = ctx.createRadialGradient(-4.5, -8.5, 2.5, 2.2, -1, 22);
    domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    domeGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.08)');
    domeGrad.addColorStop(0.86, 'rgba(167, 139, 250, 0.18)');
    domeGrad.addColorStop(1, 'rgba(232, 121, 249, 0.38)');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.82)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(2.2, -1, 21.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Primary and rim glass specular highlights
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(2.2, -1, 17.8, -Math.PI * 0.78, -Math.PI * 0.44);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 171, 252, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(2.2, -1, 18.2, Math.PI * 0.12, Math.PI * 0.36);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}
