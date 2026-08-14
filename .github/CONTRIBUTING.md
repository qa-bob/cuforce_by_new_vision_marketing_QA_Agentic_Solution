# Contributing to CU-Force QA Agentic Solution

This guide defines how human contributors (and Claude Code) work with this repository. Following these rules keeps tests reliable, maintainable, and CI-safe.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Branch Naming](#branch-naming)
3. [Commit Messages](#commit-messages)
4. [Pull Request Process](#pull-request-process)
5. [Test Requirements](#test-requirements)
6. [Architecture Rules](#architecture-rules)
7. [Code Style](#code-style)
8. [Slash Commands for Common Tasks](#slash-commands-for-common-tasks)

---

## Getting Started

```bash
# 1. Clone
git clone <repo-url>
cd cuforce_by_new_vision_marketing_QA_Agentic_Solution

# 2. Install
npm install
npx playwright install --with-deps chromium

# 3. Verify
npm run typecheck
npm run test:smoke
```

See the main [README](../README.md) for full setup instructions.

---

## Branch Naming

Use `type/short-description` (lowercase, hyphens):

| Prefix | When to use | Example |
|---|---|---|
| `feat/` | New test coverage or new page object | `feat/add-pricing-page-tests` |
| `fix/` | Fix a failing or flaky test | `fix/contact-form-selector-mobile` |
| `chore/` | Deps, config, tooling | `chore/bump-playwright-1.45` |
| `refactor/` | Restructure without behavior change | `refactor/extract-footer-page-object` |
| `docs/` | README, AGENTS.md, SKILLS.md, comments | `docs/update-contributing-guide` |
| `baseline/` | Visual snapshot refresh | `baseline/refresh-after-redesign-june` |

---

## Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): short description in imperative mood

Optional body — explain WHY, not what. Reference issue numbers here.
Closes #42
```

**Examples:**
```
feat(functional): add homepage hero and CTA tests
fix(navigation): correct mobile menu toggle selector after site update
chore(deps): bump @playwright/test to 1.45.0
docs(readme): add troubleshooting section for 403 site errors
baseline(visual): refresh desktop snapshots after June redesign
```

**Rules:**
- Subject line ≤ 72 characters
- Imperative mood: "add", not "adds" or "added"
- Body is optional but encouraged for non-obvious changes

---

## Pull Request Process

1. **Push your branch and open a draft PR** — lets CI start early
2. **Fill in every item in the PR template** checklist
3. **All CI jobs must be green before requesting review:**
   - smoke, navigation, forms, functional, responsive
4. **Visual baseline changes require:**
   - Running `npm run baseline` locally
   - Reviewing each updated screenshot manually
   - Attaching before/after images in the PR description
5. **One team approval** required before merge
6. **Squash merge** — keeps `main` history clean and bisectable

---

## Test Requirements

### Every new test must:

- [ ] Be tagged with at least one: `@smoke`, `@navigation`, `@forms`, `@functional`, `@visual`, `@responsive`
- [ ] Import `{ test, expect }` from `@fixtures/site.fixture` — **not** from `@playwright/test`
- [ ] Use page object methods, not raw `page.locator()` calls in the spec body
- [ ] Navigate via `siteConfig.url` — never a hardcoded URL string
- [ ] Pass `npm run typecheck` (strict TypeScript, no implicit `any`)
- [ ] Include a meaningful message string in `expect(value, 'message')`

### Tests must NOT:

- [ ] Submit forms (`form.submit()`, clicking submit, intercepting POST requests)
- [ ] Create accounts or enter real usernames and passwords
- [ ] Use `page.waitForTimeout()` for logic (only acceptable for animation-settling in `@visual` tests)
- [ ] Call `expect()` from inside a page object method

### When adding coverage for a new page:

1. Create `src/pages/<name>.page.ts` — extend `BasePage`, typed locator properties, action methods only
2. Add the fixture to `src/fixtures/site.fixture.ts`
3. Write tests in `tests/<appropriate-category>/<name>.spec.ts`
4. Run `npm run typecheck` before committing

---

## Architecture Rules

### Page Object Model

```typescript
// CORRECT
export class PricingPage extends BasePage {
  readonly pricingCards: Locator;
  readonly ctaButtons: Locator;

  constructor(page: Page, config: SiteConfig) {
    super(page, config);
    this.pricingCards = page.locator('[class*="pricing-card"]');
    this.ctaButtons = this.pricingCards.locator('a, button');
  }

  async selectPlan(planName: string): Promise<void> {
    await this.pricingCards.filter({ hasText: planName }).click();
  }
}

// WRONG: assertions in page object
async verifyPricingVisible(): Promise<void> {
  await expect(this.pricingCards).toBeVisible(); // belongs in the test file
}
```

### Selector Preference Order

1. `getByRole('button', { name: 'Get Started' })` — ARIA role + accessible name (most stable)
2. `getByTestId('pricing-card')` — `data-testid` attribute
3. `getByText('Get Started')` — visible text match
4. `[class*="pricing-card"]` — partial class name (more stable than exact class)
5. `div.PricingCard` — avoid; breaks on CSS-module hash changes

---

## Code Style

- **TypeScript strict mode** — `noImplicitAny`, strict null checks, all properties typed
- **No comments** unless the WHY is non-obvious (a hidden constraint, a workaround for a specific bug, behavior that would surprise a reader)
- **async/await** throughout — no `.then()` chains
- **ESLint** — run `npm run lint` and fix all errors before committing
- **Path aliases** — use `@pages/`, `@fixtures/`, `@utils/`, `@site-types/` in imports

---

## Slash Commands for Common Tasks

When using Claude Code, these commands automate the most common contributor workflows without requiring manual scripting:

```
/analyze-site          → Refresh site.config.json from the live site
/generate-full-suite   → Generate missing page objects and tests
/run-smoke             → Quick health check
/update-baseline       → Refresh visual baselines after design changes
/generate-report       → Summarize the last test run
```

Full documentation in [SKILLS.md](../SKILLS.md).
