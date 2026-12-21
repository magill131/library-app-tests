import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

type Target = 'live' | 'local';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const formatDate = (date: Date) =>
  date.toLocaleString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

/** Writes results by manual test case ID to results/{target}.md and, if there is a README.md, to its matching section. */
export default class ResultsReporter implements Reporter {
  private readonly target: Target;
  private readonly rows = new Map<string, string>();
  private passed = 0;

  constructor(options: { target: Target }) {
    this.target = options.target;
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const id = test.title.match(/TC-[A-Z]+-\d+/)?.[0] ?? 'No ID';
    const title = test.title.replace(`${id} `, '');
    if (result.status === 'passed') this.passed++;
    const seconds = (result.duration / 1000).toFixed(1);
    this.rows.set(test.id, `| ${id} | ${capitalize(title)} | ${capitalize(result.status)} | ${seconds} s |`);
  }

  onEnd(result: FullResult) {
    if (this.rows.size === 0) return;
    const table = [
      `**Last run:** ${formatDate(result.startTime)} UTC`,
      '',
      `**Result: ${this.passed} of ${this.rows.size} tests passed.**`,
      '',
      '| Test case | Scenario | Result | Duration |',
      '|---|---|---|---|',
      ...this.rows.values(),
    ].join('\n');

    mkdirSync('results', { recursive: true });
    const name = this.target === 'live' ? 'Live app' : 'Practice app';
    writeFileSync(`results/${this.target}.md`, `# ${name} results\n\n${table}\n`);
    this.updateReadme(table);
  }

  private updateReadme(table: string) {
    if (!existsSync('README.md')) return;
    const startMarker = `<!-- ${this.target}:start -->`;
    const readme = readFileSync('README.md', 'utf8');
    const start = readme.indexOf(startMarker);
    const end = readme.indexOf(`<!-- ${this.target}:end -->`);
    if (start === -1 || end === -1) return;
    writeFileSync('README.md', `${readme.slice(0, start + startMarker.length)}\n${table}\n${readme.slice(end)}`);
  }
}
