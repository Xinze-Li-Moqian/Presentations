import * as part1 from './part1/content.js';
import * as part2 from './part2/content.js';
import * as part3 from './part3/content.js';
import * as talk2 from './talk2/content.js';
import * as talk3 from './talk3/content.js';

// Every talk of the site, and every walk of each talk: where it lives, what it says, and the paper of the library
// (src/library/papers/) it walks through. The index (pages/Home.jsx) shows them; the library (library/usage.js,
// library/table.js) reads them to say where each entry is used, and scripts/check.mjs checks every link of every
// page. A new talk is a new entry here.
export const TALKS = [
  {
    id: 'p1',
    short: 'P1',
    title: 'LLM Agents in Finance: Orchestration, Training, Evaluation',
    date: 'December 1, 2026',
    summary: 'Three papers by Yijia Xiao and colleagues (UCLA, Tauric Research, Google Cloud AI Research) examine how to organize a team of trading agents, train a model to justify a trade, and evaluate financial research using only the evidence available at the time.',
    walks: [
      {
        route: '#/talk1/part1', part: 'Part 1 · Orchestration', name: 'TradingAgents', paper: 'tradingagents-2024', content: part1,
        question: 'How do analysts, traders, and risk managers turn competing views into a buy, sell, or hold decision?',
      },
      {
        route: '#/talk1/part2', part: 'Part 2 · Training', name: 'Trading-R1', paper: 'trading-r1-2025', content: part2,
        question: 'How do example investment theses and training rewards teach a model to cite evidence and choose a trade?',
      },
      {
        route: '#/talk1/part3', part: 'Part 3 · Evaluation', name: 'FinanceHarness', paper: 'financeharness-2026', content: part3,
        question: 'What conclusions can an agent support when FinanceGym limits its search to reports published before a cutoff date?',
      },
    ],
  },
  {
    id: 'p2',
    short: 'P2',
    title: 'DSL-based factor mining in crypto markets',
    date: 'December 8, 2026',
    summary: 'A language model turns hypotheses about crypto returns into formulas so that each proposed trading signal can be tested under the same rules.',
    walks: [
      {
        route: '#/talk2', name: 'From Hypotheses to Factors', paper: 'hypotheses-to-factors-2026', content: talk2,
        question: 'How well does a long–short portfolio built from these signals perform on later market data after trading costs?',
      },
    ],
  },
  {
    id: 'p3',
    short: 'P3',
    title: 'Representations for a financial world model',
    date: 'Date to be set',
    summary: 'A trillion one-second rows of U.S. stock data, and a test of 18 ways to train the same encoder: what each keeps about future returns, volatility and costs, and about the structure of the market.',
    walks: [
      {
        route: '#/talk3', name: 'Towards Financial World Modeling', paper: 'financial-world-modeling-2026', content: talk3,
        question: 'Does the encoder that forecasts best also keep the market\'s structure: its days, its firms, its factors?',
      },
    ],
  },
];

/** Every walk, in order, with its talk: { talk, short, name: 'P1 · TradingAgents', route, paper, content, ... }. */
export const WALKS = TALKS.flatMap((talk) =>
  talk.walks.map((walk) => ({ ...walk, talk: talk.id, short: talk.short, name: `${talk.short} · ${walk.name}` })),
);
