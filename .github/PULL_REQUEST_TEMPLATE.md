## Summary

<!-- One or two sentences describing what this PR changes and why. -->

## Type of Change

- [ ] New test coverage (feature or page not previously tested)
- [ ] Bug fix — test was failing or flaky (explain root cause below)
- [ ] Selector update — site changed, selectors needed updating
- [ ] Refactor — no behavior change (explain what improved)
- [ ] Dependency update
- [ ] Visual baseline update
- [ ] Documentation or config change

## Root Cause (bug fixes only)

<!-- What was failing and why? What changed in the site or framework that caused it? -->

## What Was Tested

<!-- List the specific scenarios, pages, or interactions this PR adds or fixes coverage for. -->

---

## Checklist

### Code Quality
- [ ] `npm run typecheck` passes with no errors
- [ ] `npm run lint` passes with no errors
- [ ] All new tests are tagged with at least one `@tag`
- [ ] No hardcoded URLs — `siteConfig.url` used throughout
- [ ] No form submissions in tests
- [ ] No `page.waitForTimeout()` used for logic

### Architecture
- [ ] New page/section logic is in a page object class in `src/pages/` — not inline in spec files
- [ ] New page object registered in `src/fixtures/site.fixture.ts` (if applicable)
- [ ] All tests import `{ test, expect }` from `@fixtures/site.fixture`
- [ ] No `expect()` calls inside page object methods

### CI
- [ ] All existing CI jobs pass on this branch
- [ ] New tests pass locally across all three projects: `chromium-desktop`, `mobile-chrome`, `tablet`

### Visual Changes (if applicable)
- [ ] `npm run baseline` was run locally to refresh snapshots
- [ ] Each updated screenshot was reviewed manually before staging
- [ ] Before/after screenshots attached below

---

## Before / After Screenshots

<!-- For visual baseline updates — paste before (left) and after (right) images here. -->

---

## Related Issues

<!-- Closes #<issue-number> -->
