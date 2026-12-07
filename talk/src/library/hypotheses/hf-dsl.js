// Card: the factor DSL of "From Hypotheses to Factors": what a recipe may use, the example recipe as a tree,
// the recipe worked through on five tokens, and what the grammar refuses (linked from Talk 2: the stop on the
// DSL). The paper gives the grammar in words and one recipe as a formula; the notation of the code blocks and
// the five tokens are ours (numbers made up, the arithmetic exact).

const lines = (...l) => l.join('\n');
const tex = String.raw;
const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The factor DSL',
  topics: ['llm-agents', 'factor-investing', 'crypto'],
  short: 'The grammar the agent of From Hypotheses to Factors writes factors in: inputs, operators, the example recipe worked on five tokens, and what it cannot express.',
  refs: ['hypotheses-to-factors-2026'],
  pages: [
    {
      title: '1. What a recipe may use',
      cols: [
        [
          { h: 'Inputs: daily, per token, known by the close of day t' },
          { p: 'open, high, low, close, volume, market cap, close-to-close return, log return, relative volume, realized volatility, price to moving average, high-low range, volume change in %.' },
          { h: 'Operators' },
          { table: {
            head: ['Family', 'Operators', 'Works'],
            rows: [
              ['Cross-sectional', 'rank, z-score', 'across tokens, within one day'],
              ['Time-series', 'lag, rolling mean, rolling std, difference, % change', 'along one token, over past days'],
              ['Nonlinear', 'log, abs, clip', 'value by value'],
              ['Combination', 'weighted sums', 'of the above'],
            ],
          } },
        ],
        [
          { h: 'Three rules' },
          { ul: [
            'Only the approved columns: nothing from day t+1 can enter.',
            'At least one time-series or nonlinear transform: a raw column alone is not a factor.',
            'Shallow enough to read by hand.',
          ] },
          { h: 'Why' },
          { ul: [
            'No [look-ahead](term:look-ahead-bias): the grammar cannot express it.',
            'Every candidate can be read, as a formula, next to the hypothesis it claims to test.',
            'All rounds search the same space, so they can be compared.',
          ] },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Section 4.2`,
    },
    {
      title: '2. The example recipe, as a tree',
      cols: [
        [
          { code: lines(
            'rank                                  across tokens, day t',
            '└── sum',
            '    ├── × -0.6',
            '    │   └── log1p',
            '    │       └── mcap                   small → higher',
            '    ├── × +0.5',
            '    │   └── mean over 10 days',
            '    │       └── range = (high-low)/close   wide → higher',
            '    └── × -0.2',
            '        └── mean over 3 days',
            '            └── volume change          calm → higher',
          ), lang: 'text' },
        ],
        [
          { math: tex`s_{i,t} = \mathrm{rank}_t\big(-0.6\,\log(1+\mathrm{mcap}_{i,t}) + 0.5\,\mathrm{MA}_{10}(\mathrm{range}_{i,t}) - 0.2\,\mathrm{MA}_{3}(\Delta\mathrm{volume}_{i,t})\big)` },
          { p: 'Each branch is one clause of the hypothesis: small (market cap), speculative attention (range), not yet crowded (muted volume shocks).' },
          { p: 'Depth 4, three inputs, two time-series operators: within the rules.' },
          { p: 'The output is a rank: only the order of the tokens on day t matters, not the size of the score.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Section 4.2, Equation 9; the tree is ours`,
    },
    {
      title: '3. The recipe on five tokens, one day',
      blocks: [
        { table: {
          numeric: true,
          head: ['Token', 'Market cap (USD)', '−0.6 log(1+mcap)', '$\\mathrm{MA}_{10}$ range', '+0.5 ×', '$\\mathrm{MA}_{3}$ Δvol', '−0.2 ×', 'Sum', 'Rank'],
          rows: [
            ['A', '40 bn', '−14.647', '0.04', '0.020', '+5%', '−0.010', '−14.637', '0.2'],
            ['B', '2 bn', '−12.850', '0.06', '0.030', '−10%', '+0.020', '−12.800', '0.4'],
            ['C', '300 m', '−11.712', '0.09', '0.045', '+20%', '−0.040', '−11.707', '0.6'],
            ['D', '80 m', '−10.919', '0.12', '0.060', '−5%', '+0.010', '−10.849', '0.8'],
            ['E', '15 m', '−9.914', '0.15', '0.075', '+60%', '−0.120', '−9.959', '1.0'],
          ],
        } },
        { p: 'The rank is the percentile within the day: E, the smallest token, scores highest. These scores go to the [engine](card:hf-engine).' },
        { flag: 'Look at the columns: log market cap is around 20, range and volume change are below 1. Written this way, the first term decides the whole order, and the recipe ranks by market cap alone. Unless the DSL standardizes its inputs first, which the paper does not say, the weights 0.5 and −0.2 do nothing.' },
      ],
      source: `Five made-up tokens, computed exactly; the remark is our reading of ${PAPER}, Equation 9`,
    },
    {
      title: '4. What the grammar refuses',
      cols: [
        [
          { code: lines(
            '# uses tomorrow',
            'rank( lead(close, 1) / close )',
            '',
            '# a raw column, no transform',
            'mcap',
            '',
            '# a column that is not approved',
            'rank( twitter_mentions )',
            '',
            '# arbitrary code',
            'model.predict(features)',
          ), lang: 'text' },
        ],
        [
          { h: 'The point' },
          { p: 'An agent that may write any Python can, by accident or not, read the future, fit to the test period, or change the metric. In a grammar those moves cannot be written down.' },
          { p: 'The price: the agent can only find what the grammar can say. No order book, no on-chain data, no news; nothing nonlinear beyond log, abs and clip.' },
          { fold: 'Note', blocks: [{ p: 'The paper describes the grammar in words; it does not publish the DSL or its parser. These examples, and the notation, are ours.' }] },
        ],
      ],
      grid: '1fr 1.1fr',
      source: `${PAPER}, Section 4.2; examples ours`,
    },
  ],
};
