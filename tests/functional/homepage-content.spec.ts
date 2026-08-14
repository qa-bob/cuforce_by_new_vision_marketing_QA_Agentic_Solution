/**
 * tests/functional/homepage-content.spec.ts
 *
 * Functional tests for the CU-Force homepage.
 * Verifies that hero content, CTA buttons, feature sections, company branding,
 * footer, and images are all present and in good shape.
 *
 * Tag: @functional
 */

import { test, expect } from '@fixtures/site.fixture';

test.describe('Homepage Content @functional', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigate();
    await homePage.waitForLoad();
  });

  // ── Hero / above-the-fold ──────────────────────────────────────────────────

  test('homepage has a visible h1 heading @functional', async ({ homePage }) => {
    const heading = await homePage.getMainHeading();
    expect(heading.length, 'Homepage should have a visible h1 or h2 heading with meaningful text').toBeGreaterThan(5);
  });

  test('homepage hero or banner section is visible @functional', async ({ page }) => {
    const heroSelectors = [
      'section[class*="hero" i]',
      'div[class*="hero" i]',
      '[data-testid*="hero"]',
      '[class*="banner" i]',
      'header section',
      '.hero',
      '.banner',
    ];

    let heroFound = false;
    for (const sel of heroSelectors) {
      const el = page.locator(sel).first();
      if (await el.count() > 0 && await el.isVisible()) {
        heroFound = true;
        break;
      }
    }

    if (!heroFound) {
      // Fallback: verify there is a visible h1 above the fold
      const h1 = page.locator('h1').first();
      heroFound = (await h1.count() > 0) && (await h1.isVisible());
    }

    expect(heroFound, 'Homepage should have a visible hero section or primary heading').toBeTruthy();
  });

  test('homepage loads with meaningful body content @functional', async ({ homePage }) => {
    const isLoaded = await homePage.isLoaded();
    expect(isLoaded, 'Homepage isLoaded() should return true — heading, nav, and body text required').toBeTruthy();
  });

  // ── CTAs ───────────────────────────────────────────────────────────────────

  test('homepage has at least one CTA button or link @functional', async ({ homePage }) => {
    const ctaButtons = await homePage.getCTAButtons();
    expect(ctaButtons.length, 'Homepage should have at least one CTA button (get started, contact us, learn more, etc.)').toBeGreaterThan(0);
  });

  test('primary CTA is visible and not disabled @functional', async ({ homePage }) => {
    const ctaButtons = await homePage.getCTAButtons();
    if (ctaButtons.length === 0) {
      test.skip(true, 'No CTA buttons found — covered by the "has at least one CTA" test');
      return;
    }

    const primary = ctaButtons[0];
    await expect(primary, 'Primary CTA should be visible').toBeVisible();
    await expect(primary, 'Primary CTA should not be disabled').not.toBeDisabled();
  });

  test('hero CTA text is descriptive (not just "Submit" or "Click here") @functional', async ({ homePage }) => {
    const ctaButtons = await homePage.getCTAButtons();
    if (ctaButtons.length === 0) return;

    const vaguePhrases = /^(submit|click here|here|go|button|link)$/i;
    for (const btn of ctaButtons.slice(0, 3)) {
      const text = ((await btn.textContent()) ?? '').trim();
      if (text.length > 0) {
        expect(
          vaguePhrases.test(text),
          `CTA button text "${text}" is too generic — use descriptive action text`
        ).toBeFalsy();
      }
    }
  });

  // ── Feature / content sections ─────────────────────────────────────────────

  test('homepage has multiple content sections @functional', async ({ page }) => {
    const sections = page.locator('section, [class*="section" i]');
    const count = await sections.count();
    expect(count, 'Homepage should have at least 2 distinct content sections').toBeGreaterThanOrEqual(2);
  });

  test('homepage content sections have visible text @functional', async ({ page }) => {
    const sections = page.locator('section');
    const count = await sections.count();

    if (count === 0) return;

    // At least half the sections should have non-trivial text content
    let sectionsWithText = 0;
    const checkCount = Math.min(count, 6);

    for (let i = 0; i < checkCount; i++) {
      const text = ((await sections.nth(i).textContent()) ?? '').trim();
      if (text.length > 20) sectionsWithText++;
    }

    expect(
      sectionsWithText,
      `At least half of the first ${checkCount} sections should contain meaningful text`
    ).toBeGreaterThanOrEqual(Math.floor(checkCount / 2));
  });

  // ── Branding ───────────────────────────────────────────────────────────────

  test('company name or logo is visible on homepage @functional', async ({ page, siteConfig }) => {
    const shortName = siteConfig.name.split(' ')[0];

    const logoImg = page.locator(
      'img[alt*="logo" i], img[alt*="cu-force" i], img[alt*="cuforce" i]'
    ).first();

    const brandText = page.locator('header, [class*="navbar" i], [class*="header" i]').filter({
      hasText: new RegExp(shortName.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i'),
    }).first();

    const navBrand = page.locator('[class*="brand" i], [class*="logo" i]').first();

    const found =
      (await logoImg.count() > 0 && await logoImg.isVisible()) ||
      (await brandText.count() > 0 && await brandText.isVisible()) ||
      (await navBrand.count() > 0 && await navBrand.isVisible());

    expect(found, `Company name "${shortName}" or logo should be visible on the homepage`).toBeTruthy();
  });

  // ── Footer ─────────────────────────────────────────────────────────────────

  test('homepage has a footer element @functional', async ({ page }) => {
    const footer = page.locator('footer, [role="contentinfo"]').first();
    await expect(footer, 'Page should have a <footer> or [role="contentinfo"] element').toBeVisible();
  });

  test('footer contains meaningful content @functional', async ({ page }) => {
    const footer = page.locator('footer, [role="contentinfo"]').first();
    if (await footer.count() === 0) {
      test.skip(true, 'No footer found — covered by the "has a footer" test');
      return;
    }

    const text = ((await footer.textContent()) ?? '').trim();
    expect(text.length, 'Footer should contain meaningful content (copyright, links, contact info)').toBeGreaterThan(20);
  });

  test('footer has at least one link @functional', async ({ page }) => {
    const footer = page.locator('footer, [role="contentinfo"]').first();
    if (await footer.count() === 0) return;

    const links = footer.locator('a[href]');
    const count = await links.count();
    expect(count, 'Footer should contain at least one navigation or resource link').toBeGreaterThan(0);
  });

  // ── Images ─────────────────────────────────────────────────────────────────

  test('all images on homepage have a src attribute @functional', async ({ page }) => {
    const brokenImages = await page.evaluate<string[]>(() => {
      const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img'));
      return imgs
        .filter(img => !img.src || img.src === window.location.href)
        .map(img => img.alt || img.className || '[no identifier]');
    });

    expect(
      brokenImages,
      `Found ${brokenImages.length} image(s) with missing or invalid src attributes`
    ).toHaveLength(0);
  });
});
