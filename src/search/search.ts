import type { Company } from '../data/company.ts';
import { cleanQuery, findUnusedWords, isOnlySymbols } from './cleanQuery.ts';
import { isCommon, mainWords, toTitle, toWords } from './normalise.ts';
import { readQuery, totalMistakes, type ReadWord } from './readQuery.ts';
import { countMistakes } from './spelling.ts';
import { findState } from './stateInQuery.ts';
import { suggest } from './suggest.ts';
import { MATCH_KINDS, type MatchKind, type SearchOutcome, type SearchResult } from './types.ts';

/** In letters and digits. Names are about 50 at most, so anything much longer cannot match. */
const LONGEST_QUERY = 100;
const NUMBER_LENGTH = 21;
const SHORTEST_NUMBER_PART = 4;

type Name = { words: string[]; text: string; main: string };
type IndexedCompany = { company: Company; name: Name; oldName: Name | null };
type Match = SearchResult & {
  /** The name that matched, used to keep companies with the same name next to each other. */
  matched: Name;
  /** How many typed common words ("Private", "Limited", "India") this name lacks. */
  missingCommonWords: number;
};

/** Prepares the companies once, and returns the function that searches them. */
export function createSearch(companies: Company[]): (query: string) => SearchOutcome {
  const index = companies.map((company) => ({
    company,
    name: toName(company.name),
    oldName: company.oldName ? toName(company.oldName) : null,
  }));
  const allNames = index.flatMap(({ name, oldName }) => (oldName ? [name, oldName] : [name]));
  const knownWords = [...new Set(allNames.flatMap((name) => name.words))];
  const knownMainWords = mainWords(knownWords);
  const suggestions = [...new Set([...knownMainWords, ...allNames.map((name) => name.main)])];

  const search = (query: string): SearchOutcome => {
    if (!query.trim()) return { type: 'empty' };
    if (isOnlySymbols(query)) return { type: 'onlySymbols' };

    const typed = cleanQuery(query);
    const letters = typed.join('');
    if (letters.length === 0 && findUnusedWords(query).length > 0) return { type: 'notEnglish' };
    if (letters.length < 2) return { type: 'needMore' };
    if (letters.length > LONGEST_QUERY) return { type: 'tooLong' };

    if (/^\d+$/.test(letters) && letters.length < SHORTEST_NUMBER_PART) return { type: 'needMore' };
    const byNumber = searchNumbers(letters.toUpperCase(), index);
    if (byNumber.length > 0) return toOutcome(byNumber);

    const words = readQuery(typed, knownWords);
    if (words?.every((word) => isCommon(word.text))) return { type: 'needMore' };
    const byName = words ? searchNames(words, index) : [];
    if (words && byName.length > 0) {
      const corrected = totalMistakes(words) > 0 && toTitle(words.map((word) => word.text));
      return corrected ? { ...toOutcome(byName), corrected } : toOutcome(byName);
    }

    // State names are never part of a company name, so leave them out of what we suggest.
    const found = findState(typed);
    if (found && search(found.rest.join(' ')).type === 'results') {
      const name = toTitle(found.rest);
      return { type: 'noMatch', suggestions: [name], inState: { name, state: found.state } };
    }
    return { type: 'noMatch', suggestions: suggest(mainWords(found?.rest ?? typed), suggestions) };
  };
  return search;
}

function toName(name: string): Name {
  const words = toWords(name);
  return { words, text: words.join(' '), main: mainWords(words).join(' ') };
}

// ---- Company numbers ----

function searchNumbers(typed: string, index: IndexedCompany[]): Match[] {
  // Names contain no digits, so without one this cannot be a company number.
  if (!/\d/.test(typed) || typed.length < SHORTEST_NUMBER_PART) return [];

  const collect = (kind: MatchKind, matches: (number: string) => boolean) =>
    index
      .filter(({ company }) => matches(company.number))
      .map(({ company, name }) => ({ company, kind, matched: name, missingCommonWords: 0 }));

  const exact = collect('numberExact', (number) => number === typed);
  if (exact.length > 0) return exact;
  const part = collect('numberPart', (number) => number.includes(typed));
  if (part.length > 0) return part;
  if (Math.abs(typed.length - NUMBER_LENGTH) > 1) return [];
  return collect('numberClose', (number) => countMistakes(typed, number) === 1);
}

// ---- Names ----

function searchNames(words: ReadWord[], index: IndexedCompany[]): Match[] {
  return index.flatMap(({ company, name, oldName }) => {
    const matches: Match[] = [];
    const byName = matchName(words, name);
    if (byName) {
      const kind = ({ exact: 'nameExact', starts: 'nameStarts', words: 'nameWords', similar: 'nameSimilar' } as const)[byName.how];
      matches.push({ company, kind, matched: name, missingCommonWords: byName.missingCommonWords });
    }
    const byOldName = oldName && matchName(words, oldName);
    if (byOldName) {
      const kind = ({ exact: 'oldNameExact', starts: 'oldNameStarts', words: 'oldNameWords', similar: 'oldNameSimilar' } as const)[byOldName.how];
      matches.push({ company, kind, matched: oldName, missingCommonWords: byOldName.missingCommonWords });
    }
    // If both names match, keep only the stronger reason.
    return matches.sort(strongestFirst).slice(0, 1);
  });
}

function matchName(words: ReadWord[], name: Name) {
  const found = (word: ReadWord) =>
    name.words.some((other) => (word.unfinished ? other.startsWith(word.text) : other === word.text));

  // Every main word must be there. A missing "Private", "Limited" or "India" only lowers the result.
  const missing = words.filter((word) => !found(word));
  if (missing.some((word) => !isCommon(word.text))) return null;
  // "p" alone must not match every "Private Limited".
  const typedStarts = words.filter((word) => !isCommon(word.text)).map((word) => word.text);
  if (!typedStarts.some((start) => mainWords(name.words).some((word) => word.startsWith(start)))) return null;

  const text = words.map((word) => word.text).join(' ');
  const how =
    totalMistakes(words) > 0 ? 'similar'
    : name.text === text ? 'exact'
    : name.text.startsWith(text) ? 'starts'
    : 'words';
  return { how, missingCommonWords: missing.length } as const;
}

// ---- Order ----

function toOutcome(matches: Match[]) {
  const results = matches.sort(strongestFirst).map(({ company, kind }) => ({ company, kind }));
  return { type: 'results' as const, results };
}

function strongestFirst(a: Match, b: Match): number {
  return (
    MATCH_KINDS.indexOf(a.kind) - MATCH_KINDS.indexOf(b.kind) ||
    a.missingCommonWords - b.missingCommonWords ||
    a.matched.main.localeCompare(b.matched.main) ||
    // Without "India" first. If India was typed, names without it are already lower,
    // because a missing common word was counted above.
    Number(a.matched.words.includes('india')) - Number(b.matched.words.includes('india')) ||
    a.matched.words.length - b.matched.words.length ||
    a.matched.text.localeCompare(b.matched.text) ||
    // The same name: Active first, then newest (spec decision 2).
    Number(b.company.status === 'Active') - Number(a.company.status === 'Active') ||
    b.company.incorporated.localeCompare(a.company.incorporated)
  );
}
