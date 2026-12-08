import framework from '../figures/dark/hypotheses-framework.svg';
import dslFlow from '../figures/dark/alphaagent-dsl-flow.svg';
import quintiles from '../figures/dark/hypotheses-fig2-quintile-backtest.png';
import fees from '../figures/dark/hypotheses-fig3-fee-sensitivity.png';
import luck from './luck.js';
import gate from './gate.js';

// Talk 2: "From Hypotheses to Factors: Constrained LLM Agents in Cryptocurrency Markets", as a walk through
// its figures (pages/FigureWalk.jsx).
//
// Paper: Huang, Fan, Hu, Ye, arXiv:2604.26747 (IJCAI 2026 format). The paper has no figure of its method, so
// the main figure is our drawing of Sections 3 and 4 (scripts/figures.py, framework()), in the manner of the
// paper figures of Talk 1; the page says so. Two of its figures (the quintile backtest, the fee sensitivity)
// open under it; its Figure 1 (traditional and agentic AI) is not used. On the stop about how a DSL is
// enforced, and on the stop of later work, a second drawing of ours takes the place of the main figure: the path
// of a formula through the code of AlphaAgent (scripts/figures.py, DSLFLOW).
// The talk is about the method and follows one round of the search, in the order of the figure. After the problem
// and the result (Overview) and what a factor is (Factors), the round is shown as seven steps, each of which lights
// its part of the figure (Search: the stop `round`, the map of the talk); then the steps in turn: who proposes (the
// agent and the trace, the two kinds of candidates), what the AI may write (DSL: the language, a recipe, how a DSL
// is enforced), how one factor is judged (Judging: the IC, the gate), and what is kept and tested (Portfolio: the
// pools, the combined score). Then one stop of related work (other systems that constrain such a search), and
// Results in two stops, read critically. Discussion: what the fixed configuration controls and what it leaves to the
// agent, how luck can then reach the good pool (a simulation, scripts/luck.py), the limitations, then the later work on checking what the AI wrote and our question (the factor as a term
// in Lean), then the conclusion.
// Where the paper does not agree with itself, the page says so in red.
// The search loop is lit by role: what the agent reads and writes blue, the agent and its hypotheses yellow,
// the engine and the gate green.

const tex = String.raw;
const code = (...lines) => lines.join('\n');
// the counts of the simulation on the stop on luck (scripts/luck.py, src/talk2/luck.js)
const LUCK = {
  tried: luck.train.length,
  passed: luck.train.filter((t) => t >= luck.gate).length,
  variants: luck.variants.length,
  variantsPassed: luck.variants.filter(([, t]) => t >= luck.gate).length,
};

export const FIGURES = {
  framework: { src: framework, name: 'hypotheses-framework', alt: 'Our drawing of the framework: in a search round the agent reads the experiment trace, proposes mechanical variants and hypothesis candidates, writes them as factor DSL recipes, and the evaluation engine and the selection gate score them on the training window under a fixed configuration; passed factors go to a hold pool, a curated good pool, a ridge combination and quintile portfolio tests' },
  dslflow: { src: dslFlow, name: 'alphaagent-dsl-flow', alt: 'Our drawing of how a DSL is enforced in the code of AlphaAgent: one registry of operators is printed into the prompt as a catalog; the LLM agent writes a formula as text; the engine passes the text through a grammar, looks up each name in the registry, and only then runs it with the code of the operators; a text that does not parse, or a name that is not in the registry, is refused' },
  quintiles: { src: quintiles, name: 'hypotheses-fig2-quintile-backtest', alt: 'Equity curves of the five quintile portfolios, of the long-short portfolio, and the daily IC of the combined signal, equal-weighted, January 2024 to early 2026' },
  fees: { src: fees, name: 'hypotheses-fig3-fee-sensitivity', alt: 'Long-short equity curves for one-way fees of 0, 1, 3, 5, 10, 20 and 50 basis points, equal-weighted' },
};

export const MAIN = 'framework';

const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';
const DRAWN = 'Our drawing of Sections 3 and 4 of';

// One stop per press of the arrow key (see pages/FigureWalk.jsx for the fields).
export const STOPS = [
  // ---------- Overview: the problem, and what the paper reports ----------
  {
    id: 'motivation',
    chapter: 'Overview',
    title: 'From Hypotheses to Factors',
    layout: 'bottom',
    grid: '1fr 1fr',
    cols: [
      [
        { h: 'Problem' },
        { p: 'LLM agents can read prior results, propose hypotheses, write programs, and revise plans. If an agent can freely change features, code, data splits, or evaluation rules, strong results may reflect **uncontrolled** search rather than valid discovery.' },
      ],
      [
        { h: 'Approach' },
        { p: '**Factor discovery as sequential hypothesis search:** the agent proposes falsifiable hypotheses as recipes in a **constrained factor DSL**, and a deterministic engine enforces fixed [data splits](term:data-split), [selection gates](term:selection-gate), [transaction costs](term:transaction-cost), and [portfolio tests](term:quintile-portfolio).' },
      ],
    ],
    source: `${PAPER}, Abstract and Section 1`,
  },
  {
    id: 'result',
    chapter: 'Overview',
    title: 'Result',
    layout: 'bottom',
    grid: '1fr',
    cols: [
      [
        { p: 'Daily data on crypto coins from CoinMarketCap, 2020 to 2026.' },
        { table: {
          head: ['Step', 'Data', 'What happens', 'Result'],
          rows: [
            ['Search', '2020–2022', 'The agent writes candidate factors. Those that pass [the gate](card:hf-engine#4) are kept.', '25 factors'],
            ['[Validation](term:data-split)', '2023', 'A mock exam: the kept factors are checked on a year they were not chosen on. The score is looked at and decides nothing.', ''],
            ['Backtest', '2024–2026', 'The final exam, taken once: a portfolio built from these factors is run on new data.', '**[44.55% a year](term:hf-return)** after fees'],
          ],
        } },
      ],
    ],
    source: `${PAPER}, Abstract, Sections 1 and 5, Figure 2 and Table 2`,
  },

  // ---------- Factors: what is searched for ----------
  {
    id: 'factor',
    chapter: 'Factors',
    title: 'What is a factor',
    layout: 'bottom',
    grid: '1fr 1fr',
    mark: ['dsl'],
    cols: [
      [
        { p: 'A factor is a formula that gives every coin a score each day. This one guesses that coins that rose lately will keep rising.' },
        { math: tex`s_{i,t} = \tfrac{1}{3}\big(r_{i,t} + r_{i,t-1} + r_{i,t-2}\big)` },
        { p: '$r_{i,t}$ is how much coin $i$ rose or fell on day $t$. Its score is the average of its last 3 days.' },
      ],
      [
        { table: {
          numeric: true,
          head: ['Coin', 'Mon', 'Tue', 'Wed', 'Score $s$'],
          rows: [
            ['BTC', '+1%', '+2%', '+3%', '+2%'],
            ['ETH', '+1%', '0%', '+2%', '+1%'],
            ['DOGE', '−2%', '+1%', '−2%', '−1%'],
          ],
        } },
      ],
    ],
    source: `Made-up numbers; the formula is ours, in the manner of ${PAPER}, Section 4`,
  },
  {
    id: 'factors',
    chapter: 'Factors',
    title: 'More factors',
    layout: 'bottom',
    grid: '1fr 1fr 1fr',
    mark: ['dsl'],
    cols: [
      [
        { h: 'Price' },
        { table: {
          head: ['Factor', 'Score'],
          rows: [
            ['Momentum', '[](formula:momentum-factor)'],
            ['Reversal', '[](formula:reversal-factor)'],
            ['Long momentum', '[](formula:long-momentum-factor)'],
          ],
        } },
      ],
      [
        { h: 'Movement' },
        { table: {
          head: ['Factor', 'Score'],
          rows: [
            ['Low volatility', '[](formula:low-volatility-factor)'],
            ['Range', '[](formula:range-factor)'],
            ['Range change', '[](formula:range-change-factor)'],
          ],
        } },
      ],
      [
        { h: 'Size and trading' },
        { table: {
          head: ['Factor', 'Score'],
          rows: [
            ['Size', '[](formula:size-factor)'],
            ['Thin trading', '[](formula:thin-trading-factor)'],
            ['Volume shock', '[](formula:volume-shock-factor)'],
          ],
        } },
      ],
    ],
    source: `Our examples, written in the DSL of ${PAPER}, Section 4; the families are those its search explored (Section 1). $\\mathrm{avg}_n$ and $\\mathrm{std}_n$: the average and the spread over the last $n$ days`,
  },

  // ---------- Search: one round of the loop as seven steps (the map of the talk), then steps 1 and 2: who proposes ----------
  {
    id: 'round',
    chapter: 'Search',
    title: 'One round, step by step',
    layout: 'side',
    mark: { data: ['trace', 'data'], sft: ['agent', 'hypothesis'], rft: ['engine', 'gate'], accent: ['mechanical', 'dsl', 'config'] },
    blocks: [
      { steps: [
        { who: 'Agent', what: 'Reads the [trace](term:hf-trace): every factor tried so far, with its result.', mark: { data: ['trace'], sft: ['agent'] }, quiet: ['trace'] },
        { who: 'Both', what: 'New candidates: simple variants of the best factors, and new ideas from the agent.', mark: { accent: ['mechanical'], sft: ['hypothesis'] } },
        { who: 'Agent', what: 'Writes each candidate in a small fixed language, the DSL.', mark: { accent: ['dsl'] } },
        { who: 'Engine', what: 'Measures how well each one predicts returns, on the data of 2020–2022.', mark: { rft: ['engine'], data: ['data'] } },
        { who: 'Engine', what: 'Passes or fails it at a fixed bar, the gate, and writes the result into the trace.', mark: { rft: ['gate'], accent: ['config'], data: ['trace'] } },
        { who: 'Agent', what: 'Sums up the round, and sorts the factors that passed into two pools.', mark: { sft: ['agent'], data: ['hold', 'good'] } },
        { who: 'Engine', what: 'After the last round: one combined score, tested on 2023 and on 2024–2026.', mark: { accent: ['ridge', 'portfolio'] } },
      ] },
    ],
    source: `${PAPER}, Section 4.1`,
  },
  {
    id: 'agent',
    chapter: 'Search',
    title: 'The agent and the trace',
    layout: 'side',
    mark: { data: ['trace'], sft: ['agent'] },
    blocks: [
      { ul: [
        'The agent is GPT-5.4 with [one fixed prompt](term:hf-prompt): a researcher that proposes factors.',
        'Each round it reads the [trace](term:hf-trace): one entry for every factor tried so far, pass or fail.',
        'It sorts the ideas behind these factors into three kinds:',
      ] },
      { table: {
        head: ['In the trace', 'For the next round'],
        rows: [
          ['an idea whose factor passed the gate', 'confirmed: build on it'],
          ['an idea whose factor failed', 'rejected: evidence against it'],
          ['an idea whose factor almost passed', 'near the bar: worth another try'],
        ],
      } },
      { ul: [
        'After the round it writes what it made of the results into the trace.',
        'It cannot change the data, the metrics, or the thresholds.',
      ] },
    ],
    source: `${PAPER}, Sections 1 and 4; the right column of the table is our reading`,
  },
  {
    id: 'candidates',
    chapter: 'Search',
    title: 'Two kinds of candidates',
    layout: 'bottom',
    grid: '1fr 1.15fr',
    mark: { accent: ['mechanical'], sft: ['hypothesis'] },
    cols: [
      [
        { p: '**Mechanical variants:** small changes to a factor that passed. Say [momentum](term:momentum-factor) passed:' },
        { table: {
          head: ['Variant', 'Recipe', 'What changes'],
          rows: [
            ['passed', '$\\mathrm{avg}_3(r)$', ''],
            ['one day late', '$\\mathrm{lag}_1\\big(\\mathrm{avg}_3(r)\\big)$', 'uses data one day older'],
            ['smoothed', '$\\mathrm{avg}_5\\big(\\mathrm{avg}_3(r)\\big)$', 'averaged over 5 days'],
            ['standardized', '$\\mathrm{zscore}_t\\big(\\mathrm{avg}_3(r)\\big)$', 'rescaled each day to mean 0, sd 1'],
          ],
        } },
        { p: 'If the variants pass too, the signal does not hang on one exact formula.' },
      ],
      [
        { p: '**Hypothesis candidates:** a new idea from the agent, in five fields. The example of the paper:' },
        { table: {
          head: ['Field', 'Example'],
          rows: [
            ['name', '`smallcap_range_muted_volume`'],
            ['hypothesis', 'small coins with a wide daily range and quiet volume do better the next day'],
            ['rationale', 'speculators are paying attention, but the trade is not yet crowded'],
            ['type', 'exploratory: a new idea (or: building on a confirmed one)'],
            ['recipe', '$\\mathrm{rank}_t\\big(-0.6\\log(1{+}\\mathrm{mcap}) + 0.5\\,\\mathrm{MA}_{10}(\\mathrm{range}) - 0.2\\,\\mathrm{MA}_3(\\Delta\\mathrm{vol})\\big)$'],
          ],
        } },
        { p: 'Only variants: many copies of the first good idea. Only new ideas: the search wanders. Each round mixes both.' },
      ],
    ],
    source: `${PAPER}, Sections 3 and 4; the hypothesis, its rationale and its recipe are the paper's example, its name and type are ours; the variants of momentum are our example`,
  },

  // ---------- DSL (step 3): what the AI may write ----------
  {
    id: 'dsl',
    chapter: 'DSL',
    title: 'What is the DSL',
    layout: 'bottom',
    grid: '1fr 1.1fr 1.1fr',
    mark: ['dsl'],
    cols: [
      [
        { h: 'The problem' },
        { p: 'An AI that may write any code can use anything, tomorrow\'s prices included.' },
        { p: 'So it may write a factor only in a small fixed language: the DSL, a domain-specific language.' },
      ],
      [
        { h: 'The language' },
        { ul: [
          '**Inputs**, one value per coin per day, such as price, volume, market cap, return, range.',
          '**Operations**, such as the average or the spread over past days, a difference, a log, a rank across coins, a weighted sum.',
        ] },
        { p: 'A factor is legal when it is built from these and from nothing else.' },
      ],
      [
        { h: 'Legal or not' },
        { table: {
          head: ['What the AI writes', 'Accepted?'],
          rows: [
            ['[](formula:momentum-factor)', 'yes'],
            ['[](formula:size-factor)', 'yes'],
            ['tomorrow\'s return, $r_{i,t+1}$', 'no: no operation looks ahead'],
            ['a Python script', 'no: not a formula'],
          ],
        } },
      ],
    ],
    source: `${PAPER}, Section 4; the four candidates are our examples`,
  },
  {
    id: 'recipe',
    chapter: 'DSL',
    title: 'A recipe from the paper',
    layout: 'detail',
    mark: { sft: ['hypothesis'], accent: ['dsl'] },
    detail: {
      math: [
        { label: 'Hypothesis: speculative demand gathers in small, high-range coins with muted recent volume shocks', wide: true, tex: tex`s_{i,t} = \mathrm{rank}_t\big(-0.6\,\log(1+\mathrm{mcap}_{i,t}) + 0.5\,\mathrm{MA}_{10}(\mathrm{range}_{i,t}) - 0.2\,\mathrm{MA}_{3}(\Delta\mathrm{volume}_{i,t})\big)` },
      ],
    },
    blocks: [
      { p: 'The one formula the paper prints. The paper calls a formula in the DSL a recipe.' },
      { ul: [
        '[](formula:hf-recipe-size): smaller coins score higher.',
        '[](formula:hf-recipe-range): a wide daily range over the last 10 days scores higher. MA is a moving average.',
        '[](formula:hf-recipe-volume): a recent jump in volume scores lower.',
        '[](formula:hf-recipe-rank): the score is the place among all coins that day.',
      ] },
      { p: '[The same recipe on five coins](card:hf-dsl#3).' },
    ],
    source: `${PAPER}, Section 4`,
  },
  // how a DSL is enforced, as one formula traced through a drawing of the code of AlphaAgent, step by step
  {
    id: 'dsl-trace',
    chapter: 'DSL',
    title: 'How the DSL controls the AI',
    layout: 'side',
    main: 'dslflow',
    mark: { rft: ['registry', 'grammar', 'names', 'run'], data: ['catalog', 'scores'], sft: ['agent', 'text'] },
    blocks: [
      { p: 'The code of [AlphaAgent](term:alphaagent-2025), a system of the same kind.' },
      { steps: [
        { who: 'Engine', what: 'Writes its table of operators into the prompt ([`operator_catalog_markdown`](term:aa-operator-catalog-markdown)).', mark: { rft: ['registry'], data: ['catalog'], sft: ['agent'] } },
        { who: 'Agent', what: 'Answers with a formula: `SUBTRACT($adj_close, TS_MEAN($adj_close, 20))`.', mark: { sft: ['agent', 'text'] } },
        { who: 'Engine', what: 'Check 1, the grammar: the text parses.', mark: { sft: ['text'], rft: ['grammar'] } },
        { who: 'Engine', what: 'Check 2, the names: `SUBTRACT` and `TS_MEAN` are in the table.', mark: { rft: ['names', 'registry'] } },
        { who: 'Engine', what: 'Runs its own code for these names ([`eval_multi_line_factor`](term:aa-eval-multi-line-factor)): a score for every stock and day.', mark: { rft: ['run'], data: ['scores'] } },
        { who: 'Engine', what: 'Refuses `$adj_close ** 2` at check 1: no `**` in the grammar.', mark: { sft: ['text'], rft: ['grammar'], bear: ['no-parse'] } },
        { who: 'Engine', what: 'Refuses `SUBTRACT($adj_close, TOMORROW($adj_close))` at check 2: no `TOMORROW` in the table.', mark: { sft: ['text'], rft: ['grammar', 'names'], bear: ['no-name'] } },
      ] },
      { p: 'A limit: the last step runs the text with `eval`, so check 1 is the only guard against other code.' },
      { flag: 'From Hypotheses to Factors publishes no code.' },
    ],
    source: `Simplified from github.com/RndmVariableQ/AlphaAgent (dsl/registry.py, dsl/catalog.py, dsl/core/parser.py, dsl/eval.py, July 2026); the three outcomes are read from that code, not run; the drawing is ours`,
  },

  // ---------- Judging (steps 4 and 5): how one factor is judged ----------
  {
    id: 'ic',
    chapter: 'Judging',
    title: 'Does a factor work? The IC',
    layout: 'bottom',
    grid: '1.05fr 1fr 0.62fr',
    mark: { rft: ['engine'] },
    cols: [
      [
        { p: '**Legal is not yet useful.** Do higher scores come before higher returns?' },
        { def: '[information coefficient](term:ic) of day $t$', blocks: [
          { p: 'For each coin $i$ traded on day $t$: its score [](formula:hf-score), from data up to day $t$, and its return after, [](formula:hf-forward-return) $= P_{i,t+2} / P_{i,t+1} - 1$. Their correlation over these coins:' },
          { math: tex`\mathrm{IC}_t = \frac{\sum_i (s_{i,t} - \bar s_t)(r_{i,t+1:t+2} - \bar r_t)}{\sqrt{\sum_i (s_{i,t} - \bar s_t)^2}\ \sqrt{\sum_i (r_{i,t+1:t+2} - \bar r_t)^2}}` },
          { p: 'where $\\bar s_t$ and $\\bar r_t$ are the means over these coins.' },
        ] },
      ],
      [
        { reveal: {
          numeric: true,
          head: ['Coin', '$s_{i,t}$', '$r_{i,t+1:t+2}$', '$s - \\bar s$', '$r - \\bar r$', 'Product'],
          rows: [
            ['BTC', '+2%', '+0.4%', '+1.33', '+0.17', '0.22'],
            ['ETH', '+1%', '+1.5%', '+0.33', '+1.27', '0.42'],
            ['DOGE', '−1%', '−1.2%', '−1.67', '−1.43', '2.39'],
          ],
          base: [0],
          steps: [
            { show: [1], note: 'The scores of day $t$.' },
            { show: [2], note: 'The return after: bought on day $t+1$, sold on day $t+2$.' },
            { show: [3, 4], note: 'Subtract the means, $\\bar s_t = 0.67$ and $\\bar r_t = 0.23$.' },
            { show: [5], note: 'Add the products: $3.03$. Divide by $\\sqrt{4.67}\\,\\sqrt{3.69} = 4.15$, and $\\mathrm{IC}_t = 0.73$.' },
          ],
        } },
      ],
      [
        { icplot: { names: ['BTC', 'ETH', 'DOGE'], s: [2, 1, -1], r: [0.4, 1.5, -1.2] } },
      ],
    ],
    source: `Made-up returns, computed exactly; the definition: ${PAPER}, Sections 3 and 4. In the picture each box spans a coin's two distances from the means: green when both have the same sign`,
  },
  {
    id: 'gate',
    chapter: 'Judging',
    title: 'The gate',
    layout: 'bottom',
    grid: '1fr 1.55fr',
    mark: { rft: ['engine', 'gate'], accent: ['config'] },
    cols: [
      [
        { p: '**One day says little.** The gate looks at all the days of 2020–2022.' },
        { def: 'the gate', blocks: [
          { p: 'Over the $T$ days, with $\\mathrm{sd}$ the standard deviation of the daily ICs:' },
          { math: tex`\overline{\mathrm{IC}} = \frac{1}{T}\sum_{t=1}^{T} \mathrm{IC}_t \qquad t_{\mathrm{IC}} = \frac{\overline{\mathrm{IC}}}{\mathrm{sd}/\sqrt{T}}` },
          { p: 'A factor passes if $\\overline{\\mathrm{IC}} \\ge \\tau_{\\mathrm{IC}}$ and $t_{\\mathrm{IC}} \\ge \\tau_t$. Both numbers are fixed before the search.' },
        ] },
        { flag: 'The paper does not give $\\tau_{\\mathrm{IC}}$ or $\\tau_t$.' },
      ],
      [
        { gate: {
          days: gate.days,
          tauIC: 0.01,
          tauT: 3,
          factors: [
            { name: '[Size](term:size-factor)', ics: gate.ics.size },
            { name: '[Momentum](term:momentum-factor)', ics: gate.ics.momentum },
            { name: '[Volume shock](term:volume-shock-factor)', ics: gate.ics['volume-shock'] },
          ],
          steps: [
            { note: 'Each day gives one IC. The days jump far more than the means differ.' },
            { note: 'The mean of each, against $\\tau_{\\mathrm{IC}} = 0.01$. Volume shock is too weak.' },
            { note: 'Around each mean, $\\pm 3$ standard errors. $t_{\\mathrm{IC}} \\ge 3$ exactly when the band stays above 0. Momentum is too noisy.' },
            { note: 'Only Size passes both.' },
          ],
        } },
      ],
    ],
    source: `${PAPER}, Sections 3 and 4; the formula of the t-statistic is the usual one (the paper gives none); the daily ICs are simulated (scripts/gate.py), the thresholds made up`,
  },

  // ---------- Portfolio (steps 6 and 7): what is kept, and how it is combined and tested ----------
  {
    id: 'pools',
    chapter: 'Portfolio',
    title: 'From the hold pool to the good pool',
    layout: 'bottom',
    grid: '1fr',
    mark: { rft: ['gate'], data: ['hold', 'good'] },
    blocks: [
      { p: '**Hold pool:** every factor that passed the gate. **Good pool:** the agent\'s pick. One way: strongest first, and drop a factor if [](formula:hf-factor-corr) $\\ge 0.7$ with one kept already.' },
      { curate: {
        bar: 0.7,
        strength: 'Strength [](formula:hf-t-ic)',
        caption: 'Each cell: [](formula:hf-factor-corr) of the two factors of its row and its column.',
        factors: [
          { name: 'h5_smallcap_low_volume_range20', term: 'term:hf-h5-smallcap-low-volume-range20', t: 6.1 },
          { name: 'h4_low_volume_smallcap_range5', term: 'term:hf-h4-low-volume-smallcap-range5', t: 5.4 },
          { name: 'h1_smallcap_lowvol_logret_vol', term: 'term:hf-h1-smallcap-lowvol-logret-vol', t: 5.0 },
          { name: 'h4_smallcap_low_dollar_volume', term: 'term:hf-h4-smallcap-low-dollar-volume', t: 4.6 },
          { name: 'h3_lag_momentum_highrange', term: 'term:hf-h3-lag-momentum-highrange', t: 4.1 },
          { name: 'h4_lag_mom_highrange_20d_range', term: 'term:hf-h4-lag-mom-highrange-20d-range', t: 3.6 },
        ],
        corr: [
          [1, 0.93, 0.45, 0.81, 0.30, 0.32],
          [0.93, 1, 0.42, 0.78, 0.28, 0.30],
          [0.45, 0.42, 1, 0.50, 0.10, 0.12],
          [0.81, 0.78, 0.50, 1, 0.20, 0.22],
          [0.30, 0.28, 0.10, 0.20, 1, 0.88],
          [0.32, 0.30, 0.12, 0.22, 0.88, 1],
        ],
        flag: 'The paper gives no rule for the good pool, and does not say which factors are in it.',
      } },
    ],
    source: `${PAPER}, Table 1 and Section 4; the names are those of Table 1, their recipes are our reading of the names, the rule, the strengths and the correlations are made up`,
  },
  {
    id: 'combination',
    chapter: 'Portfolio',
    title: 'After the search: one score, one test',
    layout: 'bottom',
    grid: '1fr 1.6fr',
    mark: { data: ['good'], accent: ['ridge', 'portfolio'] },
    cols: [
      [
        { p: '**One score** from the three factors kept in the good pool, in two steps:' },
        { ul: [
          '**Rescale.** Each day, the scores of each factor become [](formula:hf-zscore): mean 0 and sd 1 across the coins. Now the three can be added.',
          '**Weigh.** Three weights, fit once on 2020–2022 by [ridge regression](term:hf-ridge-weights): the sum that best predicts the return after.',
        ] },
        { math: tex`\text{score}_{i,t} = 0.5\,z_{1} + 0.3\,z_{2} + 0.2\,z_{3}` },
        { p: '**One test.** Each day of 2024–2026: sort the coins into five groups by score, buy the top group and [short](term:long-short) the bottom one.' },
      ],
      [
        { reveal: {
          numeric: true,
          head: ['Coin', '$z_1$', '$z_2$', '$z_3$', 'Score', 'Trade', 'Return after'],
          rows: [
            ['PEPE', '1.5', '0.9', '0.1', '1.04', 'buy', '+1.2%'],
            ['DOGE', '0.5', '−0.1', '1.8', '0.58', '', '+0.5%'],
            ['SOL', '0.0', '1.3', '−1.2', '0.15', '', '+1.0%'],
            ['ETH', '−0.5', '−0.8', '−0.5', '−0.59', '', '−0.2%'],
            ['BTC', '−1.5', '−1.3', '−0.2', '−1.18', 'short', '−0.3%'],
          ],
          base: [0],
          steps: [
            { show: [1, 2, 3], note: 'The three factors of the good pool, rescaled on one day.' },
            { show: [4], note: 'Score $= 0.5\\,z_1 + 0.3\\,z_2 + 0.2\\,z_3$. For PEPE: $0.75 + 0.27 + 0.02 = 1.04$.' },
            { show: [5], rows: [0, 4], note: 'Buy the top group, short the bottom one, [the same amount](term:equal-weight) in each coin. Here a group is one coin; in the paper, a fifth of all coins.' },
            { show: [6], rows: [0, 4], note: 'The day: $1.2\\% - (-0.3\\%) = +1.5\\%$ before fees. The same every day of 2024–2026.' },
          ],
        } },
      ],
    ],
    source: `${PAPER}, Sections 3 to 5; the weights, the coins and their numbers are made up`,
  },

  // ---------- Related: who else constrains a search for factors ----------
  {
    id: 'related',
    chapter: 'Related',
    title: 'Related work',
    layout: 'bottom',
    grid: '1fr',
    cols: [
      [
        { reveal: {
          head: ['System', 'Who proposes', 'What constrains it', 'What it is checked against'],
          base: [0, 1, 2, 3],
          steps: [0, 1, 2, 3].map((row) => ({ rows: [row] })),
          rows: [
            ['[AlphaGen](term:alphagen-2023) (2023), Chinese stocks', 'a model trained by reinforcement learning', 'it can only pick a next symbol that keeps the formula valid, up to 20 symbols', 'genetic programming and other models'],
            ['[AlphaAgent](term:alphaagent-2025) (2025), Chinese and US stocks', 'LLM agents', 'a library of operators; a new factor must differ from known ones and match its hypothesis', 'other LLM and deep-learning systems'],
            ['[The same authors, earlier](term:huang-fan-2026) (2026), US stocks', 'an LLM agent', 'the same kind of grammar; a gate on the IC and on the Sharpe ratio', 'a higher bar, $|t| > 3$, against [multiple testing](term:multiple-testing)'],
            ['[This paper](term:hypotheses-to-factors-2026) (2026), crypto', 'an LLM agent', 'a DSL, described in words; a gate on the IC', 'no baseline; no count of what was tried'],
          ],
        } },
        { flag: 'The paper cites neither AlphaGen nor AlphaAgent.' },
      ],
    ],
    source: `AlphaGen (2023); AlphaAgent (2025); Huang and Fan (2026); ${PAPER}`,
  },

  // ---------- Results: what came out, read critically ----------
  {
    id: 'number',
    chapter: 'Results',
    title: 'What came out, and how to read it',
    layout: 'side',
    mark: { accent: ['ridge', 'portfolio'] },
    detail: { fig: 'quintiles' },
    blocks: [
      { p: 'Five rounds took the agent from broad exploration to one mechanism: small, thinly traded coins with a wide daily range and a rising price. 25 factors were kept.' },
      { table: {
        numeric: true,
        head: ['2024–2026', 'Return a year'],
        rows: [
          ['Coins bought (top fifth)', '−10.4%'],
          ['Coins shorted (bottom fifth)', '−52.9%'],
          ['Bought minus shorted', '+44.5%'],
        ],
      } },
      { ul: [
        'Every group lost money. [The 44.55%](term:hf-return) is the gap between the two ends, mostly from the short side.',
        'The [Sharpe ratio](term:sharpe) is 1.55. Over two years, that puts the mean about 2.2 standard errors from zero.',
      ] },
      { flag: 'The text says the top group more than doubles the market. In Figure 2 and Table 2 every group loses money.' },
    ],
    source: `Figure 2, Table 2 and Section 1 of ${PAPER}; the 2.2 is our arithmetic`,
  },
  {
    id: 'reach',
    chapter: 'Results',
    title: 'Why the number is out of reach',
    layout: 'side',
    mark: { accent: ['portfolio', 'config'] },
    detail: { fig: 'fees' },
    blocks: [
      { ul: [
        '**Costs.** The result assumes a fee of 5 [basis points](term:basis-point) a trade. In Figure 3 the gain shrinks at 10, is gone at 20, and turns into a heavy loss at 50. Small coins often cost more than that to trade.',
        '**Shorting.** Most of the gain comes from shorting small coins, often costly or impossible; the backtest charges nothing for it.',
        '**Size.** With weights by market cap in place of equal weights, the paper says the portfolio does poorly: the effect lives in coins too small to take much money.',
      ] },
      { flag: 'Table 3 gives 1.2% to 1.6% a year at fees of 10 to 30 basis points, which fits neither Figure 3 nor the 44.55%.' },
    ],
    source: `Figure 3, Table 3 and Section 1 of ${PAPER}; the remarks on the costs of small coins and of shorting them are our reading`,
  },

  // ---------- Discussion ----------
  // what the fixed configuration controls and what it leaves to the agent, lit on the figure in two colours; then
  // what trying many candidates does to a fixed bar
  {
    id: 'protocol',
    chapter: 'Discussion',
    title: 'What is fixed, and what is left to the agent',
    layout: 'bottom',
    grid: '1fr',
    mark: { bull: ['data', 'config', 'engine', 'gate', 'mechanical', 'hold', 'ridge', 'portfolio'], bear: ['agent', 'hypothesis', 'good'] },
    cols: [
      [
        { table: {
          head: ['Fixed in code before the search (green)', 'Left to the agent (red)'],
          rows: [
            ['the data, and its split into years', 'which ideas to try'],
            ['the metrics and the two thresholds of the gate', 'how many to try'],
            ['the costs, the combination, the portfolio', 'which passed factors go to the good pool'],
          ],
        } },
        { p: '**So the agent cannot lower the bar for a weak factor. But it can try again and again, and with enough tries, luck passes the bar.**' },
      ],
    ],
    source: `${PAPER}, Section 4; our reading`,
  },
  // how a useless factor reaches the good pool when the agent tries again and again: a simulation, step by step,
  // each step lighting its part of the figure and drawing one more layer of the picture (Luck.jsx)
  {
    id: 'luck',
    chapter: 'Discussion',
    title: 'How luck gets into the good pool',
    layout: 'bottom',
    grid: '1fr 1.05fr',
    mark: { sft: ['agent', 'hypothesis'], rft: ['gate'], data: ['trace', 'hold', 'good'], accent: ['mechanical'] },
    cols: [
      [
        { steps: [
          { who: 'Agent', what: `Tries ${LUCK.tried} factors. Say that none works: on 2020–2022 each [](formula:hf-t-ic) is luck, scattered around 0.`, mark: { sft: ['agent', 'hypothesis'] } },
          { who: 'Gate', what: `Passes those with $t_{\\mathrm{IC}} \\ge ${luck.gate}$. By luck alone, ${LUCK.passed} of the ${LUCK.tried} pass.`, mark: { rft: ['gate'], data: ['hold'] } },
          { who: 'Agent', what: `Reads in the trace that these ${LUCK.passed} ideas passed, and tries ${LUCK.variants / LUCK.passed} variants of each, on the same years. A variant ranks the coins almost like its parent, so it shares its luck: ${LUCK.variantsPassed} of ${LUCK.variants} pass.`, mark: { data: ['trace'], sft: ['agent'], accent: ['mechanical'] }, quiet: ['trace'] },
          { who: 'Agent', what: `Keeps the ${LUCK.passed} ideas in the good pool. Each looks confirmed twice: it passed, and so did its variants.`, mark: { data: ['good'] } },
          { who: 'Test', what: 'On 2024–2026 the luck is not there: none of them passes again.', mark: { accent: ['portfolio'] } },
        ] },
      ],
      [
        { luck },
        { p: 'Each dot: a useless factor, placed by its $t_{\\mathrm{IC}}$. Hollow: a variant. Ringed: the good pool.' },
        { flag: 'Only data that the search never saw can tell luck from an effect. The paper reports neither $\\tau_t$ nor how many factors were tried.' },
      ],
    ],
    source: `A simulation of ours (scripts/luck.py, seed ${luck.seed}): useless factors with $t_{\\mathrm{IC}}$ standard normal and independent; a variant correlated 0.95 with its parent on the same years. ${PAPER}, Section 4`,
  },
  {
    id: 'limitations',
    chapter: 'Discussion',
    title: 'Limitations',
    layout: 'side',
    mark: { sft: ['agent'], accent: ['portfolio'] },
    blocks: [
      { ul: [
        'The gain is in small coins and on the short side; with weights by market cap the portfolio does not work (as the paper says).',
        'No baseline: the agent is not compared with mechanical search alone, random search, or genetic programming over the same DSL.',
        'The DSL, the thresholds of the gate and the trace are described, not shown: no code, no numbers, no log.',
        'The paper disagrees with itself: Table 3 against Figure 3; a rolling window (Section 5) against one fixed split (Sections 1 and 4); data to December 2025 against a figure that runs to February 2026.',
        'One market, and one out-of-sample period of about two years.',
      ] },
    ],
    source: `${PAPER}; Huang and Fan (2026); our reading`,
  },
  // the works that go further than a grammar and a list of names, as a table, and the question we draw from them
  {
    id: 'beyond',
    chapter: 'Discussion',
    title: 'Later work, and our question',
    layout: 'bottom',
    grid: '1.3fr 1fr',
    main: 'dslflow',
    mark: { rft: ['grammar', 'names'] },
    cols: [
      [
        { p: 'Neither of these finds factors. Each is one more check on what the AI wrote, at the place of the grammar and the names.' },
        { table: {
          head: ['Year', 'Work', 'Authors', 'What it checks'],
          rows: [
            ['2026', '[Temporal non-interference](term:fonseca-2026)', 'Fonseca', 'On the program of a backtest: does any step use information from after the day of the decision?'],
            ['2026', '[A certified grammar for alphas](term:tu-2026)', 'Tu, Xiang, Huang', 'On one formula: does its value change when past prices are adjusted again, after a later split?'],
          ],
        } },
        { p: 'In both, the argument is on paper and the check is a separate program.' },
      ],
      [
        { h: 'Our question' },
        { p: 'Can the factor itself be formal code? In Lean it is a term of a type: Lean checks it, and the same term is what the backtest runs.' },
        { lang: 'lean', code: code(
          'inductive Factor where',
          '  | input (x : Input)',
          '  | avg (days : Nat) (f : Factor)      -- over past days',
          '  | log (f : Factor)',
          '  | add (f g : Factor)',
          '',
          'def momentum : Factor := .avg 3 (.input .ret)',
          '',
          'theorem no_lookahead (f : Factor) (d d\' : Data) (i t : Nat)',
          '    (h : ∀ x j s, s ≤ t → d x j s = d\' x j s) :',
          '    f.eval d i t = f.eval d\' i t',
        ) },
      ],
    ],
    source: `Fonseca (2026); Tu, Xiang and Huang (2026); the Lean code is ours`,
  },
  {
    id: 'conclusion',
    chapter: 'Discussion',
    title: 'Conclusion',
    layout: 'bottom',
    grid: '1fr 1fr',
    mark: { data: ['trace'], sft: ['agent'], rft: ['engine', 'gate'], accent: ['config'] },
    cols: [
      [{ p: 'LLM agents are most useful in empirical research as hypothesis-search policies inside controlled evaluation environments: constrained actions, append-only traces, pre-specified tests.' }],
      [{ p: 'In crypto, the workflow finds liquidity-scarcity, range-attention, and trend-continuation factors. It is not a frictionless large-cap strategy, but its successes and its limits can both be inspected.' }],
    ],
    source: `${PAPER}, Section 6`,
  },
];

export const CHAPTERS = [...new Set(STOPS.map((s) => s.chapter))];

// A click on a module goes to the stop that explains it.
export const OPEN = {
  framework: {
    round: 'round', trace: 'agent', agent: 'agent', candidates: 'candidates', mechanical: 'candidates', hypothesis: 'candidates',
    dsl: 'dsl', engine: 'ic', gate: 'gate', config: 'protocol', data: 'result',
    after: 'combination', hold: 'pools', good: 'pools', ridge: 'combination', portfolio: 'number',
  },
};
