import { expect, test, type Page } from '@playwright/test';

async function openGame(page: Page): Promise<void> {
  await page.goto('/?testApi=1&mockSdk=1&mockLang=ru');
  await page.waitForFunction(() => document.body.dataset.krukScene === 'main-menu');
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.resetSave));
  await page.evaluate(() => window.__KRUK_TEST_API__?.resetSave?.());
}

async function waitScene(page: Page, scene: string): Promise<void> {
  await page.waitForFunction((value) => document.body.dataset.krukScene === value, scene);
}

async function clickSkinButton(page: Page, skinId: string): Promise<void> {
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getCourierLayout?.()?.cards.length));
  const card = await page.evaluate((id) => window.__KRUK_TEST_API__?.getCourierLayout?.()?.cards.find((item) => item.id === id), skinId);
  expect(card).toBeTruthy();
  await page.mouse.click(((card?.left ?? 0) + (card?.right ?? 0)) / 2, ((card?.buttonTop ?? 0) + (card?.buttonBottom ?? 0)) / 2);
}

async function clickSkinCardBody(page: Page, skinId: string): Promise<void> {
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getCourierLayout?.()?.cards.length));
  const card = await page.evaluate((id) => window.__KRUK_TEST_API__?.getCourierLayout?.()?.cards.find((item) => item.id === id), skinId);
  expect(card).toBeTruthy();
  await page.mouse.click(((card?.left ?? 0) + (card?.right ?? 0)) / 2, (card?.top ?? 0) + (card?.height ?? 0) * 0.42);
}

test('main flow, save, settings and cosmetic progression', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('canvas')).toBeVisible();

  await page.mouse.click(640, 288);
  await waitScene(page, 'pre-level');
  await page.mouse.click(640, 490);
  await waitScene(page, 'gameplay');
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.completeLevel));
  await page.evaluate(() => window.__KRUK_TEST_API__?.completeLevel?.());
  await waitScene(page, 'result');

  const saveAfterWin = await page.evaluate(() => window.__KRUK_TEST_API__?.getSave?.());
  expect(JSON.stringify(saveAfterWin)).toContain('"2":{"unlocked":true');

  await page.mouse.click(640, 518);
  await waitScene(page, 'pre-level');
  await page.goto('/?testApi=1&mockSdk=1&mockLang=ru');
  await waitScene(page, 'main-menu');

  await page.mouse.click(640, 492);
  await waitScene(page, 'settings');
  await page.mouse.click(640, 256);
  await page.waitForFunction(() => JSON.stringify(window.__KRUK_TEST_API__?.getSave?.()).includes('"music":false'));
  await page.reload();
  await waitScene(page, 'main-menu');
  const saveAfterSettings = await page.evaluate(() => window.__KRUK_TEST_API__?.getSave?.());
  expect(JSON.stringify(saveAfterSettings)).toContain('"music":false');

  await page.evaluate(() => window.__KRUK_TEST_API__?.grantCoins?.(500));
  await page.mouse.click(640, 424);
  await waitScene(page, 'courier');
  await clickSkinButton(page, 'courier_mint');
  await page.waitForFunction(() => JSON.stringify(window.__KRUK_TEST_API__?.getSave?.()).includes('"selectedCourier":"courier_mint"'));
  await page.reload();
  await waitScene(page, 'main-menu');
  const saveAfterSkin = await page.evaluate(() => window.__KRUK_TEST_API__?.getSave?.());
  expect(JSON.stringify(saveAfterSkin)).toContain('"selectedCourier":"courier_mint"');
});

test('button hit areas respond near edges and on card bodies', async ({ page }) => {
  await openGame(page);
  await page.mouse.click(470, 288);
  await waitScene(page, 'pre-level');
  await page.goto('/?testApi=1&mockSdk=1&mockLang=ru');
  await waitScene(page, 'main-menu');
  await page.mouse.click(640, 492);
  await waitScene(page, 'settings');
  await page.mouse.click(640, 256);
  await page.waitForFunction(() => JSON.stringify(window.__KRUK_TEST_API__?.getSave?.()).includes('"music":false'));
  await page.goto('/?testApi=1&mockSdk=1&mockLang=ru');
  await waitScene(page, 'main-menu');
  await page.evaluate(() => window.__KRUK_TEST_API__?.grantCoins?.(500));
  await page.mouse.click(640, 424);
  await waitScene(page, 'courier');
  await clickSkinCardBody(page, 'courier_mint');
  await page.waitForFunction(() => JSON.stringify(window.__KRUK_TEST_API__?.getSave?.()).includes('"selectedCourier":"courier_mint"'));
});

test('main menu reflows on resize without slogan overlap', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 540 });
  await openGame(page);
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getMenuLayout));
  let layout = await page.evaluate(() => window.__KRUK_TEST_API__?.getMenuLayout?.());
  expect(layout?.playTop).toBeGreaterThan((layout?.sloganBottom ?? 0) + 18);

  await page.setViewportSize({ width: 1920, height: 540 });
  await page.waitForFunction(() => document.body.dataset.krukScene === 'main-menu');
  await page.waitForTimeout(160);
  layout = await page.evaluate(() => window.__KRUK_TEST_API__?.getMenuLayout?.());
  expect(layout?.playTop).toBeGreaterThan((layout?.sloganBottom ?? 0) + 18);
  expect(layout?.height).toBe(540);
});

test('keyboard shortcuts trigger primary and back actions', async ({ page }) => {
  await openGame(page);

  await page.keyboard.press('Space');
  await waitScene(page, 'pre-level');
  await page.keyboard.press('Escape');
  await waitScene(page, 'level-select');
  await page.keyboard.press('Escape');
  await waitScene(page, 'main-menu');

  await page.keyboard.press('Enter');
  await waitScene(page, 'pre-level');
  await page.keyboard.press('Space');
  await waitScene(page, 'gameplay');
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.completeLevel));
  await page.evaluate(() => window.__KRUK_TEST_API__?.completeLevel?.());
  await waitScene(page, 'result');
  await page.keyboard.press('Space');
  await waitScene(page, 'pre-level');
  await page.keyboard.press('Space');
  await waitScene(page, 'gameplay');

  await page.evaluate(() => window.__KRUK_TEST_API__?.failLevel?.());
  await waitScene(page, 'fail');
  await page.keyboard.press('Enter');
  await waitScene(page, 'gameplay');
  await page.evaluate(() => window.__KRUK_TEST_API__?.failLevel?.());
  await waitScene(page, 'fail');
  await page.keyboard.press('Escape');
  await waitScene(page, 'main-menu');

  await page.mouse.click(640, 356);
  await waitScene(page, 'level-select');
  await page.keyboard.press('Escape');
  await waitScene(page, 'main-menu');

  await page.mouse.click(640, 424);
  await waitScene(page, 'courier');
  await page.keyboard.press('Escape');
  await waitScene(page, 'main-menu');

  await page.mouse.click(640, 492);
  await waitScene(page, 'settings');
  await page.keyboard.press('Escape');
  await waitScene(page, 'main-menu');
});

test('courier screen keeps skin cards readable on compact desktop', async ({ page }) => {
  await page.setViewportSize({ width: 837, height: 628 });
  await openGame(page);
  await page.evaluate(() => window.__KRUK_TEST_API__?.grantCoins?.(500));
  await page.mouse.click(418, 424);
  await waitScene(page, 'courier');
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getCourierLayout));

  const layout = await page.evaluate(() => window.__KRUK_TEST_API__?.getCourierLayout?.());
  expect(layout?.width).toBe(837);
  expect(layout?.height).toBe(628);
  expect(layout?.activeKind).toBe('courier');
  expect(layout?.cards).toHaveLength(8);
  for (const card of layout?.cards ?? []) {
    expect(card.width).toBeGreaterThanOrEqual(145);
    expect(card.bottom).toBeLessThanOrEqual((layout?.height ?? 0) - 24);
    expect(card.imageBottom).toBeLessThanOrEqual(card.titleTop - 4);
    expect(card.titleBottom).toBeLessThanOrEqual(card.buttonTop - 4);
  }
});

test('pause, restart, fail screen and visible text safety', async ({ page }) => {
  await openGame(page);
  await page.mouse.click(640, 288);
  await waitScene(page, 'pre-level');
  await page.mouse.click(640, 490);
  await waitScene(page, 'gameplay');
  await page.keyboard.press('Escape');
  await waitScene(page, 'pause');
  await page.mouse.click(640, 318);
  await waitScene(page, 'gameplay');
  await page.evaluate(() => window.__KRUK_TEST_API__?.failLevel?.());
  await waitScene(page, 'fail');

  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toMatch(/\b(Play|Start|Reward|Debug|Error)\b/i);
});

test('first level hook input attaches instead of immediate fall', async ({ page }) => {
  await openGame(page);
  await page.mouse.click(640, 288);
  await waitScene(page, 'pre-level');
  await page.mouse.click(640, 490);
  await waitScene(page, 'gameplay');
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getGameplayDebug));
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getGameplayDebug?.()?.hookTargetId));
  const beforeHook = await page.evaluate(() => window.__KRUK_TEST_API__?.getGameplayDebug?.());
  expect(beforeHook?.hookTargetId).toBe('h1_1');
  await page.mouse.move(640, 360);
  await page.mouse.down();
  await page.waitForFunction(() => window.__KRUK_TEST_API__?.getGameplayDebug?.()?.hookActive === true);
  const debug = await page.evaluate(() => window.__KRUK_TEST_API__?.getGameplayDebug?.());
  expect(debug?.hookActive).toBe(true);
  expect(debug?.playerY).toBeLessThan(675);
  await page.mouse.up();
});

test('gameplay camera scale follows viewport size changes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openGame(page);
  await page.mouse.click(640, 288);
  await waitScene(page, 'pre-level');
  await page.mouse.click(640, 490);
  await waitScene(page, 'gameplay');
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.getGameplayDebug));

  const standard = await page.evaluate(() => window.__KRUK_TEST_API__?.getGameplayDebug?.());
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.waitForFunction(() => window.__KRUK_TEST_API__?.getGameplayDebug?.()?.width === 1600);
  const large = await page.evaluate(() => window.__KRUK_TEST_API__?.getGameplayDebug?.());
  await page.setViewportSize({ width: 960, height: 540 });
  await page.waitForFunction(() => window.__KRUK_TEST_API__?.getGameplayDebug?.()?.width === 960);
  const compact = await page.evaluate(() => window.__KRUK_TEST_API__?.getGameplayDebug?.());

  expect(large?.cameraZoom ?? 0).toBeGreaterThan(standard?.cameraZoom ?? 0);
  expect(compact?.cameraZoom ?? 0).toBeLessThan(standard?.cameraZoom ?? 0);
});

test('target viewports keep canvas visible without page scroll', async ({ page }) => {
  const sizes = [
    [960, 540],
    [1280, 720],
    [1920, 1080],
    [3840, 2160],
  ] as const;

  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await openGame(page);
    const metrics = await page.evaluate(() => ({
      canvas: document.querySelector('canvas')?.getBoundingClientRect().toJSON(),
      scrollW: document.documentElement.scrollWidth,
      scrollH: document.documentElement.scrollHeight,
      innerW: window.innerWidth,
      innerH: window.innerHeight,
    }));
    expect(metrics.canvas?.width).toBeGreaterThan(100);
    expect(metrics.canvas?.height).toBeGreaterThan(100);
    expect(metrics.scrollW).toBeLessThanOrEqual(metrics.innerW);
    expect(metrics.scrollH).toBeLessThanOrEqual(metrics.innerH);
  }
});

test('startup fallback is friendly and non technical', async ({ page }) => {
  await page.addInitScript(() => {
    window.__KRUK_FORCE_STARTUP_ERROR__ = true;
  });
  await page.goto('/?mockSdk=1');
  await expect(page.locator('body')).toContainText('Не удалось запустить игру. Обновите страницу или попробуйте позже.');
  await expect(page.locator('body')).not.toContainText('Error:');
});
