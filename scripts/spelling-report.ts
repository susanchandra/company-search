// Makes one-letter mistakes in every company name and counts how often the right name is still found.
// Every missing and swapped letter is tried. For wrong and extra letters, one random letter is
// tried at each position. The random letters are the same on every run.
import { readFileSync } from 'node:fs';
import type { Company } from '../src/data/company.ts';
import { mainWords, nameKey, toWords } from '../src/search/normalise.ts';
import { createSearch } from '../src/search/search.ts';

const companies: Company[] = JSON.parse(
  readFileSync(new URL('../src/data/companies.json', import.meta.url), 'utf8'),
);
const search = createSearch(companies);
const names = [...new Set(companies.map((company) => company.name))];
const shortName = (name: string) => mainWords(toWords(name)).join(' ');

let seed = 1;
function randomLetter(not = ''): string {
  seed = (seed * 48271) % 2147483647;
  const letter = String.fromCharCode(97 + (seed % 26));
  return letter === not ? randomLetter(not) : letter;
}

function* mistakesIn(name: string): Generator<[kind: string, typed: string]> {
  for (let i = 0; i <= name.length; i++) {
    const before = name.slice(0, i);
    yield ['extra', before + randomLetter() + name.slice(i)];
    if (i === name.length) break;
    yield ['missing', before + name.slice(i + 1)];
    yield ['wrong', before + randomLetter(name[i]!.toLowerCase()) + name.slice(i + 1)];
    if (i + 1 < name.length && name[i] !== name[i + 1]) {
      yield ['swapped', before + name[i + 1] + name[i] + name.slice(i + 2)];
    }
  }
}

function report(title: string, typedNames: string[], sameName: (name: string) => string) {
  const counts = new Map<string, { tried: number; top5: number; first: number }>();
  const failures = new Map<string, { count: number; examples: string }>();
  let wrongAnswers = 0;

  for (const name of typedNames) {
    const right = sameName(name);
    for (const [kind, typed] of mistakesIn(name)) {
      const outcome = search(typed);
      const found = outcome.type === 'results' ? outcome.results.map((r) => sameName(r.company.name)) : [];
      const position = found.indexOf(right);

      const count = counts.get(kind) ?? { tried: 0, top5: 0, first: 0 };
      count.tried++;
      if (position === 0) count.first++;
      if (position >= 0 && position < 5) count.top5++;
      else {
        const suggested = outcome.type === 'noMatch' && outcome.suggestions.map(nameKey).includes(shortName(name));
        const what =
          suggested ? 'no match, but offered as "Did you mean"'
          : outcome.type === 'results' ? 'other companies shown instead'
          : 'no match and not suggested';
        if (outcome.type === 'results') wrongAnswers++;
        const failure = failures.get(what) ?? { count: 0, examples: '' };
        failure.count++;
        failure.examples += `\n      "${typed}" (meant ${name}) -> ${found[0] ?? (outcome.type === 'noMatch' ? outcome.suggestions.join(' / ') || 'nothing' : outcome.type)}`;
        failures.set(what, failure);
      }
      counts.set(kind, count);
    }
  }

  const percent = (part: number, whole: number) => `${((100 * part) / whole).toFixed(2)}%`;
  const all = { tried: 0, top5: 0, first: 0 };
  console.log(`\n${title}: ${typedNames.length} names`);
  for (const [kind, count] of counts) {
    console.log(`  ${kind.padEnd(8)} ${count.top5} of ${count.tried} in the top 5 (${percent(count.top5, count.tried)})`);
    all.tried += count.tried;
    all.top5 += count.top5;
    all.first += count.first;
  }
  console.log(`  ALL      ${all.top5} of ${all.tried} in the top 5 (${percent(all.top5, all.tried)}), ${percent(all.first, all.tried)} in first place`);
  console.log(`  Failures: ${all.tried - all.top5}, of which ${wrongAnswers} showed other companies`);
  for (const [what, { count, examples }] of failures) console.log(`    ${what}: ${count}${examples}`);
}

report('Full names, like "Yashodeep Agro Private Limited"', names, nameKey);
report('Short names, like "yashodeep agro"', [...new Set(names.map(shortName))], shortName);
