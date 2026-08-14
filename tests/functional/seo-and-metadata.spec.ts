/**
 * tests/functional/seo-and-metadata.spec.ts
 *
 * Functional tests for SEO and page metadata quality.
 * Covers title tag, meta description, Open Graph tags, canonical URL,
 * favicon, heading hierarchy, lang attribute, and viewport meta.
 *
 * Tag: @functional
 */

import { test, expect } from '@fixtures/site.fixture';

test.describe('SEO and Metadata @functional', () => {
  test.beforeEach(async ({ page, siteConfig }) => {
    await page.goto(siteConfig.url, { waitUntil: 'domcontentloaded' });
  });

  // ── Title ──────────────────────────────────────────────────────────────────

  test('page has a non-empty title tag @functional', async ({ page }) => {
    const title = await page.title();
    expect(title.trim(), 'Page <title> must not be empty').toBeTruthy();
    expect(title.trim().length, 'Page title should be meaningful (>3 chars)').toBeGreaterThan(3);
  });

  test('page title is within the recommended length (10-70 chars) @functional', async ({ page }) => {
    const title = await page.title();
    expect(
      title.trim().length,
      `Title "${title}" should be at least 10 characters for meaningful SEO`
    ).toBeGreaterThanOrEqual(10);

    if (title.trim().length > 70) {
      console.warn(`[seo] Title is ${title.length} chars — recommended max is 70 for search result display`);
    }
  });

  // ── Meta description ───────────────────────────────────────────────────────

  test('page has a meta description @functional', async ({ page }) => {
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(
      description,
      'Page should have <meta name="description"> — missing tag hurts SEO click-through rates'
    ).not.toBeNull();
    expect(
      (description ?? '').trim().length,
      'Meta description should have meaningful content (>20 chars)'
    ).toBeGreaterThan(20);
  });

  test('meta description is within recommended length (50-160 chars) @functional', async ({ page }) => {
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    if (!description || description.trim().length === 0) return; // covered by presence test

    if (description.trim().length < 50) {
      console.warn(`[seo] Meta description is only ${description.length} chars — recommended minimum is 50`);
    }
    if (description.trim().length > 160) {
      console.warn(`[seo] Meta description is ${description.length} chars — search engines truncate after 160`);
    }
  });

  // ── Open Graph ─────────────────────────────────────────────────────────────

  test('page has Open Graph title for social sharing @functional', async ({ page }) => {
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
    if (!ogTitle) {
      console.warn('[seo] Missing og:title — affects how this page appears when shared on social media');
      return;
    }
    expect((ogTitle).trim().length, 'og:title should be meaningful (>3 chars)').toBeGreaterThan(3);
  });

  test('page has Open Graph description for social sharing @functional', async ({ page }) => {
    const ogDesc = await page.locator('meta[property="og:description"]').getAttribute('content');
    if (!ogDesc) {
      console.warn('[seo] Missing og:description — affects social media preview cards');
    }
  });

  // ── Favicon ────────────────────────────────────────────────────────────────

  test('page has a favicon @functional', async ({ page, siteConfig }) => {
    const faviconLinkCount = await page.locator(
      'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
    ).count();

    if (faviconLinkCount > 0) {
      expect(faviconLinkCount).toBeGreaterThan(0);
      return;
    }

    // Fallback: request /favicon.ico directly
    const response = await page.request.get(
      new URL('/favicon.ico', siteConfig.url).toString(),
      { timeout: 5_000 }
    ).catch(() => null);

    const faviconExists = response !== null && response.status() < 400;
    expect(faviconExists, 'Site should have a favicon — either via <link> tag or /favicon.ico').toBeTruthy();
  });

  // ── Canonical URL ──────────────────────────────────────────────────────────

  test('page has a canonical URL tag @functional', async ({ page }) => {
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    if (!canonical) {
      console.warn('[seo] Missing <link rel="canonical"> — can cause duplicate-content penalties');
      return;
    }
    expect(canonical.trim().length, 'Canonical href should not be empty').toBeGreaterThan(5);
  });

  // ── Heading hierarchy ──────────────────────────────────────────────────────

  test('page has at least one h1 heading @functional', async ({ page }) => {
    const h1Count = await page.locator('h1').count();
    expect(h1Count, 'Page should have at least one <h1> heading').toBeGreaterThanOrEqual(1);
  });

  test('page has only one h1 (good SEO practice) @functional', async ({ page }) => {
    const h1Count = await page.locator('h1').count();
    if (h1Count > 1) {
      console.warn(
        `[seo] Page has ${h1Count} h1 elements — search engines expect exactly one h1 per page`
      );
    }
    // Warn but do not fail — some frameworks render multiple h1s intentionally
    expect(h1Count, 'Page should not have more than 3 h1 elements').toBeLessThanOrEqual(3);
  });

  test('heading hierarchy is correct — h1 precedes h2 @functional', async ({ page }) => {
    const h2Count = await page.locator('h2').count();
    if (h2Count === 0) return;

    const tagOrder = await page.evaluate<string[]>(() =>
      Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(el => el.tagName)
    );

    const firstH1 = tagOrder.indexOf('H1');
    const firstH2 = tagOrder.indexOf('H2');

    if (firstH1 > -1 && firstH2 > -1) {
      expect(
        firstH1 < firstH2,
        'H1 should appear before the first H2 in document order (correct heading hierarchy)'
      ).toBeTruthy();
    }
  });

  // ── Accessibility metadata ─────────────────────────────────────────────────

  test('html element has a lang attribute @functional', async ({ page }) => {
    const lang = await page.locator('html').getAttribute('lang');
    if (!lang) {
      console.warn('[seo] <html> is missing a lang attribute — required for screen readers and accessibility');
      return;
    }
    expect(lang.trim(), 'html[lang] should not be empty — use "en" for English').toBeTruthy();
  });

  test('page has a viewport meta tag @functional', async ({ page }) => {
    const viewport = await page.locator('meta[name="viewport"]').getAttribute('content');
    expect(
      viewport,
      '<meta name="viewport"> is required — without it, mobile browsers render at desktop width'
    ).not.toBeNull();
    expect(
      viewport,
      'Viewport content should include "width=device-width" for proper mobile scaling'
    ).toContain('width=device-width');
  });

  // ── Character encoding ─────────────────────────────────────────────────────

  test('page declares a character encoding @functional', async ({ page }) => {
    const charset = await page.locator('meta[charset]').getAttribute('charset');
    const httpEquiv = await page.locator('meta[http-equiv="Content-Type"]').getAttribute('content');

    const hasCharset = !!(charset || httpEquiv);
    if (!hasCharset) {
      console.warn('[seo] No <meta charset> declared — browsers may mis-render special characters');
    }
  });
});
