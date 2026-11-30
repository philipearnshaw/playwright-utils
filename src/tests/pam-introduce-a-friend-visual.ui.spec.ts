import { expect, Page, test } from '@playwright/test';
import { ScreenshotUtils } from '../utils/ScreenshotUtils';
import { externalUrls } from '../constants/constants';

// --------------------------------------------------------------------------------
// Commands:
// yarn test:chromium pam-introduce-a-friend-visual.ui.spec.ts --update-snapshots --headed
// yarn test:chromium pam-introduce-a-friend-visual.ui.spec.ts --headed (seems to give better screenshots than headless mode)
// yarn test:chromium pam-introduce-a-friend-visual.ui.spec.ts --reporter=html
// Reporter output is in playwright-report to zip and add to JIRA ticket.
// Example U01 URL: https://pam-introduce-a-friend-21137-u01.cf.dev-paas.bskyb.com
// https://pam-introduce-a-friend-master-u01.cf.dev-paas.bskyb.com
// https://pam-introduce-a-friend-master-n01.stage-cf.sky.com
// https://pam-introduce-a-friend-master-n01-5yzqdm6pea-ew.a.run.app
// --------------------------------------------------------------------------------
test.use({
  baseURL: 'https://pam-introduce-a-friend-master-u01.cf.dev-paas.bskyb.com',
});

const SCREENSHOT_FOLDER = '__pam_introduce_a_friend_visual__';

const createScreenshotUtils = async (page: Page, path: string): Promise<ScreenshotUtils> => {
  const screenshotUtils = new ScreenshotUtils(page, path, SCREENSHOT_FOLDER);
  await screenshotUtils.navigateAndStabilisePage();
  return screenshotUtils;
};

/**
 * @param elementId id of the element to snapshot (e.g. 'app' or 'root'), which excludes the
 * surrounding masthead. Omit to snapshot the full page.
 */
const expectVisualSnapshot = async (
  page: Page,
  screenshotUtils: ScreenshotUtils,
  snapshotName: string,
  elementId?: string
): Promise<void> => {
  await screenshotUtils.addUrlBanner({ page });
  await screenshotUtils.stabilisePage();

  const options = {
    maxDiffPixels: 50,
    animations: 'disabled' as const,
    // GIFs are non-deterministic between runs; mask them out so they don't cause diffs.
    mask: [page.locator('img[src*=".gif"]')],
    maskColor: '#1f5e3b',
  };

  if (elementId) {
    await expect(page.locator(`#${elementId}`)).toHaveScreenshot(snapshotName, options);
  } else {
    await expect(page).toHaveScreenshot(snapshotName, { ...options, fullPage: true });
  }
};

test.beforeEach(async ({ page }) => {
  // Block the privacy consent script so its overlay never appears in snapshots.
  await page.route(externalUrls.sky.cdnPrivacyMgmt, (route) => route.abort());
});

/**
 * PAM Introduce A Friend - Refer a Friend home
 */
test.describe('PAM Introduce A Friend - Refer a Friend', () => {
  const path = 'refer-a-friend';

  test('default', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);
    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-default.png', 'app');
  });

  test('open FAQ', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);
    const faqSection = page.getByTestId('raf-home-faqs-section');
    const accordionHeadings = await faqSection.getByTestId(/^raf-home-faqs-accordion-\d+-heading$/).all();

    expect(accordionHeadings.length, 'Expected at least one FAQ accordion heading').toBeGreaterThan(0);

    for (const heading of accordionHeadings) {
      await heading.click();
    }
    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-open-faq.png', 'app');
  });

  test('hero CTA navigation to sign in page', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);

    await page.getByTestId('raf-home-hero-cta').click();
    await page.locator('[data-testid="IDENTIFIER_INPUT"]').waitFor({ state: 'visible' });

    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-hero-cta.png', 'root');
  });

  test('vouchers CTA navigation to sign in page', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);

    await page.getByTestId('raf-home-vouchers-cta').click();
    await page.locator('[data-testid="IDENTIFIER_INPUT"]').waitFor({ state: 'visible' });

    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-vouchers-cta.png', 'root');
  });
});

/**
 * PAM Introduce A Friend - Error
 */
test.describe('PAM Introduce A Friend - Error', () => {
  const path = 'refer-a-friend/error';

  test('default', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);
    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-error-default.png', 'app');
  });

  test('error CTA navigation', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);

    await page.getByTestId('raf-error-cta').click();
    await page.waitForURL('**/refer-a-friend/');
    await expect(page.getByTestId('raf-home-faqs-section')).toBeVisible();

    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-error-cta.png', 'app');
  });
});

/**
 * PAM Introduce A Friend - Not Found
 */
test.describe('PAM Introduce A Friend - Not Found', () => {
  const path = 'refer-a-friend/not-found';

  test('default', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);
    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-not-found-default.png', 'app');
  });

  test('404 CTA navigation', async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, path);

    await page.getByTestId('raf-404-cta').click();
    await page.waitForURL('**/refer-a-friend/');
    await expect(page.getByTestId('raf-home-faqs-section')).toBeVisible();

    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-not-found-cta.png', 'app');
  });
});

/**
 * PAM Introduce A Friend - unsubscribe and terms pages
 */
const additionalPages = ['refer-a-friend/terms-and-conditions', 'refer-a-friend/unsubscribe'];

test.describe('PAM Introduce A Friend - Additional Pages', () => {
  for (const path of additionalPages) {
    test(`default ${path}`, async ({ page }) => {
      const screenshotUtils = await createScreenshotUtils(page, path);

      await expectVisualSnapshot(page, screenshotUtils, `${screenshotUtils.generateFileName(path)}-default.png`, 'app');
    });
  }
});

/**
 * PAM Introduce A Friend - referral
 */
test.describe('PAM Introduce A Friend - referral', () => {
  test.use({ viewport: { width: 1440, height: 900 } }); // Aids in iframe visibility

  test(`referral`, async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, 'refer-a-friend/referral');

    await page.locator('iframe[src*="bpa.sky.com"]').waitFor();
    await page.waitForTimeout(5_000);

    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-referral-default.png');
  });
});

/**
 * PAM Introduce A Friend - invite
 */
test.describe('PAM Introduce A Friend - invite', () => {
  test.use({ viewport: { width: 1440, height: 1200 } }); // Aids in iframe visibility
  test(`invite`, async ({ page }) => {
    const screenshotUtils = await createScreenshotUtils(page, 'refer-a-friend/invite');

    await page.locator('[data-testid="IDENTIFIER_INPUT"]').fill('kfs_621259146093_pr@sky.uk');
    await page.locator('[data-testid="IDENTIFIER_SUBMIT"]').click();
    await page.locator('[data-testid="PASSWORD_INPUT"]').fill('test1234');
    await page.locator('[data-testid="PASSWORD_SUBMIT"]').click();

    await page.locator('iframe[src*="bpa.sky.com"]').waitFor({ timeout: 30_000 });
    await page.waitForTimeout(5_000);

    await expectVisualSnapshot(page, screenshotUtils, 'refer-a-friend-invite-default.png');
  });
});
