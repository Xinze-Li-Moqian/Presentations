// Card: Market-1T, from the events of the tape to the views an encoder reads (linked from Talk 3: the stops on
// Market-1T and on the view). The rules are those of Appendix A; the quotes and trades of the examples, and the
// normalization statistics of page 4, are made up, the arithmetic exact.

const lines = (...l) => l.join('\n');
const tex = String.raw;
const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'Market-1T, step by step',
  topics: ['financial-data', 'market-microstructure'],
  short: 'How Market-1T is built: one second from quote and trade events, coarser steps, normalization, and the information token.',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. One second, from events',
      cols: [
        [
          { h: 'The events between 09:30:00 and 09:30:01' },
          { code: lines(
            '09:30:00.120  quote  bid 49.99 x 300   ask 50.02 x 400',
            '09:30:00.310  trade  100 @ 50.00',
            '09:30:00.550  trade  300 @ 50.02',
            '09:30:00.700  quote  bid 50.00 x 200   ask 50.02 x 400',
            '09:30:00.910  trade  100 @ 49.99',
          ), lang: 'text' },
          { h: 'The row stamped 09:30:01' },
          { table: {
            numeric: true,
            head: ['bid', 'bid size', 'ask', 'ask size', 'open', 'high', 'low', 'close', 'VWAP', 'volume', 'trades'],
            rows: [['50.00', '200', '50.02', '400', '50.00', '50.02', '49.99', '49.99', '50.01', '500', '3']],
          } },
        ],
        [
          { ul: [
            'The quote is a **state**: the last valid [NBBO](term:nbbo) at the end of the second, carried forward until a new one comes.',
            'The trades are a **flow**: summarized over the second. A second without trades has volume 0.',
            '[VWAP](term:vwap): $(100 \\cdot 50.00 + 300 \\cdot 50.02 + 100 \\cdot 49.99) / 500 = 50.01$.',
            'Trades the [tape](term:sip) marks as not price-forming (late reports, special conditions) are left out of the prices.',
            'Seconds with no event are not stored; the loader rebuilds them.',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}, Appendices A.3 and A.5; the events are made up`,
    },
    {
      title: '2. Seconds to coarser steps, without interpolating',
      cols: [
        [
          { p: 'Add the next second: one trade, 200 @ 50.03, and no new quote. Merged into one two-second step:' },
          { table: {
            head: ['Field', 'Rule', 'Two seconds'],
            rows: [
              ['bid, ask, sizes', 'the last', '50.00 × 200, 50.02 × 400'],
              ['open', 'the first trade', '50.00'],
              ['high, low', 'max and min', '50.03, 49.99'],
              ['close', 'the last trade', '50.03'],
              ['[VWAP](term:vwap)', 'over all trades', '35,011 / 700 = 50.016'],
              ['volume, trades', 'the sum', '700, 4'],
            ],
          } },
        ],
        [
          { p: 'Each field has a meaning, and the meaning decides how it merges. So the same day can be read at 1 second, 10 seconds or a minute per step, and every version is exact.' },
          { p: 'The **time-warping** augmentation uses this: two views of the same stock-day at different seconds per step, which the encoder must see as the same state.' },
          { p: 'Why one second as the base: slower, and the moves are about fundamentals and news; faster, and they are about queue position and latency. The paper wants what lies between.' },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Appendices A.1 and A.4`,
    },
    {
      title: '3. Against other datasets',
      blocks: [
        { table: {
          head: ['Dataset', 'Span', 'Finest step', 'Coverage', 'Access'],
          rows: [
            ['**[Market-1T](term:market-1t)**', '**2008–2025**', '**1 second**', '**all U.S.-traded equities, NBBO and trades**', '**public**'],
            ['[Kronos](term:kronos)', '–', '1 minute', '45 exchanges, several asset classes', 'partial'],
            ['[DELPHYNE](term:delphyne)', 'to 2019', '5 minutes', 'global, 15,817 securities', 'proprietary'],
            ['[Qlib / Alpha158](term:qlib)', '2008–2020', 'daily', 'CSI300 Chinese A-shares', 'public'],
            ['[FI-2010](term:fi-2010)', '10 days', 'each event', '5 Nasdaq Nordic stocks, 10 levels of the book', 'public'],
            ['[LOBSTER / TotalView](term:lobster)', '2007–', 'each event', 'Nasdaq, up to 200 levels', 'licensed'],
          ],
        } },
        { p: 'Long enough to cover the 2008 crisis, 2020 and the years between; fine enough to see the book; broad enough to have the whole cross-section each second.' },
        { flag: 'At the time of writing the full dataset is not hosted yet; the code to assemble it from [Massive](term:massive)\'s files is public.' },
      ],
      source: `${PAPER}, Table 1 and Section 5`,
    },
    {
      title: '4. Normalizing one row',
      cols: [
        [
          { p: 'Say the training data gives the prices of this stock a mean of 50.00 and a standard deviation of 0.02 (made up). All seven prices use the same two numbers:' },
          { table: {
            numeric: true,
            head: ['', 'bid', 'ask', 'low', 'VWAP', 'high'],
            rows: [
              ['price', '50.00', '50.02', '49.99', '50.016', '50.03'],
              ['normalized', '0.0', '1.0', '−0.5', '0.8', '1.5'],
            ],
          } },
          { p: 'Sizes, volume and trade count: first $\\log(1+x)$, so that $200 \\mapsto 5.30$ and $400 \\mapsto 5.99$, then standardized; volume and count each on their own.' },
        ],
        [
          { h: 'Why one scale for all prices' },
          { p: 'Standardize each price on its own, and every one becomes about 0: the spread (ask minus bid, here 1.0) and the order low ≤ VWAP ≤ high are gone. On a common scale they survive.' },
          { h: 'Why the log' },
          { p: 'Volume has a heavy right tail: one block trade is a thousand ordinary seconds. After the log it is a few units away, not a thousand.' },
          { p: 'The statistics come from the training months only.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Appendix A.7; the numbers are made up`,
    },
    {
      title: '5. The information token',
      cols: [
        [
          { math: tex`\underbrace{\mu_{\text{price}},\sigma_{\text{price}},\ \mu_{\text{size}},\sigma_{\text{size}},\ \mu_{\text{vol}},\sigma_{\text{vol}},\ \mu_{\text{count}},\sigma_{\text{count}}}_{8},\ \underbrace{t_{\text{start}},\ t_{\text{end}},\ \text{seconds per step}}_{3} \;\xrightarrow{\ \text{linear}\ }\; \mathbb{R}^{384}` },
          { p: 'One more token, beside the tokens of the view, made of 11 numbers by one learned linear layer.' },
        ],
        [
          { p: 'Normalizing takes out the level: a 50-dollar stock and a 500-dollar stock, a quiet morning and a busy close, look alike. Some of that may matter. The token gives it back, as information the encoder may use or not.' },
          { p: 'The TSFMs do not get it; the classical baselines get the same 11 numbers as features.' },
        ],
      ],
      grid: '1.3fr 1fr',
      source: `${PAPER}, Appendix B`,
    },
  ],
};
