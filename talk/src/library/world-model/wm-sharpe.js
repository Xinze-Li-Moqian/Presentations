// Card: why "Towards Financial World Modeling" scores forecasts by IC and not by Sharpe: the six choices between a
// forecast and a Sharpe ratio, what they do to it, and EFQ (linked from Talk 3: the stop on IC and Sharpe). The
// quote and the fill of the third page are made up.

const tex = String.raw;
const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'IC or Sharpe',
  topics: ['backtesting', 'market-microstructure', 'performance'],
  short: 'Why Towards Financial World Modeling scores forecasts by [IC](term:ic) and not by [Sharpe](term:sharpe): 2,448 ways to trade one forecast, and [EFQ](term:efq).',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. Six choices between a forecast and a Sharpe ratio',
      blocks: [
        { table: {
          head: ['Universe', 'Selection', 'Weighting', 'Risk model', 'EFQ', 'Rebalance'],
          rows: [
            ['all', 'all', 'equal', 'diagonal', '0%', 'every decision'],
            ['tightest 50%', '[quintile](term:quintile-portfolio)', 'inverse volatility', 'shrunk sample', '25%', 'daily'],
            ['tightest 25%', 'decile', 'minimum variance', '[Ledoit–Wolf](term:ledoit-wolf)', '50%', ''],
            ['', 'long-only', '[equal risk contribution](term:erc)', 'embedding', '70%', ''],
            ['', '', 'rank', '', '88%', ''],
            ['', '', '[mean–variance](term:mean-variance)', '', '100%', ''],
          ],
        } },
        { p: 'Every combination that makes sense: 2,448 ways to trade the same forecast. "Tightest" means the stocks with the smallest spreads; [EFQ](term:efq) is how much of the spread each trade pays ([page 3](card:wm-sharpe#3)).' },
        { p: 'A paper that reports one [Sharpe ratio](term:sharpe) has made one choice in each column, often without saying so.' },
      ],
      source: `${PAPER}, Table 6`,
    },
    {
      title: '2. What the choices do',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['EFQ', '$r(\\mathrm{IC}, \\bar S)$', 'Rebalance', 'Selection', 'Universe', 'Weighting', 'Risk model'],
            rows: [
              ['0%', '0.92', '2.3', '1.6', '1.6', '2.4', '0.4'],
              ['25%', '0.90', '4.9', '2.3', '2.2', '1.4', '1.4'],
              ['50%', '0.77', '11.9', '6.1', '5.7', '1.3', '2.2'],
              ['70%', '0.64', '17.2', '9.1', '8.4', '2.9', '2.7'],
              ['100%', '0.46', '24.7', '13.3', '11.9', '5.5', '3.4'],
            ],
          } },
          { p: 'Right columns: how far each choice moves the annualized Sharpe, over 18 methods and 408 harnesses per EFQ.' },
        ],
        [
          { ul: [
            'At realistic costs, how often to rebalance moves the Sharpe ratio by up to 25: far more than any change of encoder.',
            '[IC](term:ic) still tracks the Sharpe ratio averaged over all harnesses: 0.92 with free trading, 0.46 when the whole spread is paid.',
            'So IC ranks the forecasts; a Sharpe ratio ranks a forecast together with one backtest.',
          ] },
        ],
      ],
      grid: '1.4fr 1fr',
      source: `${PAPER}, Table 7 and Appendix D`,
    },
    {
      title: '3. EFQ: how much of the spread a trade pays',
      cols: [
        [
          { p: 'Bid 50.00, ask 50.02: the midpoint is 50.01, the quoted half-spread 1 cent. A buy fills at 50.018:' },
          { math: tex`\mathrm{EFQ} = \frac{\text{effective half-spread}}{\text{quoted half-spread}} = \frac{50.018 - 50.01}{50.01 - 50.00} = 80\%` },
          { p: 'A round trip then costs about $2 \\times 0.008 / 50.01 \\approx 3.2$ [basis points](term:basis-point).' },
          { p: 'At 0% every trade fills at the midpoint, free; at 100% it pays the whole quoted spread; above 100% it walks the book.' },
        ],
        [
          { p: 'Orders sent to the market pay 55% (direct access) to 88% ([NYSE](term:nyse)): the shaded band of Figure 13.' },
          { p: 'In that band, a book that trades at 13:45 and exits 15 minutes later earns about nothing, whichever encoder. Held to the [closing auction](term:closing-auction), where liquidity is deep, the two supervised models stay profitable; LeJEPA does not.' },
          { p: '[Weak-form efficiency](term:weak-form-efficiency) says that price and volume alone should not pay after costs. The paper takes that as given and measures the information, not the profit.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Figure 13 and Appendix D; the quote and fill are made up`,
    },
  ],
};
