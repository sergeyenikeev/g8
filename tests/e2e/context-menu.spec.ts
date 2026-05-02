import { expect, test } from '@playwright/test';

test('context menu is prevented on document, body and canvas', async ({ page }) => {
  await page.goto('/?testApi=1&mockSdk=1&mockLang=ru');
  await page.waitForFunction(() => document.body.dataset.krukScene === 'main-menu');

  const result = await page.evaluate(() => {
    const makeEvent = () => new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
    const documentEvent = makeEvent();
    const bodyEvent = makeEvent();
    const canvasEvent = makeEvent();
    const documentPrevented = !document.dispatchEvent(documentEvent) || documentEvent.defaultPrevented;
    const bodyPrevented = !document.body.dispatchEvent(bodyEvent) || bodyEvent.defaultPrevented;
    const canvas = document.querySelector('canvas');
    const canvasPrevented = canvas ? !canvas.dispatchEvent(canvasEvent) || canvasEvent.defaultPrevented : false;
    return { documentPrevented, bodyPrevented, canvasPrevented };
  });

  expect(result.documentPrevented).toBe(true);
  expect(result.bodyPrevented).toBe(true);
  expect(result.canvasPrevented).toBe(true);
});
