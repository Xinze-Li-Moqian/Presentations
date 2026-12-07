import framework from '../figures/dark/hypotheses-framework.svg';
import agentic from '../figures/dark/hypotheses-fig1-agentic-ai.png';
import quintiles from '../figures/dark/hypotheses-fig2-quintile-backtest.png';
import fees from '../figures/dark/hypotheses-fig3-fee-sensitivity.png';

// Talk 2: "From Hypotheses to Factors: Constrained LLM Agents in Cryptocurrency Markets", as a walk through
// its figures (pages/FigureWalk.jsx).
//
// Paper: Huang, Fan, Hu, Ye, arXiv:2604.26747 (IJCAI 2026 format). The paper has no figure of its method, so
// the main figure is our drawing of Sections 3 and 4 (scripts/figures.py, framework()), in the manner of the
// paper figures of Talk 1; the page says so. Its three figures (agentic AI, the quintile backtest, the fee
// sensitivity) open under it. Where the paper does not agree with itself, the page says so in red.
// The search loop is lit by role: what the agent reads and writes blue, the agent and its hypotheses yellow,
// the engine and the gate green.

const tex = String.raw;

export const FIGURES = {
  framework: { src: framework, name: 'hypotheses-framework', alt: 'Our drawing of the framework: in a search round the agent reads the experiment trace, proposes mechanical variants and hypothesis candidates, writes them as factor DSL recipes, and the evaluation engine and the selection gate score them on the training window under a fixed configuration; passed factors go to a hold pool, a curated good pool, a ridge combination and quintile portfolio tests' },
  agentic: { src: agentic, name: 'hypotheses-fig1-agentic-ai', alt: 'Traditional AI relies on human prompt design and predefined rules; agentic AI perceives context, reasons and plans, takes and adapts actions, and learns from results' },
  quintiles: { src: quintiles, name: 'hypotheses-fig2-quintile-backtest', alt: 'Equity curves of the five quintile portfolios, of the long-short portfolio, and the daily IC of the combined signal, equal-weighted, January 2024 to early 2026' },
  fees: { src: fees, name: 'hypotheses-fig3-fee-sensitivity', alt: 'Long-short equity curves for one-way fees of 0, 1, 3, 5, 10, 20 and 50 basis points, equal-weighted' },
};

export const MAIN = 'framework';

const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';
const DRAWN = 'Our drawing of Sections 3 and 4 of';

// One stop per press of the arrow key (see pages/FigureWalk.jsx for the fields).
export const STOPS = [
  // ---------- Overview ----------
  {
    id: 'motivation',
    chapter: 'Overview',
    title: 'From Hypotheses to Factors',
    layout: 'bottom',
    grid: '1fr 1fr',
    cols: [
      [
        { h: 'Problem' },
        { p: 'LLM agents can read prior results, propose hypotheses, write programs, and revise plans. If an agent can freely change features, code, data splits, or evaluation rules, strong results may reflect uncontrolled search rather than valid discovery.' },
      ],
      [
        { h: 'Approach' },
        { p: 'Factor discovery as sequential hypothesis search: the agent proposes falsifiable hypotheses as recipes in a constrained factor DSL, and a deterministic engine enforces fixed data splits, selection gates, [transaction costs](term:transaction-cost), and portfolio tests.' },
        { p: 'A [ridge](term:ridge)-combined portfolio trained on 2020–2022 earns 44.55% a year with a [Sharpe ratio](term:sharpe) of 1.55 in 2024–2026, [out of sample](term:out-of-sample), after a 5 [basis point](term:basis-point) one-way cost.' },
      ],
    ],
    source: `${PAPER}, Abstract and Section 1`,
  },
  {
    id: 'agentic',
    chapter: 'Overview',
    title: 'Why an agent',
    layout: 'detail',
    mark: { sft: ['agent'] },
    detail: { fig: 'agentic' },
    blocks: [{ p: 'Agentic AI works through goal-directed reasoning, adaptive action, and iterative feedback loops rather than predefined static rules. Factor research is such a loop: what to test, how to write it, which failures matter, what to try next.' }],
    source: `Figure 1 and Section 1 of ${PAPER}`,
  },
  {
    id: 'framework',
    chapter: 'Overview',
    title: 'The framework',
    layout: 'bottom',
    grid: '1fr 1fr',
    mark: { data: ['trace', 'data'], sft: ['agent', 'hypothesis'], rft: ['engine', 'gate'], accent: ['config'] },
    cols: [
      [{ p: 'The design separates reasoning from evaluation. The agent controls the direction of search; a deterministic engine computes the signals, applies the gate, and records everything, failures included.' }],
      [{ p: 'The paper has no figure of its method: this one is our drawing of Sections 3 and 4. Every box can be clicked.' }],
    ],
    source: `${DRAWN} ${PAPER}`,
  },

  // ---------- Method ----------
  {
    id: 'round',
    chapter: 'Method',
    title: 'One round, step by step',
    layout: 'side',
    mark: { data: ['trace'], sft: ['agent', 'hypothesis'], rft: ['engine', 'gate'], accent: ['mechanical', 'dsl'] },
    blocks: [
      { table: {
        head: ['', 'Who', 'What'],
        rows: [
          ['1', 'Agent', 'Reads the trace: confirmed, rejected, near-threshold mechanisms.'],
          ['2', 'Both', '[Mechanical variants](card:hf-candidates) of the best factors, and [hypotheses](card:hf-candidates#2) from the agent.'],
          ['3', 'Agent', 'Writes each as a [DSL recipe](card:hf-dsl).'],
          ['4', 'Engine', 'Computes scores and [metrics](card:hf-engine) on 2020–2022.'],
          ['5', 'Engine', 'Applies the [gate](card:hf-engine#4), logs pass or fail.'],
          ['6', 'Agent', 'Interprets, sums up the round, updates the [pools](card:hf-pools).'],
          ['7', 'Engine', 'After the last round: [ridge and portfolios](card:hf-portfolio), out of sample.'],
        ],
      } },
      { p: 'The whole round on one page: [who does what](card:hf-round), and [the entry a candidate leaves](card:hf-round#2) in the trace.' },
    ],
    source: `${PAPER}, Section 4.1`,
  },
  {
    id: 'formulation',
    chapter: 'Method',
    title: 'Sequential hypothesis search',
    layout: 'detail',
    mark: { data: ['trace'], sft: ['agent'], rft: ['engine'] },
    detail: {
      math: [
        { label: 'Target: enter the day after the signal, hold one day', tex: tex`r_{i,t+1:t+2} = \frac{P_{i,t+2}}{P_{i,t+1}} - 1` },
        { label: 'A factor: a symbolic recipe, not a trained network', tex: tex`f_\theta : x_{i,t} \mapsto s_{i,t}` },
        { label: 'Round k: what the agent sees, and what it does', tex: tex`h_k = \{C_{1:k-1},\, M_{1:k-1},\, E_{1:k-1}\} \qquad a_k = \{c_{k,1}, \ldots, c_{k,n_k}\}` },
        { label: 'What the engine returns for each candidate', tex: tex`m(c_{k,j}) = \big(\overline{\mathrm{IC}},\ t_{\mathrm{IC}},\ \mathrm{Sharpe}_{LS},\ \mathrm{coverage}\big)` },
      ],
    },
    blocks: [{ p: 'C are the candidates so far, M their metrics ([IC](term:ic), its [t-statistic](term:t-statistic), [Sharpe](term:sharpe), coverage), E the notes and decisions in the log. Each candidate is a falsifiable hypothesis, a rationale, a type, and a recipe. [The symbols, one by one](card:hf-round#3).' }],
    source: `${PAPER}, Section 3`,
  },
  {
    id: 'agent',
    chapter: 'Method',
    title: 'The agent and the trace',
    layout: 'side',
    mark: { data: ['trace'], sft: ['agent'] },
    blocks: [
      { ul: [
        'The agent reads the experiment trace and picks out confirmed, rejected, and near-threshold mechanisms.',
        'It is GPT-5.4 with a fixed system prompt: an autonomous quantitative researcher working under the DSL and the engine.',
        'It cannot change the data splits, the metrics, or the thresholds.',
        'After each round it writes interpretations and a round summary that sets the next direction.',
        'The trace is append-only: hypothesis, rationale, recipe, metrics, interpretation, and decision for every candidate.',
      ] },
      { p: '[What one entry of the trace looks like](card:hf-round#2).' },
    ],
    source: `${PAPER}, Sections 1 and 4`,
  },
  {
    id: 'candidates',
    chapter: 'Method',
    title: 'Two kinds of candidates',
    layout: 'side',
    mark: { accent: ['mechanical'], sft: ['hypothesis'] },
    blocks: [
      { h: 'Mechanical variants' },
      { p: 'One-period lags, short rolling averages, and cross-sectionally standardized versions of the best passed factors: they test whether a signal survives small changes.' },
      { h: 'Hypothesis candidates' },
      { p: 'Written by the agent, each with five fields: a name, a falsifiable hypothesis, a rationale, a type (exploratory or exploiting a confirmed mechanism), and an executable recipe.' },
      { h: 'Why both' },
      { p: 'Mechanical variants alone over-exploit early discoveries and produce near-duplicates; hypotheses alone drift into unconstrained exploration.' },
      { p: 'In detail: [the three variants](card:hf-candidates), [the five fields](card:hf-candidates#2), [why both](card:hf-candidates#3).' },
    ],
    source: `${PAPER}, Sections 3 and 4`,
  },
  {
    id: 'dsl',
    chapter: 'Method',
    title: 'The factor DSL',
    layout: 'detail',
    mark: { sft: ['hypothesis'], accent: ['dsl'] },
    detail: {
      math: [
        { label: 'Hypothesis: speculative demand gathers in small, high-range tokens with muted recent volume shocks', wide: true, tex: tex`s_{i,t} = \mathrm{rank}_t\big(-0.6\,\log(1+\mathrm{mcap}_{i,t}) + 0.5\,\mathrm{MA}_{10}(\mathrm{range}_{i,t}) - 0.2\,\mathrm{MA}_{3}(\Delta\mathrm{volume}_{i,t})\big)` },
      ],
    },
    blocks: [
      { p: 'A recipe is a shallow expression tree over point-in-time daily variables: open, high, low, close, volume, market cap, returns, relative volume, realized volatility, price to moving average, high-low range, volume change.' },
      { p: 'Operators: cross-sectional (rank, [z-score](term:z-score)), time-series (lag, rolling mean and std, difference), nonlinear (log, abs, clip), and linear combinations. No arbitrary code, no forward-looking columns ([look-ahead bias](term:look-ahead-bias)).' },
      { p: '[The recipe as a tree](card:hf-dsl#2), [worked through on five tokens](card:hf-dsl#3), and [what the grammar refuses](card:hf-dsl#4).' },
    ],
    source: `${PAPER}, Section 4`,
  },
  {
    id: 'gate',
    chapter: 'Method',
    title: 'Evaluation engine and gate',
    layout: 'detail',
    mark: { data: ['data'], rft: ['engine', 'gate'] },
    detail: {
      math: [
        { label: 'Daily information coefficient', tex: tex`\mathrm{IC}_t = \mathrm{corr}_{i \in \mathcal{I}_t}\big(s_{i,t},\ r_{i,t+1:t+2}\big)` },
        { label: 'The gate, on the training window only', tex: tex`\overline{\mathrm{IC}} \ge \tau_{\mathrm{IC}} \quad \text{and} \quad t_{\mathrm{IC}} \ge \tau_t` },
      ],
    },
    blocks: [
      { p: 'The [IC](term:ic) of each day, averaged over the training window, and its [t-statistic](term:t-statistic). A candidate that passes goes to the hold pool; one that fails stays in the trace as negative evidence. The thresholds are fixed before the round.' },
      { p: 'Validation results may be looked at, but they never change a pass or a fail. The pure [out-of-sample](term:out-of-sample) period is kept for the very end.' },
      { p: 'Step by step: [the timing](card:hf-engine), [one day of IC](card:hf-engine#2), [the four metrics](card:hf-engine#3), [the gate](card:hf-engine#4).' },
    ],
    source: `${PAPER}, Sections 3 and 4`,
  },
  {
    id: 'protocol',
    chapter: 'Method',
    title: 'Design choice: a fixed protocol',
    layout: 'side',
    mark: { accent: ['config'], rft: ['gate', 'engine'] },
    blocks: [
      { h: 'Choice' },
      { p: 'The agent never changes the evaluation rule within a search session. Time splits, gate thresholds, [trading costs](term:transaction-cost), and portfolio settings are fixed in a configuration file.' },
      { h: 'Reason' },
      { ul: [
        'The agent cannot bend the protocol to let weak candidates pass.',
        'Successful and failed hypotheses both stay auditable.',
      ] },
      { h: 'Trade-off' },
      { ul: [
        'The agent still chooses what to test, and every candidate is tested on the same 2020–2022 window: the more candidates, the more chance that one passes by luck ([multiple testing](term:multiple-testing)).',
        'The paper reports 25 single factors but not how many candidates were tested in all.',
      ] },
    ],
    source: `${PAPER}, Section 4; trade-off: our reading`,
  },
  {
    id: 'pools',
    chapter: 'Method',
    title: 'Hold pool and good pool',
    layout: 'side',
    mark: { rft: ['gate'], data: ['hold', 'good'] },
    blocks: [
      { p: 'Every candidate that passes the gate enters the hold pool. The agent then curates a smaller good pool by empirical strength, diversity of mechanism, and redundancy with factors already there.' },
      { p: 'Without this step the final model would overweight whichever family happened to produce many near-duplicates: [the two pools](card:hf-pools), [the near-duplicates of Table 1](card:hf-pools#2).' },
    ],
    source: `${PAPER}, Section 4`,
  },
  {
    id: 'combination',
    chapter: 'Method',
    title: 'Ridge combination and portfolio tests',
    layout: 'detail',
    mark: { data: ['good'], accent: ['ridge', 'portfolio'] },
    detail: {
      math: [
        { label: 'Fit after the search, on the training window only', wide: true, tex: tex`\hat\beta = \arg\min_\beta \sum_{(i,t) \in \mathcal{T}_{\text{train}}} \big(r_{i,t+1:t+2} - S_{i,t}\,\beta\big)^2 + \lambda\,\lVert\beta\rVert_2^2` },
      ],
    },
    blocks: [{ p: 'S is the matrix of good factors, each standardized across assets by date. The combined score sorts assets into [quintiles](term:quintile-portfolio): [long the top, short the bottom](term:long-short), equal-weighted and market-cap-weighted, on training, validation, and pure out-of-sample periods.' },
      { p: '[Why ridge](card:hf-portfolio), and [how a quintile portfolio is built](card:hf-portfolio#2).' },
    ],
    source: `${PAPER}, Sections 3 to 5`,
  },

  // ---------- Results ----------
  {
    id: 'data',
    chapter: 'Results',
    title: 'Data and splits',
    layout: 'side',
    mark: { data: ['data'], accent: ['config'] },
    blocks: [
      { ul: [
        'CoinMarketCap daily data, January 2020 to December 2025: prices, volumes, market capitalizations.',
        'Coins with fewer than 180 days of history, or with average daily volume below a threshold, are left out.',
        'Selection on 2020–2022, validation on 2023, pure [out-of-sample](term:out-of-sample) from 2024.',
      ] },
      { flag: 'The threshold on volume is not given.' },
    ],
    source: `${PAPER}, Sections 1 and 5`,
  },
  {
    id: 'search-path',
    chapter: 'Results',
    title: 'What the search found',
    layout: 'side',
    mark: { sft: ['agent', 'hypothesis'], data: ['trace', 'good'] },
    blocks: [
      { p: 'Over five rounds the agent moves from broad exploration (size, volatility, range, liquidity, momentum) to one compact mechanism: small, liquidity-scarce tokens with a persistent intraday range and a positive trend tend to outperform.' },
      { p: 'The failures teach too: changes in range and recoveries in volume are noisy, while level-based scarcity and attention measures are more stable.' },
    ],
    source: `${PAPER}, Sections 1 and 6`,
  },
  {
    id: 'single-factors',
    chapter: 'Results',
    title: 'Single factors',
    layout: 'side',
    mark: { data: ['good'] },
    blocks: [
      { p: '25 single factors; the 9 best by pure out-of-sample [Sharpe ratio](term:sharpe):' },
      { table: {
        numeric: true,
        head: ['Factor', 'OOS Sharpe'],
        rows: [
          ['h1_smallcap_lowvol_logret_vol', '2.41'],
          ['h5_smallcap_low_volume_range20', '2.41'],
          ['h4_low_volume_smallcap_range5', '2.25'],
          ['h1_highrange_lowvol_short_window', '2.15'],
          ['h3_lag_momentum_highrange', '1.88'],
          ['h4_smallcap_low_dollar_volume', '1.80'],
          ['h5_highrange_low_dollar_volume', '1.73'],
          ['h4_lag_mom_highrange_20d_range', '1.73'],
          ['h2_momentum_lowvol_short_window', '1.70'],
        ],
      } },
    ],
    source: `${PAPER}, Table 1`,
  },
  {
    id: 'curves',
    chapter: 'Results',
    title: 'Quintile portfolios, 2024 onward',
    layout: 'side',
    mark: { accent: ['ridge', 'portfolio'] },
    detail: { fig: 'quintiles' },
    blocks: [
      { p: 'Assets sorted into [quintiles](term:quintile-portfolio) by the combined score, equal-weighted. The order of the quintiles holds; the [long-short](term:long-short) spread rises to about 2.2 times its start.' },
      { flag: 'The text says the top quintile more than doubles the market. In this figure and in Table 2 every quintile loses money (the top one −10.4% a year): the gain comes from the spread.' },
    ],
    source: `Figure 2 and Table 2 of ${PAPER}`,
  },
  {
    id: 'combo',
    chapter: 'Results',
    title: 'The combined portfolio',
    layout: 'side',
    mark: { accent: ['portfolio'] },
    blocks: [
      { p: 'Equal-weighted, pure out-of-sample (selected columns):' },
      { table: {
        numeric: true,
        head: ['Group', 'Ann. return', '[Ann. vol](term:volatility)', '[Sharpe](term:sharpe)', '[Max DD](term:drawdown)'],
        rows: [
          ['Q0 (short)', '−52.9%', '68.8%', '−0.77', '−87.6%'],
          ['Q1', '−52.5%', '69.1%', '−0.76', '−88.8%'],
          ['Q2', '−47.0%', '62.6%', '−0.75', '−85.4%'],
          ['Q3', '−35.7%', '55.7%', '−0.64', '−81.9%'],
          ['Q4 (long)', '−10.4%', '51.9%', '−0.20', '−69.8%'],
          ['Long − short', '44.5%', '28.7%', '1.55', '−23.6%'],
        ],
      } },
      { p: 'The market-cap-weighted version performs poorly: the alpha sits in small tokens, and its capacity is limited. [How to read this table](card:hf-portfolio#3).' },
    ],
    source: `${PAPER}, Table 2 and Section 1`,
  },
  {
    id: 'fees',
    chapter: 'Results',
    title: 'Trading costs',
    layout: 'detail',
    mark: { accent: ['portfolio', 'config'] },
    detail: { fig: 'fees' },
    blocks: [
      { p: 'The [long-short](term:long-short) curve for one-way fees from 0 to 50 [basis points](term:basis-point). It stays profitable up to 10 bp, is near break-even at 20 bp, and loses at 50 bp.' },
      { p: '[What the costs take](card:hf-portfolio#4), from the [turnover](term:turnover).' },
      { flag: 'Table 3 gives 1.2% to 1.6% a year and Sharpe ratios of 0.46 to 0.57 at 10 to 30 bp, which match neither this figure nor the 44.5% at 5 bp.' },
    ],
    source: `Figure 3 and Table 3 of ${PAPER}`,
  },

  // ---------- Discussion ----------
  {
    id: 'limitations',
    chapter: 'Discussion',
    title: 'Limitations',
    layout: 'side',
    mark: { sft: ['agent'], accent: ['portfolio'] },
    blocks: [
      { ul: [
        'The alpha is in small tokens and short positions; the market-cap-weighted portfolio does not work (as the paper says).',
        'No baseline: the agent is not compared with mechanical search alone, random search, or genetic programming over the same DSL.',
        'The five rounds and their trace are described, but the trace is not shown.',
        'Section 5 calls the setup a rolling window, while Sections 1 and 4 describe one fixed split.',
        'One market and one out-of-sample period of about two years.',
      ] },
    ],
    source: `${PAPER}, Sections 1, 5 and 6; our reading`,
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
    dsl: 'dsl', engine: 'gate', gate: 'gate', config: 'protocol', data: 'data',
    after: 'combination', hold: 'pools', good: 'pools', ridge: 'combination', portfolio: 'combo',
  },
};
