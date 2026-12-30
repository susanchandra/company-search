# Company Search

Find the right company in a list of 600, even if you type the name wrong, use an old name, or do not know that several companies share that name.

**Live page:** https://susanchandra.github.io/company-search/

All 600 companies are made up. This is a sample project, not an official register. It was built with Claude (Claude Code). Claude suggested many of the options, and I chose, changed or approved them. The decisions are listed in [docs/SPEC.md](docs/SPEC.md).

## What it does

- Finds companies by **current name, old name or company number**, including with spelling mistakes.
- **Warns when companies share a name**, and highlights only what differs: "4 companies share this name. Compare the state and date."
- **Says why a company matched** when it is not obvious, for example "Old name: Everline Foods Pvt Ltd".
- Filters by state and status, and always says if a filter is hiding a match.
- When nothing matches, suggests up to 3 names and says what to try next.
- Keeps the search and filters in the link, so a result can be shared.

Try these:

| Search | What it shows |
|---|---|
| `vasundhara steel` | A spelling mistake, corrected |
| `Everline Foods` | An old name. Another company shares the new name |
| `Yashodeep Agro Private Limited` | 4 companies with the same name |
| `Westbrooke Healthcare` | One company's name now, and another company's old name |

## How to run it

You need Node.js 22 (I used 22.14).

```
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Tests for the data, search, filters and warnings |
| `npm run test:browser` | Tests in a real browser. Needs Microsoft Edge |
| `npm run build` | Checks the types and builds the page into `dist` |
| `npm run spelling-report` | Makes one-letter mistakes in every name and counts how often the right name is still found |

## One search, from typing to result

What happens when you type `vasundhara steel`:

1. **Clean the text** ([cleanQuery.ts](src/search/cleanQuery.ts), [normalise.ts](src/search/normalise.ts)). Small letters, no punctuation, "Pvt" becomes "Private", and extras like "M/s" are dropped. This gives two words: `vasundhara` and `steel`.
2. **Is it a company number?** Names have no digits, so a search with no digits cannot be a number. This one has none, so it goes on as a name.
3. **Read each word** ([readQuery.ts](src/search/readQuery.ts), [spelling.ts](src/search/spelling.ts)). All the names use only 40 different words.
   - `vasundhara` is not one of them. The closest is `vasundhra`, one letter away, and nothing else is as close, so it is used.
   - `steel` is the start of `steels`, so it is accepted as a word still being typed.
4. **Find the names** ([search.ts](src/search/search.ts)). A company matches only if its current or old name has every main word. "Private", "Limited" and "India" may be missing, but then the company is listed lower.
5. **Put them in order.** Number, exact name, exact old name, name starts with the search, all words present, then similar spelling. For the same name: Active first, then newest.
6. **Look for shared names** ([lookalikes.ts](src/lookalikes/lookalikes.ts)). The 4 results are two pairs with the same name, so each pair gets a warning that says what to compare.
7. **Show it** ([components](src/components)). The page says: Showing results for "Vasundhra Steel". You typed "vasundhara steel".

## Main decisions

- **No search library.** The names are built from few words, so loose matching mixes companies up. A small search of our own can be explained and tested.
- **Do not guess when unsure.** Words of 4 to 6 letters allow 1 mistake, and longer words allow 2, but only if one word is clearly the closest. If not, the page asks "Did you mean".
- **Current name before old name.** 53 of the 90 old names are now the name of a different company, so both are shown and the old name is labelled.
- **Never hide a doubt.** The page says when a filter hides a match, when a word was corrected, and when a word was not used.
- **Runs only in the browser.** 600 companies is small, so there is no server.
- **The data is checked when the page is built.** One wrong row stops the build.

## What we left out

Logins, a chatbot, charts, a database, a page for each company, bulk upload and dark mode. None of them helps to find the right company.

## Known limits, with real numbers

The spelling report makes one-letter mistakes in every name. It tries every missing letter and every swap of two neighbouring letters. For wrong and extra letters, it tries one random letter at each position, not all 26. The random letters are the same on every run.

| Typed | Right name in the top 5 | Failed | Showed only wrong companies |
|---|---|---|---|
| Full names, like "Yashodeep Agro Private Limited" | 57,102 of 57,152 (99.91%) | 50 | 0 |
| Short names, like "yashodeep agro" | 17,456 of 17,460 (99.98%) | 4 | 0 |

- All 54 failures gave a "Did you mean" list instead. Most are a mistake in "India", or a short word that could be two things: "aaro" could be "agro" or the start of "aarohan".
- These numbers are for one mistake in made-up names. Real names are more varied, so real results would be lower.
- Company names must be typed in English letters. Hindi digits work, but Hindi words do not.
- The letter O typed for zero in a company number is not corrected.
- With a phone 6 times slower than my laptop (simulated), most letters take under 0.1 seconds. The letter that first brings up a long list can take 0.2 to 0.5 seconds.
- Not tested: iPhone Safari, Firefox and a real screen reader.

## What changes for 40 lakh companies

The page now downloads all the companies, about 185 bytes each. For 40 lakh, that is about 740 MB, so it cannot stay in the browser.

1. **Move the data and the search to a server.** The page sends the search and gets back 20 results at a time.
2. **Use an index instead of checking every company.** For example, PostgreSQL with trigram search, or OpenSearch. The index finds a few hundred likely companies, and our own rules then put them in order.
3. **Rethink the spelling rule.** With 40 words, one is usually clearly the closest. With lakhs of words, many are close, so the page would ask "Did you mean" more often, and use how common each word is.
4. **Count shared names in advance.** Store the number of companies with each name, so the warning stays fast.
5. **Send fewer requests.** Wait for a short pause in typing, and keep common answers ready.
6. **Update the data every day**, and set aside wrong rows for checking instead of stopping everything.
7. **Learn from failed searches.** Record searches that found nothing, without personal details, and test changes against them.

What stays the same: the order of results, the warning, the labels and the page design.
