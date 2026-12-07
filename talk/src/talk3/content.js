import pipeline from '../figures/dark/worldmodel-pipeline.svg';
import overview from '../figures/dark/worldmodel-fig1-overview.svg';
import regimes from '../figures/dark/worldmodel-fig2-regimes.svg';
import augmentations from '../figures/dark/worldmodel-fig3-augmentations.svg';
import probeSize from '../figures/dark/worldmodel-fig4-probe-size.svg';
import variance from '../figures/dark/worldmodel-fig5-variance.svg';
import scaling from '../figures/dark/worldmodel-fig6-scaling.svg';
import decay from '../figures/dark/worldmodel-fig7-decay.svg';
import organization from '../figures/dark/worldmodel-organization-tasks.svg';
import factors from '../figures/dark/worldmodel-factor-tasks.svg';
import summary from '../figures/dark/worldmodel-fig8-summary.svg';
import frontier from '../figures/dark/worldmodel-fig8b-frontier.svg';
import efq from '../figures/dark/worldmodel-efq.svg';

// Talk 3: "Towards Financial World Modeling", as a walk through its figures (pages/FigureWalk.jsx).
//
// Paper: Merchant, Guthrie, Mahns, Balestriero, Levy, arXiv:2610.09048v2 (NeurIPS 2026 format). Its Figure 1 is a
// figure of results, not of the method, so the main figure is our drawing of Sections 3 and 4 and Appendices A
// and B (scripts/figures.py, WORLD), and the page says so. The figures of the paper open under it. Where the
// paper leaves something out, the page says so in red.
// The pipeline is lit by role: the data grey, the encoder and its training yellow, the evaluation green.

const tex = String.raw;

export const FIGURES = {
  pipeline: { src: pipeline, name: 'worldmodel-pipeline', alt: 'Our drawing of the method: Market-1T at one second, a universe chosen each month from the month before, a view of one stock as tokens, an encoder trained in one of several ways (supervised, self-supervised, a frozen time-series foundation model, or not at all), its embedding, and two evaluations of the frozen embedding: a ridge probe scored by rank IC, and tests of how the embedding is organized' },
  overview: { src: overview, name: 'worldmodel-fig1-overview', alt: 'Three augmentations of the same stock and how LeJEPA trained with each ranks among 14 self-supervised methods on day clustering, firm clustering, return, volatility change and spread change; and rank IC against training FLOPs for ViT-Tiny, ViT-Small and ViT-Base' },
  regimes: { src: regimes, name: 'worldmodel-fig2-regimes', alt: 'Rank IC of the same supervised multihead encoder in every month from 2008 to 2025, for return, volatility change and spread change, with the 32 evaluation months highlighted' },
  augmentations: { src: augmentations, name: 'worldmodel-fig3-augmentations', alt: 'A base view of McDonald\'s on one day, and the second view each augmentation pairs it with: another stretch of the same day, the same day time-warped, with Gaussian noise, another stock at the same time, another stock of the same industry at the same time' },
  probeSize: { src: probeSize, name: 'worldmodel-fig4-probe-size', alt: 'Rank IC of the ridge probe against the number of rows it was fit on, from about two thousand to over a million, for return, volatility change and spread change' },
  variance: { src: variance, name: 'worldmodel-fig5-variance', alt: 'Rank IC of ten seeds in each of ten months, for the three tasks, with the Random ViT beside each month' },
  scaling: { src: scaling, name: 'worldmodel-fig6-scaling', alt: 'Rank IC against training FLOPs for ViT-Tiny, ViT-Small and ViT-Base on the three tasks: at equal compute the smallest model is best' },
  decay: { src: decay, name: 'worldmodel-fig7-decay', alt: 'Rank IC relative to a model retrained closer to the evaluation month, against the months between training and evaluation, for the three tasks' },
  organization: { src: organization, name: 'worldmodel-organization-tasks', alt: 'Four retrieval tasks drawn on a map of embeddings: partner matched view, own-day centroid, own-firm centroid, partner firm centroid' },
  factors: { src: factors, name: 'worldmodel-factor-tasks', alt: 'Statistical factors from the correlation matrix of realized returns, stocks in loading space, decoding one loading from the embedding, and how much of the loading space the top principal components of the embedding span' },
  summary: { src: summary, name: 'worldmodel-fig8-summary', alt: 'Spearman correlations between the rankings of the 19 encoders on every pair of tasks: prediction, organization, factor structure' },
  frontier: { src: frontier, name: 'worldmodel-fig8b-frontier', alt: 'Each encoder placed by its average forecasting rank and its average organization rank: the two are unrelated' },
  efq: { src: efq, name: 'worldmodel-efq', alt: 'Annualized Sharpe of a dollar-neutral book against EFQ, the share of the quoted half-spread paid, exiting after 15 minutes or in the closing auction' },
};

export const MAIN = 'pipeline';

const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';
const DRAWN = 'Our drawing of Sections 3 and 4 and Appendices A and B of';

// One stop per press of the arrow key (see pages/FigureWalk.jsx for the fields).
export const STOPS = [
  // ---------- Overview ----------
  {
    id: 'motivation',
    chapter: 'Overview',
    title: 'Towards Financial World Modeling',
    layout: 'bottom',
    grid: '1fr 1fr',
    cols: [
      [
        { h: 'Problem' },
        { p: 'A world model needs a **state**: a summary of the market that a model can plan with, for tasks it may not know at training time. Financial representations have mostly been judged on one task, on one short period, on small data.' },
      ],
      [
        { h: 'Three contributions' },
        { ul: [
          '**[Market-1T](term:market-1t)**: every U.S.-traded stock, every second, 2008 to 2025; nearly a trillion rows.',
          '**A protocol**: 32 test months across 18 years, each model trained only on the six months before.',
          '**A study**: 18 ways to train the same encoder, judged on what it predicts and on how its space is organized.',
        ] },
      ],
    ],
    source: `${PAPER}, Abstract and Section 1`,
  },
  {
    id: 'world-model',
    chapter: 'Overview',
    title: 'What a world model is, and which part this is',
    layout: 'side',
    mark: { sft: ['encoder'], data: ['embedding'] },
    blocks: [
      { p: 'A world model has three parts: an **encoder** that turns an observation into a state, a **dynamics model** that predicts the next state, given an action, and a **planner** that picks actions by imagining their outcomes.' },
      { p: '[DINO-WM](term:dino-wm), [V-JEPA 2](term:v-jepa-2) and [LeWM](term:lewm), from video and robotics, differ in how they get the encoder. This paper builds only the first part, for markets: which way of training the encoder keeps what a planner would need?' },
      { p: 'In more detail: [the three parts](card:wm-world), and [why a trader would want one](card:wm-world#2).' },
      { flag: 'No dynamics, no actions, no planning yet: "towards" is in the title.' },
    ],
    source: `${PAPER}, Sections 1 and 2`,
  },
  {
    id: 'framework',
    chapter: 'Overview',
    title: 'The pipeline',
    layout: 'bottom',
    grid: '1fr 1fr',
    mark: { data: ['market1t', 'universe', 'view', 'embedding'], sft: ['encoder', 'supervised', 'ssl', 'tsfm', 'random'], rft: ['probe', 'ic', 'latent'] },
    cols: [
      [{ p: 'Data in grey, the encoder and the ways to train it in yellow, the two evaluations in green. Every method gets the same data, the same network (a [ViT-S](term:vit)), the same probe and the same months; only the training changes.' }],
      [{ p: 'The paper has no figure of its method: this one is our drawing of its text. Every box can be clicked.' }],
    ],
    source: `${DRAWN} ${PAPER}`,
  },
  {
    id: 'findings',
    chapter: 'Overview',
    title: 'The findings, in the paper\'s first figure',
    layout: 'detail',
    mark: { sft: ['ssl', 'supervised'], rft: ['ic', 'latent'] },
    detail: { fig: 'overview' },
    blocks: [
      { p: 'Left: the same method, [LeJEPA](term:lejepa), trained with three kinds of view pairs, ranks first on some tasks and near last on others. Matching two stretches of one stock clusters by firm (#1) and not by day (#14). Right: at equal compute, the smallest ViT forecasts best.' },
    ],
    source: `Figure 1 of ${PAPER}`,
  },

  // ---------- Data ----------
  {
    id: 'market1t',
    chapter: 'Data',
    title: 'Market-1T',
    layout: 'side',
    mark: { data: ['market1t'] },
    blocks: [
      { ul: [
        'Every [NBBO](term:nbbo) update and every trade of every U.S.-listed stock, 2008 to 2025, from the [consolidated tape](term:sip) (via [Massive](term:massive)).',
        'Turned into one row per stock per second: nearly one trillion rows.',
        'Starts in 2008: the first full year after [Regulation NMS](term:reg-nms) changed how trades are reported.',
      ] },
      { table: {
        head: ['Group', 'The 11 features of a second'],
        rows: [
          ['Order book', 'bid price, bid size, ask price, ask size'],
          ['Prices', 'open, high, low, close, [VWAP](term:vwap)'],
          ['Activity', 'volume, number of trades'],
        ],
      } },
      { p: 'Step by step: [one second, from events](card:wm-data), [seconds to minutes](card:wm-data#2), [against other datasets](card:wm-data#3).' },
    ],
    source: `${PAPER}, Section 3 and Appendix A`,
  },
  {
    id: 'universe',
    chapter: 'Data',
    title: 'A universe chosen every month',
    layout: 'side',
    mark: { data: ['universe'] },
    blocks: [
      { p: 'The tests use a liquid part of the market, chosen again each month from the month before:' },
      { ul: [
        '[common stock](term:common-stock) (no [ETFs](term:etf), [REITs](term:reit) or test symbols);',
        'average [VWAP](term:vwap) above $5;',
        'average daily [dollar volume](term:dollar-volume) of at least 20 million;',
        'trades in more than 20% of the seconds of the trading day.',
      ] },
      { p: 'About 700 stocks a day. A stock that later goes bankrupt is in the universe while it trades: no [survivorship bias](term:survivorship-bias), and nothing from the future decides who is in.' },
    ],
    source: `${PAPER}, Section 3 and Appendices A.6 and B`,
  },
  {
    id: 'view',
    chapter: 'Data',
    title: 'From a stock-day to a view',
    layout: 'side',
    mark: { data: ['view'] },
    blocks: [
      { ul: [
        'A view is one stock over a stretch of one day, cut into time steps, each step a token of 11 features.',
        'A step can be one second or many: seconds are merged by the rules of the market, never interpolated.',
        'Normalized by kind: all seven prices share one mean and standard deviation, so the order of low, [VWAP](term:vwap) and high and the [spread](term:spread) survive; sizes, volume and trade count go through $\\log(1+x)$ first.',
        'One extra token, the information token, tells the encoder what was taken out: the means and deviations, the start and end time, and the seconds per step.',
      ] },
      { p: 'Worked through: [normalizing one row](card:wm-data#4), [the information token](card:wm-data#5).' },
    ],
    source: `${PAPER}, Section 3 and Appendices A.7 and B`,
  },

  // ---------- Encoders ----------
  {
    id: 'encoder',
    chapter: 'Encoders',
    title: 'One network, many ways to train it',
    layout: 'side',
    mark: { sft: ['encoder', 'supervised', 'ssl', 'tsfm', 'random'], data: ['embedding'] },
    blocks: [
      { p: 'Every method trains the same [ViT-S](term:vit) (21M parameters, 384-wide [embedding](term:embedding)), on the same six months, with about the same number of views. Only the objective and the views change.' },
      { table: {
        head: ['Kind', 'How many', 'Trained on'],
        rows: [
          ['Supervised', '4', 'future return, volatility change, spread change, or all three'],
          ['[Self-supervised](term:ssl)', '14', 'the data itself: no labels'],
          ['[Frozen TSFMs](term:tsfm)', '3', 'their own pretraining; not retrained'],
          ['Random [ViT](term:vit)', '1', 'nothing: the floor'],
        ],
      } },
      { p: 'Each method is tuned on five months that are not test months: up to 125 runs per method, then 32 test runs, 1 to 2 [H100](term:h100)-hours each.' },
    ],
    source: `${PAPER}, Sections 1 and 4 and Appendix B`,
  },
  {
    id: 'supervised',
    chapter: 'Encoders',
    title: 'Supervised: learning to rank stocks',
    layout: 'side',
    mark: { sft: ['supervised', 'encoder'] },
    blocks: [
      { ul: [
        'A batch: 256 slots, each a day of the training window with 16 stocks of that day drawn at random.',
        'The head on the last token scores each stock; a [pairwise loss](term:learning-to-rank) asks that, of two stocks of the same day, the one that did better scores higher.',
        'Three specialists (return, volatility change, spread change) and one multihead model trained on all three at once.',
        '12 passes over the six months.',
      ] },
      { p: '[The pairwise loss on four stocks](card:wm-encoders).' },
      { flag: 'The paper names a pairwise learning-to-rank loss without giving its form.' },
    ],
    source: `${PAPER}, Appendix B`,
  },
  {
    id: 'ssl',
    chapter: 'Encoders',
    title: 'Self-supervised: two views, one state',
    layout: 'detail',
    mark: { sft: ['ssl', 'encoder'] },
    detail: { fig: 'augmentations' },
    blocks: [
      { p: 'Most of the 14 methods take two views and train the embeddings of the two to agree. What counts as "the same" is the augmentation, and it decides what the embedding keeps: [the five pairings](card:wm-encoders#2), [the 14 methods](card:wm-encoders#3).' },
    ],
    source: `Figure 3 and Appendix B of ${PAPER}`,
  },
  {
    id: 'references',
    chapter: 'Encoders',
    title: 'Two references: big pretrained models and an untrained one',
    layout: 'side',
    mark: { sft: ['tsfm', 'random'] },
    blocks: [
      { h: 'Frozen time-series foundation models' },
      { p: '[Chronos-2](term:chronos), [Kronos](term:kronos) and [TimesFM 3.0](term:timesfm), pretrained elsewhere on far more data, read the same views and are not retrained. They get no information token; they are the exception to the six-month rule.' },
      { h: 'Random ViT' },
      { p: 'The same [ViT-S](term:vit), never trained. A random network still mixes its inputs into 384 numbers, and a ridge probe fit on a million rows can read a lot out of them. A method that does not beat it has learned nothing useful for that task.' },
      { h: 'Classical baselines' },
      { p: '[AR, ARMA](term:ar-arma), [HAR-RV](term:har-rv), [GARCH](term:garch), [ridge](term:ridge) and [boosted trees](term:gbm) on the last tokens of the view: [Table 4](card:wm-results#2).' },
    ],
    source: `${PAPER}, Section 4.1, Appendix B and Table 4`,
  },

  // ---------- Evaluation ----------
  {
    id: 'protocol',
    chapter: 'Evaluation',
    title: 'Protocol: 32 months across 18 years',
    layout: 'detail',
    mark: { accent: ['protocol'], sft: ['training'] },
    detail: { fig: 'regimes' },
    blocks: [
      { p: 'One model, trained the same way, every month: its [IC](term:ic) on return falls by half after 2014, and on spread change it rises. One test period would measure the period. So: 32 months drawn across 2008 to 2025, each model trained on the six months before its month, hyperparameters chosen on five other months.' },
    ],
    source: `Figure 2 and Section 4 of ${PAPER}`,
  },
  {
    id: 'probe',
    chapter: 'Evaluation',
    title: 'What it can predict: a ridge probe, scored by rank IC',
    layout: 'detail',
    mark: { rft: ['probe', 'ic'], data: ['embedding'] },
    detail: {
      math: [
        { label: 'Return: from the minute after the view to the minute 15 minutes later', wide: true, tex: tex`r_{i,t} = \frac{\mathrm{VWAP}_i(t{+}900,\ t{+}960)}{\mathrm{VWAP}_i(t,\ t{+}60)} - 1` },
        { label: 'Score: rank correlation across the stocks of one decision time', tex: tex`\mathrm{IC}_t = \mathrm{Spearman}_i\big(\hat r_{i,t},\ r_{i,t}\big)` },
        { label: 'The probe, on the frozen embedding', tex: tex`\hat r_{i,t} = z_{i,t}^{\top}\hat\beta, \quad \hat\beta = \arg\min \lVert r - Z\beta\rVert^2 + \lambda\lVert\beta\rVert^2` },
      ],
    },
    blocks: [
      { p: 'Freeze the encoder, embed each view, fit a [ridge](term:ridge) [probe](term:probe) on the embedding to predict return, volatility change or spread change, and score by [rank IC](term:rank-ic). Step by step: [the timing](card:wm-ic), [one IC](card:wm-ic#2), [the probe](card:wm-ic#3).' },
    ],
    source: `${PAPER}, Section 4.1`,
  },
  {
    id: 'probe-size',
    chapter: 'Evaluation',
    title: 'A probe needs a million rows',
    layout: 'detail',
    mark: { rft: ['probe'] },
    detail: { fig: 'probeSize' },
    blocks: [
      { p: 'Fit on ten thousand rows, the [probe](term:probe) reads about a quarter of the return IC that a million rows give, and the return and volatility curves are still rising at a million. A small probe would rank methods by how easily they are read, not by what they hold: all headline numbers use the full pool.' },
    ],
    source: `Figure 4 of ${PAPER}`,
  },
  {
    id: 'variance',
    chapter: 'Evaluation',
    title: 'The month matters more than the seed',
    layout: 'detail',
    mark: { accent: ['protocol'], rft: ['ic'] },
    detail: { fig: 'variance' },
    blocks: [
      { p: 'Ten seeds in each of ten months: the month explains 97.2%, 98.9% and 99.9% of the variance on the three tasks. More seeds would not help; more months do. Subtracting the Random ViT of each month removes most of it: [how](card:wm-ic#4).' },
    ],
    source: `Figure 5 and Section 4.1 of ${PAPER}`,
  },
  {
    id: 'sharpe',
    chapter: 'Evaluation',
    title: 'Why IC and not Sharpe',
    layout: 'detail',
    mark: { rft: ['sharpe', 'ic'] },
    detail: { fig: 'efq' },
    blocks: [
      { p: 'One forecast, 2,448 ways to trade it: the choice of backtest moves the Sharpe ratio far more than the choice of encoder. In the figure, at the share of the spread real orders pay ([EFQ](term:efq), shaded), a book that exits after 15 minutes earns nothing; one held to the [closing auction](term:closing-auction) still does. IC measures the forecast alone. [The six choices](card:wm-sharpe), [what they do to Sharpe](card:wm-sharpe#2), [EFQ](card:wm-sharpe#3).' },
    ],
    source: `Figure 13, Tables 6 and 7 and Appendix D of ${PAPER}`,
  },
  {
    id: 'rankme',
    chapter: 'Evaluation',
    title: 'How it is organized, 1: effective rank',
    layout: 'side',
    mark: { rft: ['latent'] },
    blocks: [
      { p: 'Of the 384 directions of an embedding, how many carry its variance? [RankMe](term:rankme): the exponential of the entropy of the normalized singular values.' },
      { table: {
        numeric: true,
        head: ['Encoder', 'RankMe'],
        rows: [
          ['Supervised (4)', '2.8 to 3.7'],
          ['[LeJEPA](term:lejepa) (5 augmentations)', '11.1 to 15.3'],
          ['[TimeMAE](term:timemae)', '61.7'],
          ['Random [ViT](term:vit)', '43.2'],
          ['TSFMs (768 to 1280 wide)', '77 to 112'],
        ],
      } },
      { p: 'The supervised models, the best forecasters, put almost everything in three directions. RankMe is not a score: it tells how hard an objective compresses. [RankMe on a toy embedding](card:wm-latent).' },
    ],
    source: `${PAPER}, Section 4.2 and Table 5`,
  },
  {
    id: 'organization',
    chapter: 'Evaluation',
    title: 'How it is organized, 2: day, firm, industry',
    layout: 'detail',
    mark: { rft: ['latent'] },
    detail: { fig: 'organization' },
    blocks: [
      { p: 'Six firms from three industries, many views each, in one month. Is a view nearest to its same-industry partner at the same time (T1), to its own day (T2), to its own firm (T3), to its partner firm (T4)? [The four tasks one by one](card:wm-latent#2).' },
    ],
    source: `Table 3 and Section 4.2 of ${PAPER}`,
  },
  {
    id: 'factors',
    chapter: 'Evaluation',
    title: 'How it is organized, 3: statistical factors',
    layout: 'detail',
    mark: { rft: ['latent'] },
    detail: { fig: 'factors' },
    blocks: [
      { p: '[Factors](term:statistical-factors) from the realized returns of the month; each firm\'s embedding averaged over the month. F1: can each firm\'s factor loadings be read from its embedding? F2: do the top directions of the embeddings span the factors? [In steps](card:wm-latent#3).' },
    ],
    source: `Table 3 and Section 4.2 of ${PAPER}`,
  },

  // ---------- Results ----------
  {
    id: 'predict',
    chapter: 'Results',
    title: 'Prediction: supervised first, most SSL near the floor',
    layout: 'side',
    mark: { sft: ['supervised', 'ssl', 'random'], rft: ['ic'] },
    blocks: [
      { p: '[Rank IC](term:rank-ic) at 15 minutes, mean of 32 months (selected rows):' },
      { table: {
        numeric: true,
        head: ['Encoder', 'Return', 'Vol', 'Spread'],
        rows: [
          ['Supervised multihead', '0.0311', '0.0941', '0.2455'],
          ['Supervised specialist', '0.0272', '0.0883', '0.2517'],
          ['[TimesFM 3.0](term:timesfm) (frozen)', '0.0232', '0.0947', '0.1362'],
          ['[TS2Vec](term:ts2vec) (best SSL)', '0.0205', '0.0719', '0.1500'],
          ['[LeJEPA](term:lejepa), time warping', '0.0204', '0.0721', '0.1691'],
          ['Random [ViT](term:vit)', '0.0170', '0.0694', '0.1692'],
          ['[DINO](term:dino)', '0.0097', '0.0310', '0.0626'],
        ],
      } },
      { p: 'No self-supervised method beats the untrained network on spread change. [All rows](card:wm-results), [the classical baselines](card:wm-results#2).' },
    ],
    source: `${PAPER}, Tables 2 and 4`,
  },
  {
    id: 'scaling',
    chapter: 'Results',
    title: 'Smaller is better, at equal compute',
    layout: 'detail',
    mark: { sft: ['encoder', 'supervised'] },
    detail: { fig: 'scaling' },
    blocks: [
      { p: '[ViT-Tiny](term:vit) (5.4M) beats a [ViT-Base](term:vit) (86M) trained with ten times the [FLOPs](term:flops), on all three tasks. With so little signal per sample, a larger model only costs more. A single run with 100 times the compute shows return and volatility not yet saturated.' },
    ],
    source: `Figures 6 and 10 and Section 4.1.1 of ${PAPER}`,
  },
  {
    id: 'decay',
    chapter: 'Results',
    title: 'How fast a representation ages',
    layout: 'detail',
    mark: { sft: ['encoder'], accent: ['protocol'] },
    detail: { fig: 'decay' },
    blocks: [
      { p: 'Each model is compared with the same model retrained closer to the test month, so that a harder month is not mistaken for an older model. Return barely decays; over five years volatility loses about 20% of its IC, spread about 10%.' },
    ],
    source: `Figure 7 and Section 4.1.1 of ${PAPER}`,
  },
  {
    id: 'latent-results',
    chapter: 'Results',
    title: 'Organization: each objective keeps something else',
    layout: 'side',
    mark: { sft: ['ssl', 'supervised'], rft: ['latent'] },
    blocks: [
      { table: {
        numeric: true,
        head: ['Encoder', 'T2 day', 'T3 firm', 'F2'],
        rows: [
          ['[LeJEPA](term:lejepa), same stock', '1.31×', '5.36×', '0.199'],
          ['[TimeMAE](term:timemae)', '2.66×', '1.32×', '0.207'],
          ['C-S, same industry', '2.22×', '1.52×', '0.173'],
          ['Supervised multihead', '1.70×', '2.35×', '0.243'],
          ['Random [ViT](term:vit)', '1.48×', '1.81×', '0.151'],
        ],
      } },
      { p: 'Top-1 retrieval as a multiple of chance (T) and factor subspace captured (F2). Matching two stretches of one stock memorizes the firm, through its bid and ask sizes, and loses the day; pairing different stocks at the same time keeps the day. The multihead model is the only trained one above the Random ViT on all six. [All rows](card:wm-results#3).' },
    ],
    source: `${PAPER}, Table 3 and Section 4.2`,
  },
  {
    id: 'summary',
    chapter: 'Results',
    title: 'Predicting well and being organized well are unrelated',
    layout: 'detail',
    mark: { rft: ['ic', 'latent'] },
    detail: { fig: 'frontier' },
    blocks: [
      { p: 'Rank the 19 encoders on each task and average: the forecasting rank and the organization rank correlate at $\\rho = -0.19$. TimeMAE and the multihead model are the two corners of the frontier. [The full matrix of task correlations](card:wm-results#6).' },
    ],
    source: `Figure 8 and Section 4.2 of ${PAPER}`,
  },

  // ---------- Discussion ----------
  {
    id: 'limitations',
    chapter: 'Discussion',
    title: 'Limitations',
    layout: 'side',
    mark: { sft: ['encoder'], rft: ['sharpe'] },
    blocks: [
      { ul: [
        'Only the state: no dynamics model, no actions, no planning. Whether a better-organized state helps a planner is not tested.',
        'The signals are small: a return IC of 0.03. In Figure 13, at the costs real orders pay, trading every 15 minutes earns nothing; only holding to the close does.',
        'One architecture ([ViT-S](term:vit)) and one view length for every method; an SSL method may need others.',
        'The TSFMs are frozen and read differently, so they are not a like-for-like comparison.',
        'U.S. stocks only, and the liquid ones; the full dataset is not yet public (code to assemble it is).',
        'The latent tests use six firms per month and 19 encoders: the rank correlations of Figure 8 rest on few points.',
      ] },
    ],
    source: `${PAPER}, Sections 4 and 5 and Appendix D; our reading`,
  },
  {
    id: 'conclusion',
    chapter: 'Discussion',
    title: 'Conclusion',
    layout: 'bottom',
    grid: '1fr 1fr',
    mark: { data: ['market1t'], accent: ['protocol'], rft: ['ic', 'latent'] },
    cols: [
      [{ p: 'Test across many market regimes: one period measures the period. Judge a representation on more than one thing: the encoder that forecasts best is not the one that keeps the market\'s structure best.' }],
      [{ p: 'A financial world model will need both: to plan a trade it must foresee returns, volatility and costs, and how the market around the stock moves. Market-1T and the protocol are the ground to build the next two parts on.' }],
    ],
    source: `${PAPER}, Section 5`,
  },
];

export const CHAPTERS = [...new Set(STOPS.map((s) => s.chapter))];

// A click on a module goes to the stop that explains it.
export const OPEN = {
  pipeline: {
    input: 'market1t', market1t: 'market1t', universe: 'universe', view: 'view',
    encoder: 'encoder', embedding: 'world-model', training: 'encoder',
    supervised: 'supervised', ssl: 'ssl', tsfm: 'references', random: 'references',
    protocol: 'protocol', evaluation: 'probe', probe: 'probe', ic: 'probe', sharpe: 'sharpe', latent: 'organization',
  },
};
