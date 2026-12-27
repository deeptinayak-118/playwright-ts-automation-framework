export type Cause =
  | 'Site or network problem'
  | 'Element covered by another'
  | 'Locator matches several elements'
  | 'Element not found'
  | 'Wrong value'
  | 'Timed out'
  | 'Unknown';

// Order matters: the first match wins, so specific causes come before general ones.
const RULES: ReadonlyArray<[RegExp, Cause]> = [
  [/net::ERR_|NS_ERROR_|ECONNREFUSED|ECONNRESET|ENOTFOUND|returned HTTP \d+/, 'Site or network problem'],
  [/intercepts pointer events/, 'Element covered by another'],
  [/strict mode violation/, 'Locator matches several elements'],
  [/element\(s\) not found/, 'Element not found'],
  [/expect\(/, 'Wrong value'],
  [/waiting for (locator|getBy)/, 'Element not found'],
  [/timeout.*exceeded/i, 'Timed out'],
];

export function stripAnsi(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

/** Suggests a likely cause from an error message. It is a starting point, not a diagnosis. */
export function triage(message: string): Cause {
  const clean = stripAnsi(message);
  return RULES.find(([pattern]) => pattern.test(clean))?.[1] ?? 'Unknown';
}
