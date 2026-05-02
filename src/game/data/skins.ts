import type { SkinDefinition } from '../types/game';

export const COURIER_SKINS: SkinDefinition[] = [
  { id: 'courier_default', kind: 'courier', titleKey: 'skins.courier_default', assetKey: 'courier_default', price: 0, defaultOwned: true },
  { id: 'courier_mint', kind: 'courier', titleKey: 'skins.courier_mint', assetKey: 'courier_mint', price: 90 },
  { id: 'courier_sun', kind: 'courier', titleKey: 'skins.courier_sun', assetKey: 'courier_sun', price: 120 },
  { id: 'courier_night', kind: 'courier', titleKey: 'skins.courier_night', assetKey: 'courier_night', price: 160 },
  { id: 'courier_ruby', kind: 'courier', titleKey: 'skins.courier_ruby', assetKey: 'courier_ruby', price: 210 },
  { id: 'courier_sky', kind: 'courier', titleKey: 'skins.courier_sky', assetKey: 'courier_sky', price: 260 },
  { id: 'courier_lime', kind: 'courier', titleKey: 'skins.courier_lime', assetKey: 'courier_lime', price: 310 },
  { id: 'courier_violet', kind: 'courier', titleKey: 'skins.courier_violet', assetKey: 'courier_violet', price: 360 },
];

export const HOOK_SKINS: SkinDefinition[] = [
  { id: 'hook_default', kind: 'hook', titleKey: 'skins.hook_default', assetKey: 'hook_default', price: 0, defaultOwned: true },
  { id: 'hook_copper', kind: 'hook', titleKey: 'skins.hook_copper', assetKey: 'hook_copper', price: 110 },
  { id: 'hook_ice', kind: 'hook', titleKey: 'skins.hook_ice', assetKey: 'hook_ice', price: 180 },
  { id: 'hook_lime', kind: 'hook', titleKey: 'skins.hook_lime', assetKey: 'hook_lime', price: 240 },
];

export const PACKAGE_SKINS: SkinDefinition[] = [
  { id: 'package_default', kind: 'package', titleKey: 'skins.package_default', assetKey: 'package_default', price: 0, defaultOwned: true },
  { id: 'package_blue', kind: 'package', titleKey: 'skins.package_blue', assetKey: 'package_blue', price: 100 },
  { id: 'package_green', kind: 'package', titleKey: 'skins.package_green', assetKey: 'package_green', price: 170 },
  { id: 'package_pink', kind: 'package', titleKey: 'skins.package_pink', assetKey: 'package_pink', price: 230 },
];

export const ALL_SKINS = [...COURIER_SKINS, ...HOOK_SKINS, ...PACKAGE_SKINS];
