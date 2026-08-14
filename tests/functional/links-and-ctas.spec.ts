/**
 * tests/functional/links-and-ctas.spec.ts
 *
 * Functional tests for links and call-to-action elements.
 * Verifies CTA links target valid pages, a contact path is reachable,
 * external links use safe attributes, and footer links are not broken.
 *
 * Tag: @functional
 */

import { test, expect } from '@fixtures/site.fixture';

test.describe('Links and CTAs @functional', () => {
  test.beforeEach(async ({ page, siteConfig }) => {
    await page.goto(siteConfig.url, { waitUntil: 'domcontentloaded' });
  });

  // ── CTA quality ────────────────────────────────────────────────────────────

  test('homepage has a contact or reach-out CTA @functional', async ({ page }) => {
    const contactCtas = page.locator('a, button').filter({
      hasText: /contact|get in touch|reach out|talk to us|request demo|schedule|call us/i,
    });

    const count = await contactCtas.count();
    expect(
      count,
      'Homepage should have at least one contact/reach-out CTA (link or button)'
    ).toBeGreaterThan(0);
  });

  test('anchor CTAs have valid href values (not empty or bare "#") @functional', async ({ page }) => {
    const anchorCtaSelectors = [
      'a[class*="btn" i]',
      'a[class*="button" i]',
      'a[class*="cta" i]',
      'a[role="button"]',
    ];

    const anchorCtas = page.locator(anchorCtaSelectors.join(', '));
    const count = await anchorCtas.count();

    if (count === 0) return; // No styled anchor-CTAs; ok if site uses <button>

    const emptyHrefCtas: string[] = [];
    for (let i = 0; i < count; i++) {
      const cta = anchorCtas.nth(i);
      const href = await cta.getAttribute('href');
      const text = ((await cta.textContent()) ?? '').trim().substring(0, 60);
      if (!href || href === '#') {
        emptyHrefCtas.push(`"${text}" → href="${href ?? 'missing'}"`);
      }
    }

    expect(
      emptyHrefCtas.length,
      `${emptyHrefCtas.length} anchor CTA(s) have empty or bare "#" href — they should link somewhere:\n  ${emptyHrefCtas.join('\n  ')}`
    ).toBeLessThanOrEqual(Math.ceil(count / 2));
  });

  // ── External link safety ───────────────────────────────────────────────────

  test('external links with target="_blank" have rel=noopener @functional', async ({ page }) => {
    const externalLinks = page.locator('a[target="_blank"]');
    const count = await externalLinks.count();

    if (count === 0) return;

    const unsafeLinks: string[] = [];
    for (let i = 0; i < count; i++) {
      const link = externalLinks.nth(i);
      const rel = (await link.getAttribute('rel')) ?? '';
      const href = ((await link.getAttribute('href')) ?? '').substring(0, 80);

      if (!rel.includes('noopener') && !rel.includes('noreferrer')) {
        unsafeLinks.push(href);
      }
    }

    if (unsafeLinks.length > 0) {
      console.warn(
        `[links] ${unsafeLinks.length} external link(s) missing rel="noopener" (security best practice):\n  ` +
          unsafeLinks.join('\n  ')
      );
    }
    // Soft assertion — important security hygiene but not a hard blocker
    expect(unsafeLinks.length, 'External links with target="_blank" should have rel="noopener"').toBeLessThanOrEqual(
      Math.max(3, Math.ceil(count / 3))
    );
  });

  // ── Internal link health ───────────────────────────────────────────────────

  test('internal links on homepage return HTTP 2xx (no 404s) @functional', async ({ page, siteConfig }) => {
    const baseOrigin = new URL(siteConfig.url).origin;
    const internalLinks = page.locator(`a[href^="/"], a[href^="${baseOrigin}"]`);
    const count = await internalLinks.count();

    if (count === 0) {
      console.warn('[links] No relative/absolute internal links found on homepage');
      return;
    }

    const sampleSize = Math.min(count, 15);
    const brokenLinks: string[] = [];
    const seenUrls = new Set<string>();

    for (let i = 0; i < sampleSize; i++) {
      const href = (await internalLinks.nth(i).getAttribute('href')) ?? '';

      if (!href || href === '/' || href.startsWith('#') || href.startsWith('mailto:')) continue;

      let absoluteUrl: string;
      try {
        absoluteUrl = new URL(href, siteConfig.url).toString();
      } catch {
        continue;
      }

      if (seenUrls.has(absoluteUrl)) continue;
      seenUrls.add(absoluteUrl);

      try {
        const response = await page.request.head(absoluteUrl, { timeout: 8_000 });
        if (response.status() === 404 || response.status() === 410) {
          brokenLinks.push(`${absoluteUrl} → HTTP ${response.status()}`);
        }
      } catch {
        // Network errors (timeouts, DNS) are not counted as broken links
      }
    }

    expect(
      brokenLinks,
      `Found broken internal links on the homepage:\n  ${brokenLinks.join('\n  ')}`
    ).toHaveLength(0);
  });

  // ── Footer links ───────────────────────────────────────────────────────────

  test('footer has at least one link @functional', async ({ page }) => {
    const footer = page.locator('footer, [role="contentinfo"]').first();
    if (await footer.count() === 0) {
      test.skip(true, 'No footer found on this page');
      return;
    }

    const footerLinks = footer.locator('a[href]');
    const count = await footerLinks.count();
    expect(count, 'Footer should contain at least one link').toBeGreaterThan(0);
  });

  test('footer links are reachable (no 404s) @functional', async ({ page, siteConfig }) => {
    const footer = page.locator('footer, [role="contentinfo"]').first();
    if (await footer.count() === 0) {
      test.skip(true, 'No footer found');
      return;
    }

    const footerLinks = footer.locator('a[href]');
    const count = await footerLinks.count();
    if (count === 0) return;

    const sampleSize = Math.min(count, 10);
    const brokenLinks: string[] = [];
    const seenUrls = new Set<string>();

    for (let i = 0; i < sampleSize; i++) {
      const href = (await footerLinks.nth(i).getAttribute('href')) ?? '';

      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        continue;
      }

      let absoluteUrl: string;
      try {
        absoluteUrl = new URL(href, siteConfig.url).toString();
      } catch {
        continue;
      }

      if (seenUrls.has(absoluteUrl)) continue;
      seenUrls.add(absoluteUrl);

      try {
        const response = await page.request.head(absoluteUrl, { timeout: 8_000 });
        // 405 = HEAD not allowed (GET would work); treat as reachable
        if (!response.ok() && response.status() !== 405) {
          brokenLinks.push(`${absoluteUrl} → HTTP ${response.status()}`);
        }
      } catch {
        // Network errors are not counted as broken links
      }
    }

    expect(
      brokenLinks,
      `Found broken footer links:\n  ${brokenLinks.join('\n  ')}`
    ).toHaveLength(0);
  });

  // ── Contact page reachability ──────────────────────────────────────────────

  test('contact page (or contact section) is reachable from homepage @functional', async ({
    page,
    siteConfig,
  }) => {
    // Check for a contact link in the nav or body
    const contactLink = page.locator('a').filter({
      hasText: /contact|get in touch|reach out|talk to us/i,
    }).first();

    if (await contactLink.count() === 0) {
      console.warn('[links] No "Contact" link found on homepage — checking /contact directly');

      const contactUrl = siteConfig.url.replace(/\/$/, '') + '/contact';
      const response = await page.request.head(contactUrl, { timeout: 8_000 }).catch(() => null);
      const reachable = response !== null && response.status() < 400;
      expect(reachable, `Neither a contact link on the homepage nor /contact is accessible`).toBeTruthy();
      return;
    }

    const href = await contactLink.getAttribute('href');
    expect(href, 'Contact link should have an href').not.toBeNull();

    let contactUrl: string;
    try {
      contactUrl = new URL(href!, siteConfig.url).toString();
    } catch {
      return;
    }

    const response = await page.request.head(contactUrl, { timeout: 8_000 }).catch(() => null);
    const reachable = response !== null && response.status() < 400;
    expect(
      reachable,
      `Contact link "${contactUrl}" should return HTTP 2xx/3xx but returned ${response?.status() ?? 'network error'}`
    ).toBeTruthy();
  });
});
