// Gobble Run v2 — tuning, palette and stage data. One job: every number
// the rest of the game reads, in one place.
//
// v2 retune (from a headless bot playtest of v1: a competent bot escaped
// 1/20 runs and died on ovens 47 times out of 59 stumbles):
//   - run shortened 1200 m -> 900 m, stage 2 starts at 450 m
//   - farmer closes slower, a stumble costs less gap, corn pays more gap
//   - oven flame now telegraphs (warm-up glow before it burns) and its
//     hitbox matches the drawn flame, so jumping it is skill, not lottery

export const VIEW = { width: 960, height: 540, groundY: 452 };

export const PALETTE = {
  skyTop: '#f9c34d',
  skyBottom: '#f96d1e',
  kitchenTop: '#b85c3a',
  kitchenBottom: '#6e2f22',
  kitchenTileLight: 'rgba(255, 226, 178, 0.28)',
  kitchenTileDark: 'rgba(120, 50, 30, 0.22)',
  groundFarm: '#7a5230',
  groundFarmTop: '#b0824e',
  groundKitchen: '#6b4232',
  groundKitchenTop: '#9c6b4e',
  hudPanel: 'rgba(46, 24, 10, 0.82)',
  hudText: '#ffe9b0',
  hudAccent: '#ffb347',
  turkeyBody: '#8b5a2b',
  turkeyBelly: '#c98d4b',
  turkeyFeather: '#6b4423',
  turkeyHead: '#d97b4f',
  turkeyWattle: '#c0392b',
  turkeyBeak: '#f39c12',
  farmerShirt: '#4a7c59',
  farmerOveralls: '#3b5998',
  farmerSkin: '#e8b88a',
  farmerHat: '#8b5a2b',
  corn: '#ffd94d',
  golden: '#ffe27a',
  knife: '#e8eef2',
  knifeHandle: '#5d4037',
  oven: '#4a4a52',
  flame: '#ff7b00',
};

export const PLAYER = {
  x: 220,
  width: 64,
  height: 78, // drawn bigger than v1 (62) so the hero reads at a glance
  jumpVelocity: -860,
  gravity: 1650,
  duckHeight: 44,
  dashSpeed: 340,
  dashTime: 0.3,
  dashCooldown: 1.0,
  invulnerableTime: 1.4,
};

export const FARMER = {
  width: 58,
  height: 118, // drawn bigger than v1 (96): the pursuer must read at a glance
  // Gap is measured in pixels behind the turkey. 0 = caught.
  startGap: 230,
  maxGap: 340,
  chaseGain: 12, // px per second the gap closes while the turkey runs clean
  stumbleCost: 40, // px lost per stumble
  cornGain: 8, // px regained per corn cob
  goldenGain: 16, // px regained per golden cob
  hideGain: 60, // px regained by a successful hide
  searchTime: 1.8, // seconds the farmer stands searching while the turkey hides
  lungeRange: 95, // inside this gap the farmer lunges and the turkey must dash
};

export const RUN = {
  baseSpeed: 270,
  speedPerMetre: 0.15,
  maxSpeed: 520,
  escapeDistance: 900, // metres: reach this and the turkey is free
  stageTwoAt: 450, // metres: the farmyard ends and the kitchen begins
  lives: 3,
};

// Spawn pacing per stage: [minGapSeconds, maxGapSeconds] between obstacles.
export const STAGES = [
  {
    key: 'farmyard',
    name: 'STAGE 1 — THE FARMYARD',
    hint: 'Jump the fences, duck the hay, grab the corn!',
    spawnGap: [1.0, 1.6],
    kinds: ['fence', 'hay', 'puddle', 'corn', 'cornRow', 'goldenArc'],
  },
  {
    key: 'kitchen',
    name: 'STAGE 2 — THE KITCHEN',
    hint: 'The oven is lit and the knives are falling — run!',
    spawnGap: [0.8, 1.25],
    kinds: ['oven', 'knife', 'pot', 'corn', 'cornRow', 'goldenArc', 'hay'],
  },
];

export const SCORE = {
  perMetre: 1,
  corn: 25,
  golden: 60,
  hide: 40,
  nearMiss: 15,
  stageClear: 500,
  escape: 1000,
};
