export const GAME_CONFIG = {
  CANVAS_WIDTH: 480,
  CANVAS_HEIGHT: 640,
  GROUND_HEIGHT: 80,

  // Fixed-timestep simulation parameters (seconds)
  FIXED_DT: 1 / 60,
  MAX_FRAME_DT: 0.05,
  MAX_SUBSTEPS: 5,

  // Physical kinematics (px/s and px/s^2)
  // Apex height h = v0^2 / (2g) = 330^2 / (2 * 920) ≈ 59.2 px, apex time ≈ 0.36 s
  GRAVITY: 920,
  JUMP_VELOCITY: -330,
  MAX_FALL_SPEED: 540,
  AIR_DRAG: 0.00035,

  // Courier physical geometry & hitbox forgiveness
  BIRD_START_X: 112,
  BIRD_RADIUS: 16,
  HITBOX_INSET: 2.5,

  // Pitch & squash-stretch spring dynamics
  PITCH_UP_RAD: -0.44, // ~ -25 deg
  PITCH_MAX_DOWN_RAD: 1.45, // ~ +83 deg
  PITCH_RISE_RATE: 18,
  PITCH_FALL_RATE: 4.8,
  PITCH_FALL_THRESHOLD: 135, // px/s downward before nosing down
  SQUASH_STIFFNESS: 240,
  SQUASH_DAMPING: 18,

  // Impact juice & revive fairness
  HITSTOP_SEC: 0.055,
  REVIVE_INVULN_SEC: 1.5,
  REVIVE_CLEARANCE_PX: 160,

  // Sky-pylon geometry
  PIPE_WIDTH: 72,
  PIPE_LIP_OVERHANG: 4,
  PIPE_LIP_HEIGHT: 24,
  PIPE_MIN_HEIGHT: 64,
  PIPE_INITIAL_LEAD_PX: 130,

  DIFFICULTIES: {
    beginner: {
      name: 'Beginner',
      pipeSpeed: 105, // px/s
      pipeGap: 186,
      pipeSpacing: 235,
      maxGapDelta: 130,
    },
    normal: {
      name: 'Normal',
      pipeSpeed: 138, // px/s
      pipeGap: 150,
      pipeSpacing: 224,
      maxGapDelta: 155,
    },
    hard: {
      name: 'Hard',
      pipeSpeed: 178, // px/s
      pipeGap: 124,
      pipeSpacing: 215,
      maxGapDelta: 165,
    },
  },

  COIN_SPAWN_CHANCE: 0.55,
  COIN_RADIUS: 9,

  COMBO: {
    WINDOW_MS: 2100,
    MULTIPLIERS: [1, 1.5, 2, 3],
    COIN_BONUS: [0, 1, 2, 3],
  },

  CONTINUE_COUNTDOWN_SEC: 5,
  CONTINUE_COIN_COST: 0,
  MAX_CONTINUES: 1,

  COIN_BUNDLES: [
    { id: 'starter_pack', name: 'Starter Pack', coins: 100, price: '$0.99', rawPrice: 0.99, badge: 'Value' },
    { id: 'value_pack', name: 'Value Pack', coins: 500, price: '$2.99', rawPrice: 2.99, badge: 'Popular' },
    { id: 'mega_pack', name: 'Mega Pack', coins: 1500, price: '$6.99', rawPrice: 6.99, badge: 'Best Value' },
  ],

  SKINS: [
    {
      id: 'azure',
      name: 'Azure Swift',
      color: '#14b8a6',
      accent: '#0f766e',
      belly: '#e6fffa',
      scarf: '#fb7185',
      outline: '#0b2f35',
      cost: 0,
      unlocked: true,
      desc: 'Nimble courier with a coral scarf.',
    },
    {
      id: 'crimson',
      name: 'Crimson Kite',
      color: '#f43f5e',
      accent: '#9f1239',
      belly: '#ffe4e6',
      scarf: '#fde047',
      outline: '#3b0917',
      fierceBrow: true,
      cost: 50,
      unlocked: false,
      desc: 'Built for fierce high-altitude runs.',
    },
    {
      id: 'cobalt',
      name: 'Storm Gull',
      color: '#3b82f6',
      accent: '#1d4ed8',
      belly: '#dbeafe',
      scarf: '#38bdf8',
      outline: '#0d1b44',
      cost: 100,
      unlocked: false,
      desc: 'Slices effortlessly through crosswinds.',
    },
    {
      id: 'coral',
      name: 'Sunset Finch',
      color: '#fb923c',
      accent: '#c2410c',
      belly: '#ffedd5',
      scarf: '#a78bfa',
      outline: '#3d1607',
      cost: 180,
      unlocked: false,
      desc: 'Warm amber wings against dusk skies.',
    },
    {
      id: 'obsidian',
      name: 'Night Falcon',
      color: '#334155',
      accent: '#0f172a',
      belly: '#64748b',
      scarf: '#38bdf8',
      outline: '#020617',
      hasShadowTrail: true,
      visorColor: '#38bdf8',
      cost: 250,
      unlocked: false,
      desc: 'Stealth glider with neon visor optics.',
    },
    {
      id: 'volt',
      name: 'Tempest Bolt',
      color: '#a3e635',
      accent: '#4d7c0f',
      belly: '#ecfccb',
      scarf: '#22d3ee',
      outline: '#1a2e05',
      hasElectric: true,
      cost: 350,
      unlocked: false,
      desc: 'Crackles with static storm energy!',
    },
    {
      id: 'gilded',
      name: 'Solar Monarch',
      color: '#f59e0b',
      accent: '#b45309',
      belly: '#fef3c7',
      scarf: '#ef4444',
      outline: '#451a03',
      hasCrown: true,
      cost: 400,
      unlocked: false,
      desc: 'Crowned emblem of the sky-lanes.',
    },
    {
      id: 'prism',
      name: 'Aurora Prism',
      color: '#ffffff',
      accent: '#22d3ee',
      belly: '#ffffff',
      scarf: '#f472b6',
      outline: '#1e1b4b',
      hasTrail: true,
      cost: 600,
      unlocked: false,
      desc: 'Trails shimmering northern lights!',
    },
  ],

  THEMES: {
    day: {
      name: 'Sunlit Citadel',
      sky: ['#38bdf8', '#e0f2fe'],
      ground: '#d6d3d1',
      groundAccent: '#0d9488',
      pipe: '#475569',
      pipeHighlight: '#94a3b8',
      pipeLip: '#0f766e',
      pipeCore: '#5eead4',
      pipeOutline: '#0f172a',
      elements: 'clouds',
    },
    night: {
      name: 'Midnight Skyline',
      sky: ['#090d24', '#1e293b'],
      ground: '#0f172a',
      groundAccent: '#38bdf8',
      pipe: '#1e3a5f',
      pipeHighlight: '#3b82f6',
      pipeLip: '#0c4a6e',
      pipeCore: '#7dd3fc',
      pipeOutline: '#020617',
      elements: 'stars',
    },
    space: {
      name: 'Deep Nebula',
      sky: ['#05001c', '#2e1065', '#831843'],
      ground: '#1e1b4b',
      groundAccent: '#e879f9',
      pipe: '#4c1d95',
      pipeHighlight: '#a855f7',
      pipeLip: '#3b0764',
      pipeCore: '#f0abfc',
      pipeOutline: '#090018',
      elements: 'asteroids',
    },
    forest: {
      name: 'Autumn Pines',
      sky: ['#c2410c', '#fdba74'],
      ground: '#44281d',
      groundAccent: '#b45309',
      pipe: '#5c3a21',
      pipeHighlight: '#9a6b48',
      pipeLip: '#361f11',
      pipeCore: '#fde68a',
      pipeOutline: '#1c0f08',
      elements: 'leaves',
    },
  },

  ACHIEVEMENTS: [
    { id: 'first_flight', name: 'First Flight', desc: 'Score 5 points', target: 5, reward: 20, completed: false },
    { id: 'bronze_medal', name: 'Bronze Wing', desc: 'Score 15 points', target: 15, reward: 50, completed: false },
    { id: 'silver_medal', name: 'Silver Wing', desc: 'Score 35 points', target: 35, reward: 100, completed: false },
    { id: 'gold_medal', name: 'Gold Wing', desc: 'Score 75 points', target: 75, reward: 200, completed: false },
    { id: 'centurion', name: 'Sky Centurion', desc: 'Score 100 points', target: 100, reward: 500, completed: false },
    { id: 'legend', name: 'Horizon Legend', desc: 'Score 200 points', target: 200, reward: 1000, completed: false },
    { id: 'collector', name: 'Token Hunter', desc: 'Collect 100 total coins', target: 100, type: 'coins', reward: 150, completed: false },
    { id: 'rich_courier', name: 'Sky Baron', desc: 'Collect 500 total coins', target: 500, type: 'coins', reward: 400, completed: false },
    { id: 'combo_king', name: 'Combo Ace', desc: 'Reach a 3x combo', target: 3, type: 'combo', reward: 75, completed: false },
    { id: 'veteran', name: 'Veteran Pilot', desc: 'Play 50 total games', target: 50, type: 'games', reward: 250, completed: false },
  ],

  DAILY_REWARD_AMOUNT: 30,
  LEADERBOARD_MAX_ENTRIES: 10,
};
