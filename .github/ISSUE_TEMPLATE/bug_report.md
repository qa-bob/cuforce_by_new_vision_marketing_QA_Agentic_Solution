---
name: Bug report — site issue found by tests
about: Report a bug in the CU-Force website discovered during automated test execution
title: '[BUG] '
labels: bug, site-issue
assignees: ''
---

## Test That Caught This Bug

**Test file:** `tests/<category>/<filename>.spec.ts`
**Test name:** <!-- exact test name from Playwright output -->
**Tag:** `@smoke` / `@navigation` / `@forms` / `@functional` / `@visual` / `@responsive`

## What the Test Expected

<!-- Describe the assertion that failed — what was the test checking? -->

## What Actually Happened

<!-- Paste the full test failure output here -->

```
Error: <error message>

  <stack trace>
```

## Steps to Reproduce

1. Run: `npx playwright test <test-file> --project=chromium-desktop`
2. Observe failure

## Browser / Project

- [ ] `chromium-desktop` (1280×720)
- [ ] `mobile-chrome` (390×844)
- [ ] `tablet` (768×1024)
- [ ] All projects

## Page / URL Affected

<!-- e.g., https://cu-force.com/contact -->

## Screenshot or Video

<!-- Playwright captures failure screenshots in test-results/. Attach here if available. -->

## Suggested Site Fix

<!-- Optional: what change on the site itself would make this test pass again? -->

---

*To report a problem with the test framework (not the site), use the [Test Failure](?template=test_failure.md) template instead.*
