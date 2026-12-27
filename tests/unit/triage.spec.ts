import { test, expect } from '@playwright/test';
import { triage } from '../../reporters/triage';

const cases: Array<[string, string]> = [
  ['page.goto: net::ERR_CONNECTION_REFUSED at https://example.com', 'Site or network problem'],
  ['locator.click: Timeout 15000ms exceeded.\n<div> intercepts pointer events', 'Element covered by another'],
  ["locator.click: Error: strict mode violation: getByRole('link') resolved to 2 elements", 'Locator matches several elements'],
  ['expect(locator).toBeVisible() failed\nError: element(s) not found', 'Element not found'],
  ["locator.click: Timeout 15000ms exceeded.\nwaiting for locator('#buy')", 'Element not found'],
  ['expect(locator).toHaveText(expected) failed\nReceived: "2"', 'Wrong value'],
  ['Test timeout of 60000ms exceeded.', 'Timed out'],
  ['Something else broke', 'Unknown'],
];

for (const [message, cause] of cases) {
  test(`triage: "${message.split('\n')[0]}" is "${cause}"`, () => {
    expect(triage(message)).toBe(cause);
  });
}

test('triage ignores terminal colours', () => {
  expect(triage('\u001b[31mexpect\u001b[39m(received).toBe(expected)')).toBe('Wrong value');
});
