// Deterministic screenshot states for Gobble Run v2. One job: read ?shot=
// from the URL and pose the game in a fixed, seeded state — title, a
// farmyard chase, the kitchen, or the escaped end screen — so the
// screenshots are real renders of the game's own code, repeatable exactly.
//
// v2 posing fixes (each is a v1 screenshot defect):
//   - farm: corn sits in a low arc at the turkey's feet, never floating
//     above the barn roof; the turkey jumps a fence with the farmer close
//     behind and a rectangular hay bale ahead.
//   - kitchen: the oven burns, a knife falls with its warning, a pot
//     steams, and the window sits fully below the HUD.
//   - end: the escaped panel shows the run's stats, including golden
//     corn and near-misses.

import { makeRng } from './random.js';
import { createWorld, updateWorld } from './world.js';
import { RUN, VIEW } from './config.js';

export function shotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || '1') || 1;
  return { shot, seed };
}

// Advance the world a fixed number of steps with a fixed timestep, so the
// posed frame does not depend on wall-clock time or frame rate.
function simulate(game, steps) {
  const events = [];
  for (let i = 0; i < steps; i++) {
    updateWorld(game.world, game.turkey, 1 / 60, events);
    // Drain events without side effects that need sound or lives.
    events.length = 0;
    game.runPhase += 1 / 60;
  }
}

function freshTurkey() {
  return {
    x: 220,
    y: VIEW.groundY,
    vy: 0,
    onGround: true,
    ducking: false,
    hiding: false,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    invulnerable: 0,
  };
}

export function applyShot(game, shot, seed) {
  const rng = makeRng(seed);
  game.rng = rng;
  game.time = 0;

  if (shot === 'start') {
    game.state = 'title';
    game.world = createWorld(rng);
    game.turkey = freshTurkey();
    game.lives = RUN.lives;
    return true;
  }

  if (shot === 'farm') {
    game.state = 'playing';
    game.world = createWorld(rng);
    game.turkey = freshTurkey();
    game.lives = RUN.lives;
    // A lively mid-chase frame: fences and corn ahead, farmer closing in.
    simulate(game, 60 * 7);
    // Set the distance so the barn sits at the right edge of the frame:
    // the posed fence ahead of the turkey must not hide behind it.
    game.world.distance = 228;
    game.world.farmer.gap = 118;
    game.turkey.y = VIEW.groundY - 60; // caught mid-jump over a fence
    game.turkey.onGround = false;
    // Pose a fence ahead of the jump and a hay bale further on, so the
    // shot shows what the turkey is jumping and what it can hide behind.
    game.world.obstacles = game.world.obstacles.filter((ob) => ob.x < 260 || ob.x > 900);
    game.world.obstacles.push({ kind: 'fence', x: 420, w: 56, h: 52, passed: false });
    game.world.obstacles.push({ kind: 'hay', x: 640, w: 84, h: 62, passed: false, hideSpot: true });
    game.world.obstacles.push({ kind: 'puddle', x: 800, w: 110, h: 12, passed: false, slow: true });
    // Corn in a low arc at the turkey's feet — never floating in the sky.
    game.world.pickups = game.world.pickups.filter((pk) => pk.x < 240 || pk.x > 900);
    for (let i = 0; i < 3; i++) {
      game.world.pickups.push({ kind: 'corn', x: 300 + i * 54, y: 398, taken: false });
    }
    game.world.pickups.push({ kind: 'golden', x: 520, y: 330, taken: false });
    return true;
  }

  if (shot === 'kitchen') {
    game.state = 'playing';
    game.world = createWorld(rng);
    game.turkey = freshTurkey();
    game.lives = 2;
    // Drive the run into stage 2, then pose it among ovens and knives.
    game.world.distance = 470;
    simulate(game, 60 * 6);
    game.world.distance = Math.max(game.world.distance, 640);
    game.world.farmer.gap = 104;
    game.turkey.y = VIEW.groundY;
    game.turkey.onGround = true;
    // Pose the kitchen's own dangers: a flaming oven, a falling knife and
    // a steaming pot, so the shot shows stage 2 at its most dangerous.
    game.world.obstacles = game.world.obstacles.filter((ob) => ob.x < 260 || ob.x > 900);
    game.world.obstacles.push({ kind: 'pot', x: 360, w: 78, h: 40, passed: false });
    game.world.obstacles.push({
      kind: 'oven', x: 540, w: 100, h: 108, passed: false,
      flameState: 'burning', flameTimer: 0.9, flameTime: 0.4,
    });
    game.world.obstacles.push({
      kind: 'knife', x: 740, w: 30, h: 58, passed: false,
      fall: 0.75, falling: true, warnTimer: 0,
    });
    game.world.pickups.push({ kind: 'corn', x: 300, y: 398, taken: false });
    return true;
  }

  if (shot === 'end') {
    game.state = 'end';
    game.world = createWorld(rng);
    game.turkey = freshTurkey();
    game.lives = 2;
    game.world.distance = RUN.escapeDistance;
    game.world.score = 3120;
    game.world.corn = 16;
    game.world.golden = 3;
    game.world.nearMisses = 5;
    game.world.hides = 2;
    game.end = { kind: 'escaped' };
    game.best = 3120;
    game.newBest = true;
    return true;
  }

  return false;
}
