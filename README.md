# Playwright TypeScript Automation Framework

[![Playwright Tests](https://github.com/deeptinayak-118/playwright-ts-automation-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/deeptinayak-118/playwright-ts-automation-framework/actions/workflows/playwright.yml)

UI and API tests for [automationexercise.com](https://automationexercise.com), a public practice shop, built with Playwright and TypeScript.

## What it covers

| Area | Tests |
|---|---|
| Login | valid login and logout, wrong password, unknown user |
| Products | listing, search (data-driven), product details checked against the API |
| Cart | add, quantity, remove |
| Checkout | full purchase by a registered user, guest asked to log in |
| Products API | list, search, unsupported method, missing parameter |
| Account API | create, verify, delete, negative cases |

## Failure triage reporter

A custom Playwright reporter ([`reporters/SummaryReporter.ts`](reporters/SummaryReporter.ts)) turns a test run into a short summary: what failed, the likely cause, which tests were flaky and which were slowest. On GitHub Actions it appears on the run page, so nobody has to dig through logs first. Locally it is saved as `test-summary.md`.

Example output from tests broken on purpose:

| Test | Likely cause | Error |
|---|---|---|
| wrong text | Wrong value | expect(locator).toHaveText(expected) failed |
| missing | Element not found | locator.click: Timeout 500ms exceeded. |
| covered | Element covered by another | locator.click: Timeout 900ms exceeded. |
| down | Site or network problem | page.goto: net::ERR_CONNECTION_REFUSED |

"missing" and "covered" show the same timeout error, but need different fixes. The cause comes from simple pattern rules in [`reporters/triage.ts`](reporters/triage.ts), which have their own unit tests. It is a starting point for investigation, not a diagnosis.

## Design decisions

- **Users are created through the API.** The `registeredUser` fixture creates an account before a test and deletes it afterwards. Tests never share data, so they can run in parallel.
- **Page objects hold locators and actions; tests hold assertions.** Tests use `expect(locator)`, which retries, instead of one-time checks like `isVisible()`.
- **No wrapper around `click` or `fill`.** Playwright already waits for elements to be ready.
- **Ad requests are blocked** in the `page` fixture, because ads on the demo site cover buttons and make clicks flaky.
- **API tests check `responseCode` in the body.** This API returns HTTP 200 even for errors.

## Structure

```
api/         API client
fixtures/    custom fixtures: page objects, API client, test user
pages/       page objects
reporters/   failure triage reporter
tests/api/   API tests
tests/ui/    UI tests: Chromium, Firefox and WebKit
tests/unit/  unit tests for the triage rules
utils/       test data builder
```

## Run it

Needs Node.js 20 or later.

```bash
git clone https://github.com/deeptinayak-118/playwright-ts-automation-framework.git
cd playwright-ts-automation-framework
npm ci
npx playwright install
npm test
```

| Command | Runs |
|---|---|
| `npm run test:api` | API tests only |
| `npm run test:ui` | UI tests in Chromium |
| `npm run test:unit` | unit tests for the triage rules |
| `npm run test:smoke` | tests tagged `@smoke` |
| `npm run typecheck` | TypeScript check |
| `npm run report` | opens the last HTML report |

To test another environment, copy `.env.example` to `.env` and change `BASE_URL`.

## CI

GitHub Actions type-checks the code and runs all tests on every push and pull request to `main`. The HTML report is saved as an artifact. Failed tests are retried twice, with a trace recorded on the first retry.

## Author

**Deepti Nayak**, QA Automation Engineer
