export type Vector2 = {
  x: number;
  y: number;
};

export type HookPointType = 'normal' | 'boost';

export type HookPoint = Vector2 & {
  id: string;
  radius: number;
  type: HookPointType;
};

export type CoinDefinition = Vector2 & {
  id: string;
  value: number;
};

export type ObstacleType = 'wall' | 'building' | 'drone' | 'wire' | 'sign' | 'pipe' | 'antenna';

export type ObstacleDefinition = Vector2 & {
  id: string;
  type: ObstacleType;
  width: number;
  height: number;
  damage: number;
  vx?: number;
  vy?: number;
};

export type Rect = Vector2 & {
  width: number;
  height: number;
};

export type LevelDifficulty = 'tutorial' | 'normal' | 'hard';

export type LevelDefinition = {
  id: number;
  titleKey: string;
  start: Vector2;
  finish: Rect;
  hookPoints: HookPoint[];
  coins: CoinDefinition[];
  obstacles: ObstacleDefinition[];
  fallY: number;
  gravityScale?: number;
  coinCollectRadius?: number;
  timeForTwoStars: number;
  timeForThreeStars: number;
  difficulty: LevelDifficulty;
  tutorialKey?: string;
  worldWidth: number;
  worldHeight: number;
};

export type CourierSkinId =
  | 'courier_default'
  | 'courier_mint'
  | 'courier_sun'
  | 'courier_night'
  | 'courier_ruby'
  | 'courier_sky'
  | 'courier_lime'
  | 'courier_violet';

export type HookSkinId = 'hook_default' | 'hook_copper' | 'hook_ice' | 'hook_lime';

export type PackageSkinId = 'package_default' | 'package_blue' | 'package_green' | 'package_pink';

export type SkinKind = 'courier' | 'hook' | 'package';

export type SkinId = CourierSkinId | HookSkinId | PackageSkinId;

export type SkinDefinition = {
  id: SkinId;
  kind: SkinKind;
  titleKey: string;
  assetKey: string;
  price: number;
  defaultOwned?: boolean;
};

export type LevelProgress = {
  unlocked: boolean;
  stars: number;
  bestTime: number | null;
  bestIntegrity: number;
  collectedCoinIds: string[];
};

export type SaveData = {
  saveVersion: number;
  createdAt: number;
  updatedAt: number;
  currentLevel: number;
  unlockedLevel: number;
  levels: Record<string, LevelProgress>;
  coins: number;
  skins: {
    owned: SkinId[];
    selectedCourier: CourierSkinId;
    selectedHook: HookSkinId;
    selectedPackage: PackageSkinId;
  };
  settings: {
    music: boolean;
    sfx: boolean;
    quality: 'standard' | 'high';
  };
  tutorialCompleted: boolean;
};

export type GameplayResult = {
  levelId: number;
  success: boolean;
  reason?: 'fall' | 'broken' | 'time';
  elapsedSeconds: number;
  integrity: number;
  collectedCoins: number;
  collectedCoinIds: string[];
  stars: number;
  awardedCoins: number;
  newRecord: boolean;
};

export type PlayerState = {
  position: Vector2;
  velocity: Vector2;
  radius: number;
  integrity: number;
  grounded: boolean;
  collisionCooldown?: number;
};

export type HookState = {
  active: boolean;
  point: HookPoint | null;
  ropeLength: number;
};

export type SimulationState = {
  player: PlayerState;
  hook: HookState;
  elapsedSeconds: number;
  collectedCoinIds: Set<string>;
  finished: boolean;
  failedReason: GameplayResult['reason'] | null;
};

export type LayoutSafeArea = {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  fontMain: number;
  fontSecondary: number;
  buttonHeight: number;
};
