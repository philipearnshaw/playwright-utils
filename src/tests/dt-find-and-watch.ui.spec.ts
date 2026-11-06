import { test, devices } from '@playwright/test';
import { ScreenshotUtils } from '../utils/ScreenshotUtils';
import { externalUrls } from '../constants/constants';

const MOBILE = true;
const MOBILE_DEVICE = 'Pixel 5';
const DESKTOP_BROWSER: 'chromium' | 'webkit' = 'webkit';

const DESKTOP_DEVICES = {
  chromium: devices['Desktop Chrome'],
  webkit: devices['Desktop Safari'],
};

if (MOBILE) {
  test.use({
    ...devices[MOBILE_DEVICE],
    browserName: devices[MOBILE_DEVICE].defaultBrowserType,
  });
} else {
  test.use({
    ...DESKTOP_DEVICES[DESKTOP_BROWSER],
    browserName: DESKTOP_BROWSER,
  });
}

test.use({
  baseURL: 'https://dt-find-and-watch-343-u01.cf.dev-paas.bskyb.com',
  javaScriptEnabled: true,
});

const FOLDER_NAME = MOBILE
  ? `__dt_find_and_watch_286_screenshots__/mobile/${MOBILE_DEVICE}`
  : `__dt_find_and_watch_286_screenshots__/desktop/${DESKTOP_BROWSER}`;

test.beforeEach(async ({ page }) => {
  await page.route(externalUrls.sky.cdnPrivacyMgmt, (route) => route.abort());
});

[
  { url: 'dt_find_and_watch/series/00389cd3-9e5d-47be-b680-09d4a137fa25' },
  { url: 'dt_find_and_watch/programme/bf54862b-014a-337d-816b-8c0fa11eef09' },
].forEach(({ url }) => {
  test(`screenshot of ${url}`, async ({ page }) => {
    const screenshotUtils = new ScreenshotUtils(page, url, FOLDER_NAME);
    const deviceName = MOBILE ? `mobile-${MOBILE_DEVICE.replace(/\s+/g, '-')}` : `desktop-${DESKTOP_BROWSER}`;

    await page.goto(url);
    await screenshotUtils.takeScreenshotWithUrlBanner({
      fileName: `${screenshotUtils.generateFileName(url)}-${deviceName}`,
    });
  });
});
