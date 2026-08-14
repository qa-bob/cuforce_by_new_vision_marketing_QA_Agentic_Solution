# Agents

This project uses Claude Code sub-agents to automate site analysis and test generation.
Agent definitions live in `.claude/agents/` and are invoked automatically by slash commands
(see [SKILLS.md](./SKILLS.md)) or by Claude Code when it determines an agent is the right tool.

---

## site-analyzer

**File:** `.claude/agents/site-analyzer.md`
**Invoked by:** `/analyze-site`

**Purpose:** Crawl a live website and produce a fully-populated `site.config.json` — the single source of truth that drives all test selectors, flags, and expected values in this framework.

### When Claude Code Invokes It

- Onboarding a new company repo (first-time configuration)
- Verifying an existing `site.config.json` is still accurate after a site redesign
- When `expectedNavItems` is empty and tests rely on real nav selectors
- When the `/analyze-site` command is run explicitly

### Inputs

| Input | Required | Description |
|---|---|---|
| `url` | Yes | Target site URL (defaults to `site.config.json → url`) |
| `companyName` | No | Override the company name (otherwise inferred from `<title>`) |

### Output

A valid `site.config.json` object with all fields populated, plus:
- An **issues checklist** of anything that should be fixed on the site (missing meta description, no h1, etc.)
- A **confidence assessment** (High / Medium / Low) with reasoning

### Key Behaviors

- Resolves redirect chains to the canonical URL before inspection
- Waits for `networkidle` + 2 s before DOM inspection (handles SPAs and lazy hydration)
- Dismisses cookie/consent banners before extracting nav or form structure
- Checks `/contact`, `/contact-us`, and `/get-in-touch` when searching for a contact form
- Sets `skipVisual: true` only if the site has unpaused CSS animations or rotating/random content
- Sets `auth.required: true` if any page load redirects to a URL containing `login`, `signin`, or `auth`
- Falls back to `expectedNavItems: []` if nav cannot be reliably extracted (documents why)

---

## test-generator

**File:** `.claude/agents/test-generator.md`
**Invoked by:** `/generate-full-suite`

**Purpose:** Read a populated `site.config.json`, inspect the live site, and generate site-specific Playwright test files and page object classes that go beyond the generic shared suites.

### When Claude Code Invokes It

- Initial project setup — generating the first real test coverage
- A site has unique functionality not covered by the generic suites (pricing calculator, demo booking, video embeds, tabbed content)
- Regression tests are needed for a newly discovered bug
- The site structure changed enough that existing selectors fail across multiple files

### Inputs

| Input | Required | Description |
|---|---|---|
| `siteConfig` | Yes | Populated `site.config.json` for the target site |
| `testScenarios` | No | Plain-English description of specific scenarios to cover |
| `pagesToTest` | No | Specific paths to exercise (e.g., `/features`, `/pricing`) |

### Output

TypeScript files written to:
- `src/pages/<name>.page.ts` — new or updated page object classes
- `tests/custom/<scenario>.spec.ts` — site-specific test specs
- `src/fixtures/site.fixture.ts` — updated to expose new page objects

### Key Behaviors

- Always imports `{ test, expect }` from `@fixtures/site.fixture`
- Tags all generated tests with `@custom` plus the most relevant base tag
- Uses real selectors from live HTML — no generic placeholders
- Adds site-specific locators to existing page objects rather than using raw `page.locator()` in spec bodies
- Validates TypeScript with `npx tsc --noEmit` and fixes errors before reporting done
- Never generates code that submits a form or enters credentials

---

## How Claude Code Selects Agents

Agents are loaded from `.claude/agents/` at the start of each session.
Claude Code selects them based on task context:

1. `/analyze-site` → `site-analyzer`
2. `/generate-full-suite` → `site-analyzer` (if `site.config.json` is stale or empty), then `test-generator`
3. Claude Code may chain both agents: analyze → generate → typecheck → report

---

## Rules for Agent-Written Code

All code produced by agents must satisfy the same standards as human-written code:

- TypeScript strict mode (`noImplicitAny`, strict null checks)
- POM conventions: locators as class properties, no assertions in page objects
- Test tags present on every test
- `siteConfig.url` used for navigation (no hardcoded URLs)
- No form submission
- No `page.waitForTimeout()` for logic

---

## Adding a New Agent

1. Create `.claude/agents/<name>.md` following the format of the existing files.
2. Document it in this file: Purpose, Invoked by, When used, Inputs, Output, Key behaviors.
3. If the agent is user-facing, create a matching `.claude/commands/<command>.md` and document it in [SKILLS.md](./SKILLS.md).
