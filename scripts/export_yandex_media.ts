import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer as createNetServer } from 'node:net';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from '@playwright/test';
import { createServer as createViteServer, type ViteDevServer } from 'vite';

const root = process.cwd();
const outDir = join(root, 'release', 'yandex-media');
const imageDir = join(root, 'public', 'assets', 'images');
const screenshotSize = { width: 1920, height: 1080 };

type ImageSpec = {
  name: string;
  source: string;
  width: number;
  height: number;
  fit: 'cover' | 'contain';
};

const imageSpecs: ImageSpec[] = [
  { name: 'icon_512.png', source: 'icon.svg', width: 512, height: 512, fit: 'cover' },
  { name: 'maskable_icon_512.png', source: 'icon.svg', width: 512, height: 512, fit: 'contain' },
  { name: 'cover_800x470.png', source: 'cover.svg', width: 800, height: 470, fit: 'cover' },
  { name: 'hero_1560x520.png', source: 'cover.svg', width: 1560, height: 520, fit: 'cover' },
];

const fakeSdk = `
window.YaGames = {
  init: async () => ({
    environment: { i18n: { lang: 'ru' } },
    features: {
      LoadingAPI: { ready() {} },
      GameplayAPI: { start() {}, stop() {} }
    },
    adv: { showFullscreenAdv() { return Promise.resolve(); } },
    getPlayer: async () => ({
      getData: async () => ({}),
      setData: async () => {}
    })
  })
};
`;

function prepareOutputDir(): void {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
}

async function findFreePort(startAt = 4190): Promise<number> {
  for (let port = startAt; port < startAt + 40; port += 1) {
    const available = await new Promise<boolean>((resolve) => {
      const server = createNetServer();
      server.once('error', () => resolve(false));
      server.once('listening', () => {
        server.close(() => resolve(true));
      });
      server.listen(port, '127.0.0.1');
    });

    if (available) {
      return port;
    }
  }

  throw new Error('No free local port found for media export');
}

async function waitForServer(url: string): Promise<void> {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  throw new Error(`Dev server did not start at ${url}`);
}

async function startDevServer(port: number): Promise<ViteDevServer> {
  const server = await createViteServer({
    root,
    configFile: join(root, 'vite.config.ts'),
    server: {
      host: '127.0.0.1',
      port,
      strictPort: true,
    },
    logLevel: 'silent',
  });
  await server.listen();
  return server;
}

async function renderSvg(browser: Browser, spec: ImageSpec): Promise<void> {
  const page = await browser.newPage({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });
  const svg = readFileSync(join(imageDir, spec.source), 'utf8');
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

  await page.setContent(`
    <!doctype html>
    <html>
      <head>
        <style>
          html, body {
            width: 100%;
            height: 100%;
            margin: 0;
            overflow: hidden;
            background: #17324d;
          }

          img {
            width: 100%;
            height: 100%;
            display: block;
            object-fit: ${spec.fit};
          }
        </style>
      </head>
      <body><img alt="" src="${dataUrl}" /></body>
    </html>
  `);
  await page.screenshot({ path: join(outDir, spec.name), fullPage: false, omitBackground: false });
  await page.close();
}

async function openFreshGame(page: Page, baseUrl: string): Promise<void> {
  await page.goto(`${baseUrl}/?testApi=1&mockSdk=1&mockLang=ru`);
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.resetSave));
  await page.evaluate(() => window.__KRUK_TEST_API__?.resetSave?.());
  await page.reload();
  await page.waitForFunction(() => document.body.dataset.krukScene === 'main-menu');
}

async function startCurrentLevel(page: Page): Promise<void> {
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.body.dataset.krukScene === 'pre-level');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.body.dataset.krukScene === 'gameplay');
  await page.waitForTimeout(180);
}

async function completeAndAdvance(page: Page): Promise<void> {
  await page.waitForFunction(() => Boolean(window.__KRUK_TEST_API__?.completeLevel));
  await page.evaluate(() => window.__KRUK_TEST_API__?.completeLevel?.());
  await page.waitForFunction(() => document.body.dataset.krukScene === 'result');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.body.dataset.krukScene === 'pre-level');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.body.dataset.krukScene === 'gameplay');
  await page.waitForTimeout(180);
}

async function screenshot(page: Page, name: string): Promise<void> {
  await page.screenshot({ path: join(outDir, name), fullPage: false, omitBackground: false });
}

async function captureGameplayScreenshots(browser: Browser, baseUrl: string): Promise<void> {
  const page = await browser.newPage({ viewport: screenshotSize, deviceScaleFactor: 1 });
  await page.route('**/sdk.js', (route) => route.fulfill({ contentType: 'application/javascript', body: fakeSdk }));

  await openFreshGame(page, baseUrl);
  await startCurrentLevel(page);
  await completeAndAdvance(page);
  await completeAndAdvance(page);
  await screenshot(page, 'screenshot_01_level_03_start.png');

  await page.mouse.move(780, 560);
  await page.mouse.down();
  await page.waitForTimeout(1100);
  await screenshot(page, 'screenshot_02_level_03_hook.png');
  await page.mouse.up();

  await completeAndAdvance(page);
  await completeAndAdvance(page);
  await page.mouse.move(780, 560);
  await page.mouse.down();
  await page.waitForTimeout(900);
  await screenshot(page, 'screenshot_03_level_05_route.png');
  await page.mouse.up();

  for (let index = 0; index < 2; index += 1) {
    await completeAndAdvance(page);
  }
  await page.mouse.move(760, 560);
  await page.mouse.down();
  await page.waitForTimeout(260);
  await screenshot(page, 'screenshot_04_level_07_obstacles.png');
  await page.mouse.up();

  for (let index = 0; index < 6; index += 1) {
    await completeAndAdvance(page);
  }
  await page.mouse.move(760, 560);
  await page.mouse.down();
  await page.waitForTimeout(420);
  await screenshot(page, 'screenshot_05_level_13_drone_route.png');
  await page.mouse.up();

  await page.close();
}

function writeReadme(): void {
  const files = [
    'icon_512.png - required icon, 512x512 PNG',
    'maskable_icon_512.png - optional maskable icon, 512x512 PNG',
    'cover_800x470.png - required cover, 800x470 PNG',
    'hero_1560x520.png - optional hero image, 1560x520 PNG',
    'screenshot_01_level_03_start.png - desktop screenshot, 1920x1080 PNG',
    'screenshot_02_level_03_hook.png - desktop screenshot, 1920x1080 PNG',
    'screenshot_03_level_05_route.png - desktop screenshot, 1920x1080 PNG',
    'screenshot_04_level_07_obstacles.png - desktop screenshot, 1920x1080 PNG',
    'screenshot_05_level_13_drone_route.png - desktop screenshot, 1920x1080 PNG',
  ];

  writeFileSync(join(outDir, 'README.txt'), `${files.join('\n')}\n`, 'utf8');
}

prepareOutputDir();

const port = await findFreePort();
const baseUrl = `http://127.0.0.1:${port}`;
const server = await startDevServer(port);

try {
  await waitForServer(baseUrl);
  const browser = await chromium.launch();
  try {
    for (const spec of imageSpecs) {
      await renderSvg(browser, spec);
    }
    await captureGameplayScreenshots(browser, baseUrl);
  } finally {
    await browser.close();
  }
  writeReadme();
  console.log(`Yandex media exported to ${outDir}`);
} finally {
  await server.close();
}
