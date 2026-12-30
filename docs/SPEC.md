# Company Search: project spec

> Drafted with Claude from the FileSure take-home brief and an analysis of `companies.csv`.
> The planning chat is in `ai-chats/`. For the product decisions in section 4, Claude suggested many of the options, and Susan chose, changed or approved them.

## 1. Goal

Build one web page that finds the right company in a list of 600 made-up companies, even when the user types the name wrong, uses an old name, or does not know that several companies share that name.

**Users:** chartered accountants, lawyers and business owners. They are busy, not technical, and picking the wrong company has a real cost for them.

**Quality bar:** it should feel ready to go live tomorrow. A first-time visitor should understand it with no instructions.

**Time budget:** about 3 hours of build work. Small and solid beats large and fragile.

## 2. What it must do

1. Find companies by current name, old name or company number, including with spelling mistakes.
2. Show enough on each result to tell two similar companies apart.
3. Filter by state and by status.
4. Say clearly when nothing matches, and what to try next.
5. Work well on a phone and on a laptop.
6. Handle empty, wrong and very long input properly.

### Two additions, and no more

- **Look-alike warning.** When several results share a name, say so above them, for example "4 companies share this name. Compare the state and date." Name and highlight only the details (state, status, date) that really differ in that group. If state and year are the same, say "full date". If filters hide some of them, say so: "4 companies share this name, 3 are hidden by your filters." Then compare only the ones still showing. When a search by old name or number finds a company whose current name others share, say "1 other company has this name" with a button to see them all, and say if filters hide any.
- **"Why this matched".** Only where it helps:
  - Old-name matches always get a label: "Old name: Westbrooke Healthcare Private Limited".
  - A reason that is the same for every result is said once, above the results: "Showing results for “Everline”. You typed “everyliny”.".

### Not building

Logins, a chatbot, charts, a database, a separate company page, bulk upload, dark mode. Suggest one only if a requirement cannot be met without it.

## 3. The data

File: `data/companies.csv`, 600 rows. Columns: `company_number, name, old_name, state, incorporated, status, paid_up_capital_inr`.

- 10 states: Delhi, Gujarat, Karnataka, Kerala, Maharashtra, Rajasthan, Tamil Nadu, Telangana, Uttar Pradesh, West Bengal.
- 4 statuses: Active, Amalgamated, Strike Off, Under Liquidation.
- Every company number is unique and 21 characters long. No blanks except `old_name`.
- **308 companies share their exact name with at least one other.** The largest group has 5. Counting "(India)" and "India" as the same name (decision 7), it is 321.
- 57 still clash after adding the state. 16 still clash after adding the status too. Adding the incorporation year separates all of them.
- One pair shares name, state and year: the two Everline Agro Private Limited companies in Gujarat, both from 1987.
- 90 companies have an old name. 35 of those are written "Pvt Ltd" instead of "Private Limited".
- 53 of the 90 old names are also the current name of a different company (counting "Pvt Ltd" as "Private Limited").
- Some names contain "(India)" and others "India".
- Names are built from only 25 first words and 12 business words, so many different companies look alike. Fuzzy matching that is too loose will mix them up.
- The state, year and company type inside each company number match the rest of its row.

All of these were checked against the file in Phase 1.

## 4. Product decisions (chosen, changed or approved by Susan)

| # | Question | Susan's decision |
|---|---|---|
| 1 | What does each result show first? | Name, then state, full date and status. Capital and old name below. The company number is always visible. |
| 2 | How are identical names ordered? | Active first, then newest. |
| 3 | A name is one company's current name and another's old name. Which comes first? | Current name first, then old name with a label. |
| 4 | The spelling is far off. Guess or say nothing matched? | Allow 2 wrong letters in words of 7 letters or more, but only when one name is clearly the closest. If it is not clear, show "Did you mean" (up to 3 names). Reason: "zefyrus" (Zephyrus) and "kwillon" (Quillon) are both 2 letters away and should match. Words of 4 to 6 letters allow 1 wrong letter. |
| 5 | A filter hides the matching company. What then? | Say how many matches the filters are hiding, with a button to clear them. Also say so when only some matches are hidden. |
| 6 | Browser only, or a backend? | Browser only. Reason: 600 rows is small. |
| 7 | Is "X (India) Private Limited" the same name as "X India Private Limited"? | Yes. Use the wording "4 companies share this name". |

How decision 4 is built:

- The length that counts is the length of the correct word, not the typed one.
- "Clearly the closest" means: for 1 wrong letter, no other word is equally close. For 2 wrong letters, the next closest word is at least 2 letters further away.
- Two neighbouring letters swapped count as 1 mistake.

## 5. How search should work

- **Normalise** both the query and the names: lower case, no punctuation, extra spaces removed, "Pvt" = "Private", "Ltd" = "Limited", "(India)" = "India".
- "Private", "Limited" and "India" should count for little in matching, but still separate results that are otherwise equal. If "India" is not typed, names without it come first. If it is typed, names with it come first.
- **Order of strength:** exact company number, exact name, exact old name, name starts with the query, all words present, similar spelling.
- An exact match must never appear below a fuzzy one.
- Ignore "M/s" at the start, "CIN" before a company number, and "The" and "Co" as whole words when there are other words.
- Read Hindi digits as numbers. Other Hindi text cannot be searched, so say so.
- Accept words in a different order, missing spaces ("yashodeepagro") and extra spaces ("blue peak").
- Company number: ignore case and spaces, and accept part of the number.
- Every result carries the reason it matched, and the label comes from that reason, not from separate logic.
- Prefer a small search module of our own that can be explained simply. If a library is clearly better, say why before adding it.

## 6. Architecture

- React, TypeScript and Vite. Static site, no server.
- Keep these separate: loading data, search (pure functions, no UI code), filters, look-alike grouping, UI components.
- Convert the CSV to JSON at build time and fail the build if a row is invalid.
- Keep the search, the filters and their values in the URL, so a result can be shared and the Back button works. One Back undoes all the typing, not one letter. With the filter panel open, Back closes it and keeps the filters.
- Few dependencies. No unused code.
- The README should explain how this would change for 40 lakh companies.

## 7. Design

- Calm, clear and trustworthy, like a tool a CA would use every day. One accent colour (teal), plenty of space, readable type. No decorative animations or stock pictures.
- Do not copy FileSure's logo, and do not present the page as an official FileSure page. State that the companies are made up.
- **Phone (test at 360px):** one card per company, nothing cut off, no sideways scrolling. Filters behind a button that shows how many are on. Active filters also show as tags under the search box, each with an x to remove it. Input text at least 16px so iPhones do not zoom in. Tap targets at least 44px.
- **Laptop (test at 1440px):** compact rows that are easy to compare, filters always visible after a search.
- **Tablet (test at 768px):** rows like the laptop, filters behind the button like the phone.
- Long names wrap to a second line. Never cut them with "...", because the end of the name can be the only difference.
- Status is a coloured label with the word inside: green Active, amber Under Liquidation, red Strike Off, grey Amalgamated. This is the one exception to the single accent colour (Susan's decision). Never colour alone.
- On each result, the name and the state, date and status line are the strongest parts. Capital and old name are lighter.
- Show the incorporation date once, in full ("7 Nov 2023"), in place of the year. Dates line up on the right, so the years sit under each other.
- Works fully by keyboard, with visible focus, good contrast, and result counts announced to screen readers.
- Show capital in Indian format (₹1.42 crore) and dates as "22 Jul 2023".
- Simple English everywhere. No jargon and no error codes.

**First screen:** a light teal top area with a big heading, "Find the right company, even if you type the name wrong", then "Search 600 sample companies by name, old name or company number.", then the search box (icon, short placeholder, soft shadow), then 4 examples to tap: a misspelt name, an old name, a company number and a name shared by 4 companies. Filters appear only after a search, or if a filter is already on, because they do nothing before a search. The examples use the full width.

**After a search:** the heading shrinks to one small line so results start higher.

## 8. Test searches (write these as automated tests before the search code)

| Search | Must happen |
|---|---|
| `vasundhara steel` | The 4 Vasundhra Steels companies come first |
| `Yashodeep Agro Private Limited` | 4 exact matches first, with the look-alike warning, in this order (decision 2): Delhi 2015, Rajasthan 2000, Rajasthan 1997, Delhi 1985. Yashodeep Agro Limited is not counted among the 4 |
| `Yashodeep Agro` | Names without India first, then names with India |
| `Everline Foods`, `100411` | "1 other company has this name", with a button to see both |
| `yashodeepagro` | Finds the Yashodeep Agro companies |
| `agro yashodeep` | Same |
| `Westbrooke Healthcare` | U84481UP1999PTC159184 by current name and U19826UP2022PTC129318 by old name, the second labelled "Old name: ..." |
| `everyliny` | One line: Showing results for “Everline”. You typed “everyliny”. "Similar spelling" is not repeated on the cards |
| `Everline Foods` | U91543WB1991PTC100411 (Quillon Agro India) by old name |
| `Everline Foods Private Limited` | Same, although the file says "Pvt Ltd" |
| `Bluepeak Trading` | Both West Bengal companies show, 1993 and 2000, and can be told apart |
| `Udayan Textiles` | No Indrayani Textiles company above any Udayan Textiles company |
| `u91543wb1991ptc100411` | Exactly that company first |
| `100411` | The same company |
| Full company number with one wrong character | Offered as a close match, not as an exact one |
| `Yashodeep Agro` with state Kerala | Says the filters are hiding matches and offers to clear them |
| `zzqx blorptang` | Clear "nothing matched" message with what to try next |
| `yashodeep agro delhi` | No match, with a "Search Yashodeep Agro in Delhi" button that turns on the normal Delhi filter. Devgiri Agro is not suggested. Works for all 10 states |
| `yashodeep agro 2015` | No match, with a tip to search by name or number only. Years get nothing special |
| `M/s Yashodeep Agro`, `The Yashodeep Agro`, `Yashodeep Agro Co` | Same as `Yashodeep Agro` |
| `CIN: U91543WB1991PTC100411` | Exactly that company |
| `यशोदीप एग्रो` | Asks for the name in English letters |
| `Yashodeep एग्रो` | Results for Yashodeep, and says the Hindi word was not used |
| `१००४११` | The same company as `100411` |
| `!!!` | Asks for a name or number |
| Empty, or only spaces | The starting screen, not an error |
| `Private Limited` only | Asks for more of the name instead of listing hundreds |
| 500 characters | Says the search is too long and asks for just the name or number. The limit is 100 letters and digits. Does not freeze or break the layout |
| `<script>alert(1)</script>` | Shown as plain text, nothing runs |
| `zefyrus`, `kwillon` | Find the Zephyrus and Quillon companies, with one line saying what was corrected |
| `blue peak`, `lotus field`, `west brooke` | Find the Bluepeak, Lotusfield and Westbrooke companies |
| `Everline Agro Private Limited` | The warning says to compare the status and full date, because both companies are in Gujarat and from 1987 |

Also generate one-letter mistakes (missing, extra, wrong, swapped) for every distinct company name and report how often a company with the right name lands in the top 5. Report the real number, including the failures.

## 9. Phases

Stop at the end of each phase. Show what changed, how it was checked, and what you are unsure about. Do not start the next phase until Susan says so.

1. **Plan and data check.** Verify section 3, ask about blank decisions, propose the file structure, list risks. No app code.
2. **Search.** Write the section 8 tests, watch them fail, then build search until they pass. No UI.
3. **Page.** Search box, results, filters, starting screen and no-match screen, on phone and laptop.
4. **Look-alikes and match labels.** The two additions from section 2.
5. **Break it.** Accessibility, bad input, slow phones. Susan tests on her real phone and reports problems, then fix them.
6. **Ship.** README, public GitHub repo, deployment, and a check of the live link in a private window.

## 10. Working rules

- Never say something works unless you ran it. Say what you did not check.
- Do not weaken or delete a test to make it pass.
- If Susan's idea is worse than an alternative, say so and explain why, then let her decide.
- Explain each part in simple English. Susan has to change it live in an interview.
- Commit in small steps with clear messages. Do not commit until Susan sends her GitHub noreply email.
- Before every push, check that no personal link, email link, key or token is in the repo.
- Do not write or rewrite the AI chats, and do not write a script for the video.
