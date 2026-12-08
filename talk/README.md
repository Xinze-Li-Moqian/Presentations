# APS1053 slides

One site for both talks, built into a single self-contained file: `dist/index.html`. Open it in a browser; it works offline. The papers themselves are not in the repository; `scripts/figures.py` expects their arXiv sources in `../tauric-research/papers/` (Talk 1), `../crypto-factor-dsl/papers/` (Talk 2) and `../financial-world-model/papers/` (Talk 3).

## Pages

- `#/` lists every presentation with an **Open slides** link. Expand a talk for its papers and individual parts.
- **Research library** opens `#/library/everything`. Its search covers every entry and slide, with additional views for papers, topics, organizations and years. [Library guide](LIBRARY.md)
- `#/talk1/part1`: Part 1, TradingAgents, `#/talk1/part2`: Part 2, Trading-R1, and `#/talk1/part3`: Part 3, FinanceHarness, each as a walk through the figures of its paper: the main figure stays on the page, the modules a stop is about are lit and the rest dimmed, the figure that details them opens under it, and every module is a button that goes to the stop that explains it, or opens a card about it.
- The last stop of Part 3 sums up the talk.
- `#/talk2`: Talk 2 (Dec 8), "From Hypotheses to Factors", one paper, as the same kind of walk. The paper has no figure of its method, so the main figure is our drawing of its Sections 3 and 4 (made by `scripts/figures.py`), and the page says so. On the stop about how a DSL is enforced, and on the stop of later work, a second drawing takes its place: the path of a formula through the code of AlphaAgent (`alphaagent-dsl-flow.svg`, `DSLFLOW` in `scripts/figures.py`).
- `#/talk3`: Talk 3, "Towards Financial World Modeling", one paper, the same kind of walk. Its Figure 1 is a figure of results, so the main figure is again our drawing, of Sections 3 and 4 and Appendices A and B (`worldmodel-pipeline.svg`, `WORLD` in `scripts/figures.py`).

## Source

- `src/pages/Home.jsx` contains the presentations index. `FigureWalk.jsx` renders the walkthroughs for `Part1.jsx`, `Part2.jsx`, `Part3.jsx`, `Talk2.jsx`, and `Talk3.jsx`.
- `src/part1/content.js`, `src/part2/content.js`, `src/part3/content.js`, `src/talk2/content.js`, `src/talk3/content.js`: everything each walk says: its figures, the text, code and marks of each stop, and where a click on each module goes.
- `src/library/`: the library every talk shares, one entry per file: each concept, method, metric, model, dataset and reference, and the walkthrough cards of each paper (`ta-`, `r1-`, `hf-`, `wm-`). An entry is a term (its window: a sentence or two, its sources, where it is used) and, when it has pages, a card. How to write one, the kinds, the links and the check: [LIBRARY.md](LIBRARY.md). Any text links to an entry with `[words](term:id)` or `[words](card:id#4)`.
- `src/talks.js`: every talk and walk of the site (title, date, the paper of each walk); the index shows it, the library counts uses from it, and the check checks every link of it.
- `src/library/table.js`: the library and the slides as one table, which the index groups, filters and searches.
- `src/components/Card.jsx`: the card component: a link opens the card over the page, which blurs behind it; the card has pages of its own, turned with the arrow keys, and closes with Escape or past its last page. A page that runs a little long is shrunk to fit (to 80%); in development, one that still overflows is marked red, and missing cards and unknown blocks are named in the console. How to write a card is at the top of `Card.jsx`.
- `src/components/Term.jsx`: the term component, next to the card: a word that explains itself. Pointing at it opens a small window beside it, and the words of that window can be terms too (nested windows). The same window opens from a part of a picture: a picture block with `spots` puts one on each part (the first page of the card `ta-graph`: every node and edge of the graph, placed by `tradingagents-graph.json`, which `scripts/langgraph.py` writes).
- `src/components/Blocks.jsx`: the blocks a panel or a card is written in (text, lists, tables, TeX, code, pictures).
- `src/figures/dark/`: the figures of the papers on the dark ground, made by `scripts/figures.py` from the PDFs (and a few PNGs) in the papers of each talk: `../tauric-research/papers/*/source/figures` (Talk 1) and `../crypto-factor-dsl/papers/*/source/figures` (Talk 2) and `../financial-world-model/papers/*/source/figures` (Talk 3). `regions.json` holds the modules of each figure, found in the PDFs and named in the script, and its arrows, which a page lights by itself when they point into a lit module or join two. Figures 2a and 2b of Trading-R1 are joined there into one (`trading-r1-fig2-distillation.svg`), with the two links between them drawn in, since what 2a ends with is what 2b starts from.
- `src/slides-archive/`: the slides the walks replaced (all of Parts 2 and 3, and the closing summary), and earlier contents of the walks; not built.
- `src/deck/`: the colour palette of the site (`deck.css`) and code highlighting (`Code.jsx`).
- `src/figures/`: figures from the papers as light PNGs, kept for reference; the pages use the dark versions in `src/figures/dark/`.
- `src/archive/`: the Hairline line drawing that Parts 1 and 2 used before, and the slide deck (`deck/`) that Parts 2 and 3 used before; not built.

## Commands

    npm install      # once, and again after a dependency is added
    npm run dev      # live preview while editing
    npm run check    # the library and every link of every talk (LIBRARY.md)
    npm run build    # regenerate dist/index.html

    python3 scripts/figures.py   # remake src/figures/dark/ (needs poppler's pdftocairo; Pillow and NumPy for the PNG)
    python3 scripts/langgraph.py # redraw the TradingAgents graph of the card ta-graph, from release v0.1.0
    python3 scripts/luck.py      # remake the simulation of the stop on luck (Talk 2), src/talk2/luck.js
    python3 scripts/gate.py      # remake the daily ICs of the stop on the gate (Talk 2), src/talk2/gate.js
    python3 scripts/figures.py --boxes /tmp/boxes   # also draw each figure with its boxes numbered, to name new modules

## Presenting

- Next: Right / Down / Space / Enter. Back: Left / Up / Backspace. The keys carry on from the end of one part into the next.
- Click a module of a figure to jump to what explains it, click an underlined link to open its card (arrow keys turn its pages, Escape closes it), point at a word with a dotted underline to read what it means (a click pins the window, Escape or a click elsewhere lets it go), click a tab to jump to a chapter, click a picture in the panel to enlarge it.
- `f` toggles fullscreen. Home / End jump to the first / last stop or slide.
- There is no PDF form: the slide deck that had one (`?print`) is in `src/archive/deck/`.
