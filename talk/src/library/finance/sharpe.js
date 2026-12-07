// Card: the Sharpe ratio, from daily returns to how far three months of data can be trusted (linked from the
// results of Part 1).

const tex = String.raw;

export default {
  kicker: 'Background',
  kind: 'Metric',
  label: 'The Sharpe ratio',
  topics: ['performance'],
  short: 'The return earned beyond the [risk-free rate](term:risk-free-rate), divided by the [volatility](term:volatility): return per unit of risk.',
  see: ['ic'],
  pages: [
    {
      title: '1. Return per unit of risk',
      cols: [
        [
          { table: {
            className: 'symbols',
            head: ['Symbol', 'Meaning'],
            rows: [
              ['$V_t$', 'the value of the portfolio at the end of day $t$'],
              ['$r_t = V_t / V_{t-1} - 1$', 'the return of day $t$'],
              ['$\\bar r$', 'the mean of the daily returns'],
              ['$\\sigma$', 'their standard deviation: the [volatility](term:volatility), the usual measure of risk'],
              ['$r_f$', 'the [risk-free rate](term:risk-free-rate) per day: what cash earns in Treasury bills'],
            ],
          } },
        ],
        [
          { math: tex`\mathrm{SR} = \frac{\bar r - r_f}{\sigma} \times \sqrt{252}` },
          { ul: [
            'The numerator is the excess return: what the strategy earns beyond holding cash.',
            'The denominator is how much the daily result moves around.',
            'A year has about 252 trading days. Over a year the mean grows like 252 and the standard deviation like $\\sqrt{252}$, hence the factor.',
          ] },
        ],
      ],
      grid: '1fr 1fr',
      source: 'Sharpe (1966, 1994); the form in the appendix of Xiao et al., TradingAgents (2024)',
    },
    {
      title: '2. Why not compare returns alone',
      cols: [
        [
          { p: 'Two strategies with the same average gain, 0.10% a day, and cash earning 4% a year ($r_f = 0.016\\%$ a day):' },
          { table: {
            numeric: true,
            head: ['', 'Mean', 'Volatility', 'Sharpe'],
            rows: [
              ['A', '0.10%', '1.0%', '1.33'],
              ['B', '0.10%', '2.0%', '0.67'],
            ],
          } },
          { math: tex`\mathrm{SR}_A = \frac{0.10 - 0.016}{1.0} \times \sqrt{252} = 1.33` },
        ],
        [
          { ul: [
            'A and B earn the same, but B swings twice as much: its ratio is half.',
            'A return can be bought with risk. Borrowing to hold twice the position doubles the excess return and the volatility together, and leaves the ratio where it was.',
            'So the ratio compares strategies that take different amounts of risk.',
          ] },
        ],
      ],
      grid: '1fr 1fr',
      source: 'Illustrative numbers',
    },
    {
      title: '3. Reading a value',
      cols: [
        [
          { table: {
            head: ['Annualized Sharpe', 'Reading'],
            rows: [
              ['below 0', 'worse than holding cash'],
              ['about 0.4 to 0.5', 'the US stock market over many decades'],
              ['above 1', 'good'],
              ['above 2', 'very good'],
              ['above 3', 'excellent, and rare over many years'],
            ],
          } },
        ],
        [
          { p: 'These are rules of thumb for long records. The last two rows are the range the authors of TradingAgents give.' },
          { p: 'Table 1 reports 8.21 on AAPL, 6.39 on GOOGL and 5.60 on AMZN. An 8.21 means the average daily gain is half of the daily standard deviation ($8.21 / \\sqrt{252} = 0.52$): almost no losing stretch.' },
          { p: 'The authors say so: the value is above the range they expected, they checked the calculation, and they put it down to few pullbacks in those three months.' },
        ],
      ],
      grid: '1fr 1.1fr',
      source: 'Xiao et al., TradingAgents (2024), Section 5 (footnote) and Table 1; rules of thumb',
    },
    {
      title: '4. Three months is a short record',
      cols: [
        [
          { p: 'A Sharpe ratio is an estimate from $N$ daily returns, with an error of its own. For independent returns its standard error, annualized, is close to' },
          { math: tex`\mathrm{SE}(\mathrm{SR}) \approx \sqrt{\frac{252}{N}\Big(1 + \frac{\mathrm{SR}_{\text{daily}}^2}{2}\Big)}` },
          { table: {
            numeric: true,
            head: ['Record', '$N$', 'Standard error'],
            rows: [
              ['three months', '61', 'about 2'],
              ['one year', '252', 'about 1'],
              ['ten years', '2,520', 'about 0.3'],
            ],
          } },
        ],
        [
          { ul: [
            'January 1 to March 29, 2024 has 61 trading days: the ratios of Table 1 are known to about ±2.',
            'A gap of a few tenths between two strategies says nothing; the gap between TradingAgents and the rules is larger than that.',
            'A calm quarter with a steady rise gives a high ratio. It does not show what the same strategy does in a fall.',
          ] },
        ],
      ],
      grid: '1fr 1fr',
      source: 'Lo, "The Statistics of Sharpe Ratios" (2002); the period is that of Xiao et al., TradingAgents (2024)',
    },
  ],
};
