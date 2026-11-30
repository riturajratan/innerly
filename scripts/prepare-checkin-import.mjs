import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function prepareCheckinImport(rows, today = new Date().toISOString().slice(0, 10)) {
  if (!Array.isArray(rows) || !rows.length) throw new Error('Expected a nonempty array of daily check-in totals.');
  const days = new Set();

  const statements = rows.map((row, index) => {
    const invalid = message => new Error(`Row ${index + 1}: ${message}`);
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
        Object.keys(row).some(key => !['day', 'starts', 'completions'].includes(key))) {
      throw invalid('Provide only day, starts and completions fields.');
    }

    const { day, starts = 0, completions } = row;
    const date = typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
      ? new Date(`${day}T00:00:00.000Z`)
      : new Date(NaN);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day || day >= today) {
      throw invalid('Use a valid past UTC date in YYYY-MM-DD format.');
    }
    if (days.has(day)) throw invalid('This date occurs more than once.');
    if (![starts, completions].every(value => Number.isSafeInteger(value) && value >= 0)) {
      throw invalid('Counts must be nonnegative whole numbers.');
    }
    days.add(day);

    return `INSERT INTO checkin_daily_totals(day, starts, completions) VALUES ('${day}', ${starts}, ${completions}) ON CONFLICT(day) DO NOTHING;`;
  });
  return statements.join('\n') + '\n';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [input] = process.argv.slice(2);
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/prepare-checkin-import.mjs daily-totals.json');
    const rows = JSON.parse(await readFile(input, 'utf8'));
    process.stdout.write(prepareCheckinImport(rows));
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'The input file must contain valid JSON.' : error.message);
    process.exitCode = 1;
  }
}
