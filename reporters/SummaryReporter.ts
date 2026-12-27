import { appendFileSync, writeFileSync } from 'fs';
import type { FullResult, Reporter, Suite, TestCase } from '@playwright/test/reporter';
import { stripAnsi, triage } from './triage';

const SLOWEST_COUNT = 3;

/**
 * Writes a short Markdown summary: failures with a likely cause, flaky tests and the slowest tests.
 * On GitHub Actions it appears on the run page. Locally it is saved as test-summary.md.
 */
export default class SummaryReporter implements Reporter {
  private suite?: Suite;

  onBegin(_config: unknown, suite: Suite): void {
    this.suite = suite;
  }

  onEnd(result: FullResult): void {
    const tests = this.suite?.allTests() ?? [];
    if (!tests.some((test) => test.results.length)) return; // e.g. `playwright test --list`

    const summary = this.buildSummary(tests, result);
    const githubSummary = process.env.GITHUB_STEP_SUMMARY;
    if (githubSummary) appendFileSync(githubSummary, summary);
    else writeFileSync('test-summary.md', summary);
  }

  printsToStdio(): boolean {
    return false;
  }

  private buildSummary(tests: TestCase[], result: FullResult): string {
    const byOutcome = (outcome: ReturnType<TestCase['outcome']>) =>
      tests.filter((test) => test.outcome() === outcome);
    const failed = byOutcome('unexpected');
    const flaky = byOutcome('flaky');

    const lines = [
      `## Test run: ${result.status}`,
      '',
      '| Passed | Failed | Flaky | Skipped | Duration |',
      '|---|---|---|---|---|',
      `| ${byOutcome('expected').length} | ${failed.length} | ${flaky.length} | ${byOutcome('skipped').length} | ${seconds(result.duration)} |`,
      '',
    ];

    if (failed.length) lines.push(...problemTable('Failed', failed));
    if (flaky.length) lines.push(...problemTable('Flaky (failed, then passed on retry)', flaky));

    const slowest = tests
      .map((test) => ({ test, duration: Math.max(0, ...test.results.map((r) => r.duration)) }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, SLOWEST_COUNT);
    lines.push('### Slowest tests', '', '| Test | Time |', '|---|---|');
    lines.push(...slowest.map(({ test, duration }) => `| ${name(test)} | ${seconds(duration)} |`), '');

    return lines.join('\n') + '\n';
  }
}

function problemTable(title: string, tests: TestCase[]): string[] {
  const rows = tests.map((test) => {
    const message = test.results.find((r) => r.error)?.error?.message ?? '';
    const firstLine = stripAnsi(message).split('\n')[0];
    return `| ${name(test)} | ${triage(message)} | ${escapeCell(firstLine)} |`;
  });
  return [`### ${title}`, '', '| Test | Likely cause | Error |', '|---|---|---|', ...rows, ''];
}

function name(test: TestCase): string {
  // titlePath() is ['', project, file, ...describes, title]
  const [, project, , ...titles] = test.titlePath();
  return escapeCell(`[${project}] ${titles.join(' › ')}`);
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/</g, '&lt;');
}

function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}
