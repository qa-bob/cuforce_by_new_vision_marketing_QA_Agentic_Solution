# CU-Force by New Vision Marketing — QA Agentic Solution

Automated Playwright + TypeScript regression test suite for [cu-force.com](https://cu-force.com), built and maintained with Claude Code.

---

## What This Repo Does

This repository contains a fully automated GUI and functional regression test suite for the **CU-Force by New Vision Marketing** website — a B2B CRM platform for credit unions. Tests run headlessly in CI and cover:

| Category | Tag | What It Checks |
|---|---|---|
| Smoke | `@smoke` | Site reachability, HTTPS, page load, console errors, title/meta |
| Navigation | `@navigation` | Nav links, mobile menu, 404-free routing, logo link |
| Forms | `@forms` | Contact form fields, HTML5 validation, labels, submit button |
| Functional | `@functional` | Homepage content, SEO/meta, CTAs, links, footer |
| Visual | `@visual` | Screenshot regression across all viewport breakpoints |
| Responsive | `@responsive` | No horizontal scroll, text readability, alt attributes, viewport meta |

The suite is designed for **agentic execution by Claude Code** — most tasks can be initiated with slash commands without manual scripting. See [SKILLS.md](./SKILLS.md) for the command reference.

---

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| [Playwright](https://playwright.dev) | ^1.44 | Browser automation |
| TypeScript | ^5.4 | Strongly-typed test code |
| Node.js | ≥ 18 | Runtime |
| ESLint | ^8.57 | Linting |
| GitHub Actions | — | CI/CD |
| Claude Code | latest | Agentic test generation and maintenance |

---

## Prerequisites

- **Node.js ≥ 18.x** — [nodejs.org/en/download](https://nodejs.org/en/download/)
- **Git** — [git-scm.com](https://git-scm.com/)
- **Claude Code CLI** (optional, for agentic commands) — [claude.ai/code](https://claude.ai/code)

---

## Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd cuforce_by_new_vision_marketing_QA_Agentic_Solution
```

### 2. Install Node dependencies

```bash
npm install
```

### 3. Install Playwright browsers

```bash
npx playwright install --with-deps chromium
```

> To run the full browser matrix (all projects): `npx playwright install --with-deps`

### 4. Verify TypeScript compiles cleanly

```bash
npm run typecheck
```

### 5. Run smoke tests to confirm the setup works

```bash
npm run test:smoke
```

All five smoke tests should pass. If the site is temporarily unreachable, the tests may warn but will not hard-fail during global setup.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `SITE_URL` | *(from `site.config.json`)* | Override the target URL at runtime |
| `CI` | unset | Set to `1` in CI — enables retries and stricter timeouts |

Copy `.env.example` to `.env` to configure locally:

```bash
cp .env.example .env
```

---

## Running Tests

```bash
npm test                    # All tests, all browsers
npm run test:smoke          # @smoke — fast health check
npm run test:navigation     # @navigation — nav and routing
npm run test:forms          # @forms — form field validation
npm run test:visual         # @visual — screenshot regression
npm run test:responsive     # @responsive — viewport layout

npm run test:headed         # Run with a visible browser window (debug)
npm run baseline            # Capture / refresh visual baselines
npm run report              # Open the last HTML report
npm run lint                # ESLint
npm run typecheck           # TypeScript type check
```

### Target a specific test file

```bash
npx playwright test tests/functional/homepage-content.spec.ts
```

### Target a specific browser project

```bash
npx playwright test --project=chromium-desktop
npx playwright test --project=mobile-chrome
npx playwright test --project=tablet
```

### Debug a failing test interactively

```bash
npx playwright test --debug tests/functional/seo-and-metadata.spec.ts
```

---

## Project Structure

```
cuforce_by_new_vision_marketing_QA_Agentic_Solution/
├── site.config.json              # Site URL, flags, expected nav items
├── playwright.config.ts          # Browser projects, reporters, global settings
├── global-setup.ts               # Pre-suite reachability check
├── tsconfig.json                 # TypeScript strict mode + path aliases
├── package.json                  # npm scripts and dev dependencies
│
├── src/
│   ├── pages/
│   │   ├── base.page.ts          #   BasePage — navigation, screenshots, helpers
│   │   ├── home.page.ts          #   HomePage — hero, CTAs, headings, load check
│   │   ├── navigation.page.ts    #   NavigationPage — nav links, mobile menu, reachability
│   │   └── contact.page.ts       #   ContactFormPage — form discovery and field inspection
│   ├── fixtures/
│   │   └── site.fixture.ts       # Custom Playwright fixtures (page objects + siteConfig)
│   ├── utils/
│   │   ├── link-checker.ts       # HTTP HEAD request helpers
│   │   └── visual-helper.ts      # Screenshot, baseline, cookie-banner helpers
│   └── types/
│       └── site-config.types.ts  # SiteConfig interface and loader
│
├── tests/
│   ├── smoke/
│   │   └── site-availability.spec.ts
│   ├── navigation/
│   │   └── nav-links.spec.ts
│   ├── forms/
│   │   └── contact-form.spec.ts
│   ├── functional/
│   │   ├── homepage-content.spec.ts
│   │   ├── seo-and-metadata.spec.ts
│   │   └── links-and-ctas.spec.ts
│   ├── visual/
│   │   └── visual-regression.spec.ts
│   └── responsive/
│       └── layout.spec.ts
│
├── .claude/
│   ├── agents/
│   │   ├── site-analyzer.md      # Sub-agent: crawl site → site.config.json
│   │   └── test-generator.md     # Sub-agent: generate site-specific tests
│   └── commands/
│       ├── analyze-site.md
│       ├── generate-full-suite.md
│       ├── run-smoke.md
│       ├── update-baseline.md
│       └── generate-report.md
│
├── .github/
│   ├── workflows/
│   │   └── playwright.yml        # CI: run tests on push and PR
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md         # Template for site bugs found by tests
│   │   └── test_failure.md       # Template for framework-level failures
│   ├── PULL_REQUEST_TEMPLATE.md  # PR checklist
│   └── CONTRIBUTING.md           # Branch, commit, and PR guidelines
│
├── AGENTS.md                     # Claude Code sub-agent catalog
└── SKILLS.md                     # Slash command reference
```

---

## .github Folder — What Lives There and Why

The `.github` folder governs how GitHub and human contributors interact with this repo.

| File | Purpose |
|---|---|
| `workflows/playwright.yml` | GitHub Actions CI — runs all Playwright test categories on push and PR |
| `CONTRIBUTING.md` | Branch naming, commit format, PR process, test and architecture rules |
| `PULL_REQUEST_TEMPLATE.md` | Auto-populates PR description with a QA checklist when you open a PR |
| `ISSUE_TEMPLATE/bug_report.md` | Structured template for site bugs discovered by the test suite |
| `ISSUE_TEMPLATE/test_failure.md` | Structured template for flaky or broken test-framework issues |

**What else you can add to `.github/`:**

- `CODEOWNERS` — assign review ownership by directory (e.g., `tests/functional/** @qa-team`)
- `dependabot.yml` — automate monthly Playwright and TypeScript version bumps
- `SECURITY.md` — vulnerability disclosure policy
- Additional workflow files for scheduled regression runs, Slack notifications, or deploy gates

---

## Architecture Rules

### Page Object Model (POM)

Every page or major section has a class in `src/pages/` that extends `BasePage`:

```typescript
// CORRECT pattern
export class FeaturesPage extends BasePage {
  readonly featureCards: Locator;

  constructor(page: Page, config: SiteConfig) {
    super(page, config);
    this.featureCards = page.locator('[class*="feature-card"]');
  }

  async getFeatureTitles(): Promise<string[]> {
    const titles = this.featureCards.locator('h3, h4');
    return titles.allTextContents();
  }
}
```

Rules:
1. Locators are `readonly Locator` properties, never computed inline in methods
2. Methods model **actions**, not assertions (`clickSignUp()`, not `isSignUpVisible()`)
3. **No `expect()` inside page objects** — assertions belong in test files only
4. Tests import page objects via fixtures, not directly

### Tests

1. Import from `@fixtures/site.fixture` — never from `@playwright/test` directly
2. Tag every test with at least one: `@smoke`, `@navigation`, `@forms`, `@functional`, `@visual`, `@responsive`
3. Use `siteConfig.url` — never hardcode the URL
4. Never submit forms — test field presence and validation only
5. Never use `page.waitForTimeout()` for logic — use Playwright auto-waiting or `waitForSelector`
6. No `any` types — TypeScript strict mode is enforced

---

## Claude Code — Agentic Workflow

When working in Claude Code, these slash commands cover the most common tasks:

```
/analyze-site          → Crawl the live site and refresh site.config.json
/generate-full-suite   → Generate full POM + test coverage from the live site
/run-smoke             → Run smoke tests and display results inline
/update-baseline       → Refresh visual regression baselines
/generate-report       → Parse test-results/results.json and display a summary
```

Sub-agents (`site-analyzer`, `test-generator`) are invoked automatically by these commands.
See [AGENTS.md](./AGENTS.md) and [SKILLS.md](./SKILLS.md) for full documentation.

---

## Contributing

See [.github/CONTRIBUTING.md](./.github/CONTRIBUTING.md) for the full guide.

Quick rules:

1. Branch from `main`: `feat/`, `fix/`, `chore/`, `docs/`, `baseline/`
2. Run `npm run typecheck && npm run lint` before every commit
3. All PRs must pass CI (smoke + navigation + forms + functional + responsive)
4. Visual baseline changes require `npm run baseline` + screenshot review before committing
5. One approval required before merge

---

## Troubleshooting

**Tests fail with network errors or 403** — The target site may be temporarily down or blocking headless browser traffic. Playwright's browser context bypasses most bot-detection; raw `fetch` calls (like `global-setup.ts`) may still receive 403. Smoke tests confirm whether the site is truly unreachable.

**TypeScript errors after adding a page object** — Ensure you added the fixture to `src/fixtures/site.fixture.ts` and ran `npm run typecheck`.

**Visual regression failures after site update** — Run `npm run baseline` to re-capture, review screenshots, then commit `__snapshots__/`.

**Playwright browser not found** — Run `npx playwright install --with-deps chromium`.

**CI fails but passes locally** — Re-run with `CI=1 npm test` locally to reproduce CI conditions (retries enabled, stricter timeouts).

---

*Part of the Phoenix Startup QA Agentic Solutions project. Test infrastructure maintained by Claude Code.*
