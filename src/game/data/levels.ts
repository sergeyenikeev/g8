import type { CoinDefinition, HookPoint, LevelDefinition, ObstacleDefinition } from '../types/game';

const obstacleTypes = ['sign', 'pipe', 'antenna', 'drone', 'wire'] as const;

function hookPointsFor(id: number, worldWidth: number): HookPoint[] {
  if (id === 1) {
    return [
      { id: 'h1_1', x: 275, y: 318, radius: 138, type: 'normal' },
      { id: 'h1_2', x: 430, y: 268, radius: 132, type: 'normal' },
      { id: 'h1_3', x: 605, y: 292, radius: 132, type: 'normal' },
      { id: 'h1_4', x: 780, y: 252, radius: 126, type: 'normal' },
      { id: 'h1_5', x: 940, y: 314, radius: 138, type: 'normal' },
    ];
  }

  if (id === 3) {
    return [
      { id: 'h3_1', x: 305, y: 322, radius: 128, type: 'normal' },
      { id: 'h3_2', x: 535, y: 292, radius: 124, type: 'normal' },
      { id: 'h3_3', x: 785, y: 304, radius: 120, type: 'boost' },
      { id: 'h3_4', x: 1040, y: 318, radius: 120, type: 'normal' },
      { id: 'h3_5', x: 1285, y: 288, radius: 118, type: 'normal' },
      { id: 'h3_6', x: 1515, y: 328, radius: 126, type: 'normal' },
    ];
  }

  if (id === 4) {
    return [
      { id: 'h4_1', x: 315, y: 318, radius: 126, type: 'normal' },
      { id: 'h4_2', x: 570, y: 284, radius: 122, type: 'normal' },
      { id: 'h4_3', x: 835, y: 314, radius: 118, type: 'boost' },
      { id: 'h4_4', x: 1095, y: 286, radius: 118, type: 'normal' },
      { id: 'h4_5', x: 1360, y: 320, radius: 118, type: 'normal' },
      { id: 'h4_6', x: 1605, y: 302, radius: 124, type: 'normal' },
    ];
  }

  if (id === 5) {
    return [
      { id: 'h5_1', x: 320, y: 330, radius: 124, type: 'normal' },
      { id: 'h5_2', x: 585, y: 296, radius: 120, type: 'normal' },
      { id: 'h5_3', x: 855, y: 304, radius: 116, type: 'boost' },
      { id: 'h5_4', x: 1120, y: 292, radius: 118, type: 'normal' },
      { id: 'h5_5', x: 1385, y: 322, radius: 118, type: 'normal' },
      { id: 'h5_6', x: 1650, y: 304, radius: 124, type: 'normal' },
    ];
  }

  if (id === 6) {
    return [
      { id: 'h6_1', x: 320, y: 326, radius: 124, type: 'normal' },
      { id: 'h6_2', x: 590, y: 292, radius: 120, type: 'normal' },
      { id: 'h6_3', x: 865, y: 306, radius: 118, type: 'boost' },
      { id: 'h6_4', x: 1140, y: 292, radius: 118, type: 'normal' },
      { id: 'h6_5', x: 1410, y: 322, radius: 118, type: 'normal' },
      { id: 'h6_6', x: 1680, y: 304, radius: 124, type: 'normal' },
    ];
  }

  const count = Math.min(5 + Math.floor(id / 4), 10);
  const spacing = (worldWidth - 520) / count;
  return Array.from({ length: count }, (_, index) => {
    const x = id <= 3 && index === 0 ? 270 + id * 18 : 360 + spacing * index + ((id + index) % 2) * 32;
    const y = id <= 3 && index === 0 ? 315 - id * 15 : 190 + ((id * 29 + index * 47) % 190);
    const type = index % 4 === 2 && id > 2 ? 'boost' : 'normal';
    return {
      id: `h${id}_${index + 1}`,
      x,
      y,
      radius: id <= 3 && index === 0 ? 112 : type === 'boost' ? 70 : 82,
      type,
    };
  });
}

function coinsFor(id: number, hooks: HookPoint[]): CoinDefinition[] {
  if (id === 1) {
    return [
      { id: 'c1_1', x: 250, y: 445, value: 1 },
      { id: 'c1_2', x: 400, y: 430, value: 1 },
      { id: 'c1_3', x: 555, y: 420, value: 1 },
      { id: 'c1_4', x: 710, y: 430, value: 1 },
      { id: 'c1_5', x: 865, y: 445, value: 1 },
    ];
  }

  if (id === 3) {
    return [
      { id: 'c3_1', x: 385, y: 430, value: 1 },
      { id: 'c3_2', x: 640, y: 418, value: 1 },
      { id: 'c3_3', x: 910, y: 430, value: 1 },
      { id: 'c3_4', x: 1185, y: 414, value: 1 },
    ];
  }

  if (id === 4) {
    return [
      { id: 'c4_1', x: 395, y: 432, value: 1 },
      { id: 'c4_2', x: 660, y: 410, value: 1 },
      { id: 'c4_3', x: 930, y: 430, value: 1 },
      { id: 'c4_4', x: 1205, y: 416, value: 1 },
      { id: 'c4_5', x: 1470, y: 428, value: 1 },
    ];
  }

  if (id === 5) {
    return [
      { id: 'c5_1', x: 410, y: 438, value: 1 },
      { id: 'c5_2', x: 690, y: 418, value: 1 },
      { id: 'c5_3', x: 970, y: 430, value: 1 },
      { id: 'c5_4', x: 1240, y: 414, value: 1 },
      { id: 'c5_5', x: 1510, y: 430, value: 1 },
    ];
  }

  if (id === 6) {
    return [
      { id: 'c6_1', x: 420, y: 436, value: 1 },
      { id: 'c6_2', x: 700, y: 416, value: 1 },
      { id: 'c6_3', x: 980, y: 430, value: 1 },
      { id: 'c6_4', x: 1260, y: 414, value: 1 },
      { id: 'c6_5', x: 1535, y: 430, value: 1 },
    ];
  }

  return hooks.slice(0, Math.min(7, 3 + Math.floor(id / 5))).map((hook, index) => ({
    id: `c${id}_${index + 1}`,
    x: hook.x + 80 + (index % 2) * 24,
    y: hook.y + 110 + ((id + index) % 3) * 20,
    value: 1,
  }));
}

function obstaclesFor(id: number, worldWidth: number): ObstacleDefinition[] {
  if (id <= 6) {
    return [];
  }

  const count = id < 4 ? id - 1 : Math.min(7, 2 + Math.floor(id / 5));
  return Array.from({ length: Math.max(0, count) }, (_, index) => {
    const type = obstacleTypes[(id + index) % obstacleTypes.length];
    const baseX = 520 + index * ((worldWidth - 920) / Math.max(1, count));
    const baseY = 410 + ((id * 17 + index * 41) % 120);
    const wide = type === 'wire';
    return {
      id: `o${id}_${index + 1}`,
      type,
      x: baseX,
      y: type === 'drone' ? baseY - 80 : baseY,
      width: wide ? 190 : type === 'sign' ? 120 : 76,
      height: wide ? 16 : type === 'drone' ? 48 : 92,
      damage: type === 'wire' ? 25 : type === 'drone' ? 18 : 10,
      vx: type === 'drone' ? (index % 2 === 0 ? 55 : -55) : 0,
    };
  });
}

function makeLevel(id: number): LevelDefinition {
  const worldWidth = id === 1 ? 1220 : 1550 + id * 88;
  const worldHeight = 720;
  const hookPoints = hookPointsFor(id, worldWidth);
  const difficulty = id <= 3 ? 'tutorial' : id >= 24 ? 'hard' : 'normal';
  const finishWidth = id === 1 ? 250 : id <= 4 ? 220 : id <= 6 ? 205 : id >= 24 ? 132 : 160;
  const finishHeight = id === 1 ? 185 : id <= 6 ? 148 : id >= 24 ? 118 : 132;

  return {
    id,
    titleKey: `level.${id}`,
    start: {
      x: 112,
      y: 455 - Math.min(id * 2, 70),
    },
    finish: {
      x: id === 1 ? worldWidth - 280 : worldWidth - 250,
      y: id === 1 ? 330 : id <= 6 ? 360 : 420 - ((id * 13) % 80),
      width: finishWidth,
      height: finishHeight,
    },
    hookPoints,
    coins: coinsFor(id, hookPoints),
    obstacles: obstaclesFor(id, worldWidth),
    fallY: id === 1 ? 760 : id === 2 ? 725 : id <= 4 ? 735 : id <= 6 ? 728 : 675,
    gravityScale: id === 1 ? 0.48 : id === 2 ? 0.7 : id === 3 ? 0.76 : id === 4 ? 0.84 : id === 5 ? 0.88 : id === 6 ? 0.92 : 1,
    coinCollectRadius: id === 1 ? 82 : id === 2 ? 58 : id <= 4 ? 66 : id <= 6 ? 62 : undefined,
    timeForTwoStars: id === 1 ? 55 : Math.max(22, 48 - Math.floor(id * 0.55)),
    timeForThreeStars: id === 1 ? 40 : Math.max(15, 34 - Math.floor(id * 0.42)),
    difficulty,
    tutorialKey: id <= 3 ? `tutorial.${id}` : id === 7 ? 'tutorial.short' : undefined,
    worldWidth,
    worldHeight,
  };
}

export const LEVELS: LevelDefinition[] = Array.from({ length: 30 }, (_, index) => makeLevel(index + 1));

export function getLevelById(id: number): LevelDefinition {
  const level = LEVELS.find((item) => item.id === id);
  if (!level) {
    return LEVELS[0];
  }
  return level;
}
