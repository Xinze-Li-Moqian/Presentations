# The library

Every concept, method, metric, model, dataset, walkthrough and reference that the talks explain is one entry of
one library, `src/library/`. All the talks share it: a page of any talk links to any entry, and the same entry
explains the same thing everywhere. This file says how an entry is written and how it is used; `npm run check`
checks it. Where the library disagrees with this file, the library is wrong.

## An entry

An entry is one file, `src/library/<folder>/<id>.js`, that exports one object:

```js
export default {
  kind: 'Metric',
  label: 'IC: information coefficient',
  short: 'The correlation, across assets at one moment, between a forecast and what then happened. ...',
  refs: ['levy-2022'],
  see: ['rank-ic', 't-statistic'],
  pages: [{ title: 'The IC of one day, by hand', cols: [[...], [...]], grid: '1fr 1.1fr', source: '...' }],
};
```

| Key | What it is | |
|---|---|---|
| `kind` | what the entry is: one of the kinds below | required |
| `label` | its name, as the title of its window and of its card | required |
| `short` | a sentence or two, or a list of paragraphs: what pointing at a link shows | required |
| `topics` | the topics it belongs to: ids of entries of kind Topic | required |
| `refs` | the references it rests on: ids of entries of kind Reference | |
| `see` | related entries: ids | |
| `pages` | the pages of its card: `{ title, blocks }` or `{ title, cols, grid }`, with `source` (components/Blocks.jsx); a block `{ fold: 'Note', blocks }` folds what is not the point of the page; a block `{ def: 'its name', blocks }` sets a definition apart, as in a paper | |
| `kicker` | a word over the title of its card | |
| `code`, `lang`, `source` | a piece of code its window shows, and where it is from | |
| `example` | an example its window shows under the text, always visible: plain text, set as written (an entry of a log, a line of data); `source` says where it is from | |
| `formula` | the entry as a formula, in TeX (`'-\\log(\\mathrm{mcap})'`): what `[](formula:id)` shows. Its exact definition is in `short` | |

Three kinds are the axes of the table and have keys of their own:

| Kind | Required | Allowed |
|---|---|---|
| Paper | `label` (as cited: "Grill et al. (2020)"), `title`, `year`, `url`, `topics` | `authors`, `org`, `cite`, `short` |
| Organization | `label`, `short`, `type` (University, Lab, Company, Regulator), `url` | |
| Topic | `label`, `short` | |

A Reference (a web page: an SEC rule, a glossary, a code repository) has `label`, `title`, `url`, and may have `org`
and `cite`. `cite` is the name, such as "TradingAgents (2024)", that is linked wherever a source line says it.

Only a paper stores a year and organizations. An entry takes them from its origin, the first paper of its `refs`
(LoRA from Hu et al. (2021): 2021, Microsoft); the other refs are sources, not where it comes from. An
organization takes its topics and talks from what names it. The topics are the entries of `library/topics/`: a
new topic is a new file there.

- The id is the file name: kebab case, unique across all the folders. Folders group files and mean nothing else;
  what an entry is, is its `kind`. No file lists the entries: `src/library/index.js` collects them.
- Text is written as anywhere on the site: `$TeX$`, `` `code` ``, `**the point**`, and links.
- An entry with `pages` is a card; every entry is a term. Its window shows `short`, then a line of its sources
  (from `refs`), then a link to its card if it has one, then where it is used.
- What can be computed is not stored: where an entry is used, the list of entries, the sources line.

## Kinds

Besides Paper, Organization and Topic above:

| Kind | For |
|---|---|
| Concept | an idea: a long-short portfolio, look-ahead bias, a world model |
| Metric | a number that measures something: Sharpe, IC, RankMe, EFQ |
| Method | a way to compute, train or estimate: ridge, LoRA, GRPO, DINO, GARCH |
| Model | a trained model or an architecture: ViT, Chronos-2, LeWM |
| Dataset | data or a benchmark: Market-1T, FI-2010, FutureX |
| Institution | an organization or a system of the market: NYSE, the SIP |
| Rule | a rule: Regulation NMS, a trading rule on prices |
| Walkthrough | a paper's step worked through: the cards of each talk (`ta-`, `r1-`, `hf-`, `wm-`) |
| Reference | a cited web page, not a paper |

A new kind is added to `KINDS` in `src/library/index.js` and to this table.

## Links

A link is written where it is used. Nothing links by matching words.

| Written | Does |
|---|---|
| `[words](term:id)` | pointing at the words opens the entry's window; a click pins it |
| `[](formula:id)` | the entry's own `formula`, typeset, and a term like any other (the entry must have a `formula`). A formula is written once, in its entry, and never retyped on a page |
| `[words](card:id)`, `[words](card:id#3)` | a click opens the entry's card, at its third page (the entry must have pages) |
| `[words](https://...)` | opens the page in a new tab |
| `'card:id'`, `'term:id'` | in a walk's `OPEN`: what a click on a module of a figure opens |
| `arXiv:2412.20138`, a reference's `cite` | in any text: linked to the work |

Link a word the first time it matters on a stop or a page, not every time.

## Where it is used

`src/library/usage.js` reads every walk (`src/talks.js`) and every entry, and finds the links: which stops of which
talks use an entry, and which other entries do. A window ends with where its entry is used; the last page of a card
does too. Nothing of this is stored.

A line of that list goes to its stop, in this talk or another: the windows and the card close, and the words on
the stop that link to the entry are marked for a moment. An entry opened from a module of a figure is listed under
the first stop that lights that module.

## How an entry is shown

After the reader of free-boundary-min-max (main): what is not the entry's own text is behind an icon or folded.

- Its **window** (pointing at a link): one row with the label, in the tone of its kind, and its icons: open the
  card (if it has pages), its sources (with their number), where it is used (with their number), and close once it
  is pinned. An icon opens its panel under the row; the text follows; a piece of code is folded under "Code".
- Its **card**: the same icons in the head, after the dots of the pages; the frame and the title take the tone.
- A page folds with `{ fold: 'Note', blocks }`: provenance remarks ("made-up numbers", "the notation is ours") are
  folded; what the paper omits, and our findings, stay in red.
- The tones of the kinds are in `components/icons.css`; the icons in `components/Icon.jsx`.

## The table, and the index

`src/library/table.js` turns the library and the walks into one table: every entry is a row, and so is every stop
of every walk (kind Slide), with the same columns: kind, label, year, organizations, topics, talks, and the text the
search reads. The homepage lists the presentations. Its **Research library** link opens five views of the table.

| View | Address | Shows |
|---|---|---|
| Papers | `#/library/papers` | the papers the talks walk through, then those they cite, by year |
| Topics | `#/library/topics` | each topic, with its papers, concepts, methods, walkthroughs, slides |
| Organizations | `#/library/organizations` | universities, labs, companies, regulators, with their papers and methods |
| Years | `#/library/years` | a timeline of the papers, and what comes from each year |
| Everything | `#/library/everything` | every row, with facets: kind, talk, topic, organization, year |

The search box (`/`) filters every library view, slides included, by their whole text. **All presentations** returns to the full slide list. A chip (a topic, a year, a talk)
filters the table of everything; the address keeps the view, the search and the filters
(`#/library/everything?q=sharpe&talk=p2`). Every name opens its window; a slide goes to its stop. The slides and
walkthroughs are ours, so the views of organizations and years leave them out.

## The walks

`src/talks.js` lists every talk (its title, date, summary) and its walks: route, the paper it walks through (an id
of the library), its question, and its content (`STOPS`, `OPEN`, ...). The index reads it; a new talk is a new
entry there, so that its links are checked, its uses counted and its slides put in the table.

## The check

`npm run check` loads the library and every walk as the site does, and reports:

- an id that is not kebab case, or used twice;
- a kind not in the table, a required key missing, a key that is not in the table;
- `refs` that are not references, `see` that are not entries, a block of no known kind on a page;
- a link of any page, entry or figure to an entry that does not exist, to the card of an entry without pages, or to
  a page past its last;
- as a warning, an entry nothing uses, and a reference nothing names or cites.

It exits with 1 when there is an error. Run it before a commit.
