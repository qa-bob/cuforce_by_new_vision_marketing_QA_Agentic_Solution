---
name: Test failure — framework issue
about: Report a persistent test failure caused by the test framework or selectors, not by the site itself
title: '[TEST] '
labels: test-framework, needs-investigation
assignees: ''
---

## Failing Test

**Test file:** `tests/<category>/<filename>.spec.ts`
**Test name:** <!-- exact test name from Playwright output -->
**Tag:** `@smoke` / `@navigation` / `@forms` / `@functional` / `@visual` / `@responsive`

## Failure Type

- [ ] Consistent failure (fails every run)
- [ ] Flaky — fails intermittently (approximate failure rate: ___ / 10 runs)
- [ ] CI-only failure (passes locally, fails in GitHub Actions)
- [ ] Visual regression — screenshot mismatch after no intentional design change

## Error Output

```
FAILED tests/<category>/<filename>.spec.ts > <describe block> > <test name>

  Error: <error message>

    at <stack trace line>
```

## Environment

| | Value |
|---|---|
| Playwright version | `npm list @playwright/test` output |
| Node.js version | `node --version` output |
| OS | e.g., Windows 11, macOS 14, Ubuntu 22.04 |
| Running in CI | Yes / No |

## Reproduction Steps

1. `npm run test:<category>` or `npx playwright test <file>`
2. Observed: ...

## Suspected Root Cause

- [ ] Selector is stale (site markup changed)
- [ ] Timing issue (element not visible in time)
- [ ] Page object method has a bug
- [ ] Fixture not set up correctly
- [ ] Visual snapshot is outdated (run `/update-baseline` to fix)
- [ ] Other: <!-- describe -->

## Attempts to Fix

<!-- What have you already tried? -->

---

*To report a bug on the CU-Force website itself (not the framework), use the [Bug Report](?template=bug_report.md) template instead.*
