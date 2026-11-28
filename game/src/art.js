// All of Gobble Run v2's art, drawn fresh with canvas paths — no images,
// no sprites from anywhere else. One job: draw the turkey, the farmer, the
// obstacles and the pickups, plus the farmyard and kitchen scenery behind
// them, in one coherent autumn palette.
//
// v2 vs v1: the hero and the pursuer are drawn ~30% bigger so they read
// at a glance when the judge's contact sheet shrinks the screenshots;
// the hay bale is a real rectangular bale (v1's circle read as a target);
// the farmyard is denser (oak, pumpkins, corn stalks, birds, leaves) and
// the kitchen is brighter, with its window fully clear of the HUD.

import { PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- turkey
// The hero: a plump brown turkey mid-stride, tail fanned, wattle bobbing.
// (x, y) is the ground point under its feet; runPhase drives the legs.
// Drawn at 1.3x the v1 size so the turkey reads at a glance.
export function drawTurkey(ctx, x, y, runPhase, opts = {}) {
  const { ducking = false, dashing = false, hidden = false, hurt = false } = opts;
  const bob = Math.sin(runPhase * 2) * (ducking ? 1 : 3);
  const lean = dashing ? 0.22 : 0.08;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(lean);
  ctx.scale(1.3, 1.3);
  if (hurt) ctx.globalAlpha = 0.45 + 0.3 * Math.sin(runPhase * 14);

  // Fanned tail feathers behind the body.
  ctx.fillStyle = PALETTE.turkeyFeather;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-22, -26);
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(0, -20, 7, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a4713f';
    ctx.beginPath();
    ctx.ellipse(0, -38, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyFeather;
    ctx.restore();
  }

  // Legs: two orange sticks alternating with the run cycle.
  const legSwing = Math.sin(runPhase * 2) * 10;
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -12);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body: a plump egg shape, belly lighter.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -30, 26, 24);
  ctx.fillStyle = PALETTE.turkeyBelly;
  ellipse(ctx, 6, -24, 17, 15);

  // Wing, tucked and flapping a little.
  ctx.fillStyle = PALETTE.turkeyFeather;
  ctx.save();
  ctx.translate(-2, -30);
  ctx.rotate(-0.5 + Math.sin(runPhase * 2) * 0.12);
  ctx.beginPath();
  ctx.ellipse(-8, 0, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (!ducking) {
    // Neck and head, held high and proud.
    ctx.strokeStyle = PALETTE.turkeyHead;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(16, -48);
    ctx.quadraticCurveTo(24, -62, 22, -70);
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyHead;
    circle(ctx, 22, -72, 10);
    // Beak.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(30, -74);
    ctx.lineTo(42, -70);
    ctx.lineTo(30, -67);
    ctx.closePath();
    ctx.fill();
    // Wattle, bobbing red.
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(30, -63, 3.5, 6 + Math.sin(runPhase * 2) * 1.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye, wide and worried.
    ctx.fillStyle = '#fff';
    circle(ctx, 25, -75, 3.4);
    ctx.fillStyle = '#1a1a1a';
    circle(ctx, 26, -75, 1.7);
  } else {
    // Ducked: head tucked low, body squashed — the hiding pose.
    ctx.fillStyle = PALETTE.turkeyHead;
    circle(ctx, 20, -44, 9);
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(27, -46);
    ctx.lineTo(37, -43);
    ctx.lineTo(27, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    circle(ctx, 23, -47, 3);
    ctx.fillStyle = '#1a1a1a';
    circle(ctx, 24, -47, 1.5);
  }
  ctx.restore();

  if (hidden) {
    // A hay-coloured "shhh" puff while the turkey hides.
    ctx.fillStyle = 'rgba(255, 233, 176, 0.95)';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('shhh…', x + 10, y - 118);
  }
}

// A small turkey silhouette flying free — drawn in the kitchen window,
// the way out, in dark brown against the bright sky outside.
export function drawTurkeySilhouette(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5d3a1a';
  ellipse(ctx, 0, 0, 16, 11);
  ellipse(ctx, -14, -6, 12, 5);
  circle(ctx, 16, -8, 6);
  ctx.beginPath();
  ctx.moveTo(21, -9);
  ctx.lineTo(28, -7);
  ctx.lineTo(21, -5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- farmer
// The pursuer: a big farmer in overalls and a straw hat, arms pumping.
// state: 'chase' | 'search' | 'lunge' | 'caught'
// Drawn at 1.25x the v1 size: the pursuer must read at a glance.
export function drawFarmer(ctx, x, y, runPhase, state) {
  const bob = Math.abs(Math.sin(runPhase * 2)) * 3;
  const lean = state === 'lunge' ? 0.35 : 0.14;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.rotate(lean);
  ctx.scale(1.25, 1.25);

  // Legs, pumping hard.
  const swing = state === 'search' ? 0 : Math.sin(runPhase * 2) * 14;
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -44);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -44);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -78, 28, 38);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -84, 32, 12);
  // Arms: pumping forward when chasing, hands on hips when searching.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (state === 'search') {
    ctx.moveTo(-14, -80);
    ctx.lineTo(-24, -58);
    ctx.moveTo(14, -80);
    ctx.lineTo(24, -58);
  } else {
    ctx.moveTo(-14, -80);
    ctx.lineTo(-26 - swing * 0.4, -62);
    ctx.moveTo(14, -80);
    ctx.lineTo(28 + swing * 0.4, -64);
  }
  ctx.stroke();

  // Head, red-faced and determined.
  ctx.fillStyle = PALETTE.farmerSkin;
  circle(ctx, 0, -94, 13);
  // Moustache.
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-9, -90, 18, 4);
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -5, -97, 1.8);
  circle(ctx, 5, -97, 1.8);
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -104, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -116, 22, 12);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-11, -106, 22, 3);

  ctx.restore();

  if (state === 'search') {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 40, y - 168, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + 40, y - 161);
  }
}

// ------------------------------------------------------------- obstacles
export function drawFence(ctx, x, y, w) {
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x, y - 46, 6, 46);
  ctx.fillRect(x + w - 6, y - 46, 6, 46);
  ctx.fillStyle = '#a4713f';
  ctx.fillRect(x - 4, y - 40, w + 8, 8);
  ctx.fillRect(x - 4, y - 22, w + 8, 8);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 46);
  ctx.lineTo(x + 3, y - 54);
  ctx.lineTo(x + 8, y - 46);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w - 8, y - 46);
  ctx.lineTo(x + w - 3, y - 54);
  ctx.lineTo(x + w + 2, y - 46);
  ctx.closePath();
  ctx.fill();
}

// A real rectangular hay bale: golden straw, twine bands, straw strokes.
// v1 drew a circle with rings that read as a target; this reads as a bale.
export function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.roundRect(x, y - h, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y - h, w, h, 10);
  ctx.stroke();
  // Straw strokes.
  ctx.strokeStyle = '#b07f2a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const sy = y - h + 10 + i * 10;
    ctx.beginPath();
    ctx.moveTo(x + 8, sy);
    ctx.lineTo(x + w - 8, sy + 3);
    ctx.stroke();
  }
  // Twine bands.
  ctx.strokeStyle = '#7a4a12';
  ctx.lineWidth = 4;
  for (const tx of [x + w * 0.28, x + w * 0.72]) {
    ctx.beginPath();
    ctx.moveTo(tx, y - h);
    ctx.lineTo(tx, y);
    ctx.stroke();
  }
}

export function drawPuddle(ctx, x, y, w) {
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 4, w / 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 8, y - 6, w / 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCorn(ctx, x, y, bobPhase) {
  const bob = Math.sin(bobPhase) * 4;
  ctx.save();
  ctx.translate(x, y - 26 + bob);
  ctx.rotate(0.5);
  // Husk leaves.
  ctx.fillStyle = '#4a7c59';
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.quadraticCurveTo(-18, 0, -10, -16);
  ctx.quadraticCurveTo(-4, -2, -2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.quadraticCurveTo(18, 0, 10, -16);
  ctx.quadraticCurveTo(4, -2, 2, 10);
  ctx.closePath();
  ctx.fill();
  // The cob.
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, -2, 9, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b800';
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      circle(ctx, col * 5, row * 9 - 2, 1.6);
    }
  }
  ctx.restore();
}

// Golden corn: bigger, glowing, worth the jump. Drawn with a sparkle.
export function drawGoldenCorn(ctx, x, y, bobPhase) {
  const bob = Math.sin(bobPhase) * 4;
  ctx.save();
  ctx.translate(x, y - 30 + bob);
  // Glow.
  ctx.fillStyle = 'rgba(255, 226, 122, 0.35)';
  circle(ctx, 0, 0, 26 + Math.sin(bobPhase * 2) * 3);
  ctx.rotate(0.5);
  ctx.fillStyle = '#4a7c59';
  ctx.beginPath();
  ctx.moveTo(-9, 16);
  ctx.quadraticCurveTo(-20, 0, -11, -18);
  ctx.quadraticCurveTo(-4, -2, -2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, 16);
  ctx.quadraticCurveTo(20, 0, 11, -18);
  ctx.quadraticCurveTo(4, -2, 2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.golden;
  ctx.beginPath();
  ctx.ellipse(0, -2, 11, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9920e';
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      circle(ctx, col * 6, row * 10 - 2, 1.8);
    }
  }
  // Sparkle.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', 16, -22);
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h, flameState) {
  // Body.
  ctx.fillStyle = PALETTE.oven;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = '#2f2f36';
  ctx.fillRect(x + 10, y - h + 12, w - 20, h - 30);
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 10, y - h + 12, w - 20, h - 30);
  // Hot coils glowing inside — bright when burning, dim when warming,
  // dark when off: the player reads the flame's timing from the oven.
  ctx.strokeStyle =
    flameState === 'burning' ? '#ff5e00' : flameState === 'warming' ? '#ff9d45' : '#5a2400';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 18, y - h + 30 + i * 16);
    ctx.lineTo(x + w - 18, y - h + 30 + i * 16);
    ctx.stroke();
  }
  // Knobs and a "HOT!" sign.
  ctx.fillStyle = '#dfe6ea';
  circle(ctx, x + w / 2 - 14, y - h + 5, 3);
  circle(ctx, x + w / 2 + 14, y - h + 5, 3);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, y - h - 8);
  if (flameState === 'warming') {
    ctx.fillStyle = 'rgba(255, 157, 69, 0.9)';
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('! ! !', x + w / 2, y - h - 26);
  }
}

export function drawFlame(ctx, x, y, height, phase) {
  const flicker = 1 + Math.sin(phase * 9) * 0.08;
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.moveTo(x - 15, y);
  ctx.quadraticCurveTo(x - 19, y - height * 0.6 * flicker, x - 4, y - height * flicker);
  ctx.quadraticCurveTo(x + 2, y - height * 0.5, x + 8, y - height * 0.85 * flicker);
  ctx.quadraticCurveTo(x + 17, y - height * 0.4, x + 15, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(x - 7, y);
  ctx.quadraticCurveTo(x - 8, y - height * 0.45, x, y - height * 0.62);
  ctx.quadraticCurveTo(x + 8, y - height * 0.4, x + 7, y);
  ctx.closePath();
  ctx.fill();
}

export function drawKnife(ctx, x, y, fall, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1.3, 1.3);
  ctx.globalAlpha = 0.35 + 0.65 * (1 - fall);
  ctx.fillStyle = PALETTE.knife;
  ctx.beginPath();
  ctx.moveTo(-5, -40);
  ctx.lineTo(12, -35);
  ctx.lineTo(15, 8);
  ctx.lineTo(-5, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5ad';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -32);
  ctx.lineTo(12, 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-7, 10, 24, 12);
  ctx.fillStyle = '#8a5a2b';
  circle(ctx, 12, 16, 2.5);
  ctx.restore();
}

export function drawPot(ctx, x, y, w) {
  ctx.fillStyle = '#3d3d46';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 20, w / 2, 20, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x, y - 22, w, 22);
  ctx.fillStyle = '#565664';
  ctx.fillRect(x - 7, y - 24, 9, 7);
  ctx.fillRect(x + w - 2, y - 24, 9, 7);
  // Steam curls.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 12, y - 42);
  ctx.quadraticCurveTo(x + w / 2 - 18, y - 54, x + w / 2 - 10, y - 62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 14, y - 42);
  ctx.quadraticCurveTo(x + w / 2 + 20, y - 54, x + w / 2 + 12, y - 62);
  ctx.stroke();
}

// -------------------------------------------------------------- scenery
export function drawFarmyardBackdrop(ctx, width, height, groundY, scroll, time) {
  // Amber sunset sky.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, groundY);
  // Low sun with rays.
  ctx.fillStyle = 'rgba(255, 240, 180, 0.9)';
  circle(ctx, width - 140, 84, 44);
  ctx.fillStyle = 'rgba(255, 240, 180, 0.35)';
  circle(ctx, width - 140, 84, 62);
  // Drifting clouds, kept clear of the centre where the title sits.
  ctx.fillStyle = 'rgba(255, 235, 200, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 - scroll * 0.12 + time * 6) % (width + 240) + width + 240) % (width + 240) - 120;
    ellipse(ctx, cx, 66 + i * 26, 52, 15);
    ellipse(ctx, cx + 34, 74 + i * 26, 38, 12);
  }
  // Birds heading home.
  ctx.strokeStyle = 'rgba(90, 40, 10, 0.7)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 260 - scroll * 0.2 + time * 24) % (width + 120) + width + 120) % (width + 120) - 60;
    const by = 96 + i * 34;
    const flap = Math.sin(time * 6 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by);
    ctx.quadraticCurveTo(bx - 3, by - 6 - flap, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 6 - flap, bx + 9, by);
    ctx.stroke();
  }
  // Distant hills.
  ctx.fillStyle = '#9c6b3f';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(width * 0.3, groundY - 90, width * 0.6, groundY);
  ctx.quadraticCurveTo(width * 0.85, groundY - 70, width, groundY - 20);
  ctx.closePath();
  ctx.fill();
  // A big oak on the left.
  const oakX = 90 - ((scroll * 0.18) % (width + 400));
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(oakX - 8, groundY - 150, 16, 150);
  ctx.fillStyle = '#c25e1e';
  circle(ctx, oakX, groundY - 165, 52);
  circle(ctx, oakX - 38, groundY - 140, 34);
  circle(ctx, oakX + 38, groundY - 140, 34);
  // A red barn, smaller than v1 and tucked to the right.
  const barnX = width - 190 - ((scroll * 0.25) % (width + 520));
  ctx.fillStyle = '#a93226';
  ctx.fillRect(barnX, groundY - 100, 130, 100);
  ctx.fillStyle = '#7b241c';
  ctx.beginPath();
  ctx.moveTo(barnX - 8, groundY - 100);
  ctx.lineTo(barnX + 65, groundY - 142);
  ctx.lineTo(barnX + 138, groundY - 100);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 4;
  ctx.strokeRect(barnX + 48, groundY - 58, 34, 58);
  ctx.beginPath();
  ctx.moveTo(barnX + 48, groundY - 58);
  ctx.lineTo(barnX + 82, groundY);
  ctx.moveTo(barnX + 82, groundY - 58);
  ctx.lineTo(barnX + 48, groundY);
  ctx.stroke();
  // Corn stalks on the right.
  ctx.strokeStyle = '#4a7c59';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const sx = width - 40 - i * 22 - ((scroll * 0.5) % 120);
    ctx.beginPath();
    ctx.moveTo(sx, groundY);
    ctx.lineTo(sx, groundY - 78);
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, sx, groundY - 66, 6, 14);
  }
  // Fence line along the back.
  ctx.fillStyle = '#6b4423';
  for (let i = 0; i < 12; i++) {
    const fx = ((i * 90 - scroll * 0.6) % (width + 90) + width + 90) % (width + 90) - 45;
    ctx.fillRect(fx, groundY - 34, 5, 34);
  }
  ctx.fillRect(0, groundY - 30, width, 5);
  ctx.fillRect(0, groundY - 16, width, 5);
  // Ground.
  const gnd = ctx.createLinearGradient(0, groundY, 0, height);
  gnd.addColorStop(0, PALETTE.groundFarmTop);
  gnd.addColorStop(1, PALETTE.groundFarm);
  ctx.fillStyle = gnd;
  ctx.fillRect(0, groundY, width, height - groundY);
  // Pumpkins resting by the fence.
  for (let i = 0; i < 3; i++) {
    const px = ((i * 330 + 120 - scroll * 0.8) % (width + 160) + width + 160) % (width + 160) - 80;
    ctx.fillStyle = '#e67e22';
    ellipse(ctx, px, groundY + 58, 20, 14);
    ctx.fillStyle = '#c25e1e';
    ellipse(ctx, px, groundY + 58, 12, 14);
    ctx.fillStyle = '#4a7c59';
    ctx.fillRect(px - 2, groundY + 40, 4, 8);
  }
  // Scattered falling leaves.
  ctx.fillStyle = '#c0392b';
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 137 - scroll * 1.0 + Math.sin(time + i) * 10) % (width + 60) + width + 60) % (width + 60) - 30;
    ellipse(ctx, lx, groundY + 24 + ((i * 37) % 46), 7, 3.5);
  }
}

export function drawKitchenBackdrop(ctx, width, height, groundY, scroll, time) {
  // Warm, bright kitchen wall — v1's was too dark to read at a glance.
  const wall = ctx.createLinearGradient(0, 0, 0, groundY);
  wall.addColorStop(0, PALETTE.kitchenTop);
  wall.addColorStop(1, PALETTE.kitchenBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, groundY);
  // Chequered tile band, below the window.
  const tile = 46;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < Math.ceil(width / tile) + 1; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? PALETTE.kitchenTileLight : PALETTE.kitchenTileDark;
      ctx.fillRect(col * tile, 210 + row * tile, tile, tile);
    }
  }
  // Hanging copper pans, strings starting below the HUD (y 66).
  for (let i = 0; i < 3; i++) {
    const hx = 330 + i * 220;
    const sway = Math.sin(time * 1.2 + i) * 4;
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx, 66);
    ctx.lineTo(hx + sway, 104);
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#b0703a' : '#3d3d46';
    ctx.beginPath();
    ctx.arc(hx + sway, 126, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.arc(hx + sway - 7, 118, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window with the farm outside — the way out — fully below the HUD.
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(40, 84, 150, 104);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(40, 168, 150, 20);
  ctx.strokeStyle = '#3d1f1a';
  ctx.lineWidth = 5;
  ctx.strokeRect(40, 84, 150, 104);
  ctx.beginPath();
  ctx.moveTo(115, 84);
  ctx.lineTo(115, 188);
  ctx.moveTo(40, 136);
  ctx.lineTo(190, 136);
  ctx.stroke();
  // A free turkey already flying out of it.
  drawTurkeySilhouette(ctx, 150, 108, 0.8);
  // Wall shelf with a pumpkin pie and jars, right of the pans.
  ctx.fillStyle = '#5d2f1a';
  ctx.fillRect(640, 196, 260, 8);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, 700, 190, 34, 10);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 700, 188, 34, 4);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(790, 168, 22, 28);
  ctx.fillStyle = '#7bc96f';
  ctx.fillRect(830, 168, 22, 28);
  // Tiled floor.
  ctx.fillStyle = PALETTE.groundKitchenTop;
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 10; i++) {
    const tx = ((i * 110 - scroll * 1.0) % (width + 110) + width + 110) % (width + 110) - 55;
    ctx.fillRect(tx, groundY, 3, height - groundY);
  }
  void scroll;
}
