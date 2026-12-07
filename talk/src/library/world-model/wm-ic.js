// Card: the predictive evaluation of "Towards Financial World Modeling": the timing of the target, one rank IC,
// the probe, and the month-adjusted standard errors (linked from Talk 3: the stops on the probe and on the
// variance). The five stocks and the three months are made up, the arithmetic exact.

const lines = (...l) => l.join('\n');
const tex = String.raw;
const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'Prediction, step by step',
  topics: ['representation-learning', 'factor-investing', 'backtesting'],
  short: 'The predictive test of Towards Financial World Modeling: the target, one [rank IC](term:rank-ic), the probe, and month-adjusted errors.',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. What a view is tested against',
      cols: [
        [
          { code: lines(
            '        the view           t     t+60s            t+900s  t+960s',
            '  ──────────────────────  │     │                  │       │',
            '                          ├─────┤                  ├───────┤',
            '                          VWAP of this minute      VWAP of this minute',
            '                          (the entry)              (the exit)',
          ), lang: 'text' },
          { math: tex`r_{i,t} = \frac{\mathrm{VWAP}_i(t{+}900,\ t{+}960)}{\mathrm{VWAP}_i(t,\ t{+}60)} - 1` },
        ],
        [
          { ul: [
            'The view ends at $t$. Nothing after $t$ is in it.',
            'Entry and exit are averages over a minute, not single prints: one trade at the bid or at the ask would add the [spread](term:spread) as noise.',
            'The horizon is 15 minutes.',
            'Volatility change and spread change are scored the same way, at the same horizon.',
          ] },
          { flag: 'The paper defines the return exactly, but not volatility change and spread change.' },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Section 4.1`,
    },
    {
      title: '2. One rank IC',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Stock', 'Forecast rank', 'Realized rank', '$d$', '$d^2$'],
            rows: [['A', '1', '2', '−1', '1'], ['B', '2', '1', '1', '1'], ['C', '3', '3', '0', '0'], ['D', '4', '5', '−1', '1'], ['E', '5', '4', '1', '1']],
          } },
          { math: tex`\rho = 1 - \frac{6\sum d^2}{n(n^2-1)} = 1 - \frac{6 \cdot 4}{5 \cdot 24} = 0.8` },
        ],
        [
          { p: 'Rank the stocks by the forecast, rank them by what happened, correlate the ranks: Spearman, or [rank IC](term:rank-ic), the [IC](term:ic) of ranks.' },
          { p: 'Ranks, not values: one stock that jumps 20% counts as one place in the order. With about 700 stocks, a few hundredths is a useful forecast.' },
          { p: 'Then: the mean over all decision times of a month; then each method\'s mean over the 32 months.' },
          { p: 'Why IC and not a backtest: [the IC and Sharpe card](card:wm-sharpe).' },
        ],
      ],
      grid: '1fr 1.1fr',
      source: `${PAPER}, Section 4.1; five made-up stocks`,
    },
    {
      title: '3. The probe',
      cols: [
        [
          { math: tex`z_{i,t} = E(\text{view}_{i,t}) \in \mathbb{R}^{384}, \qquad \hat r_{i,t} = z_{i,t}^\top \hat\beta` },
          { math: tex`\hat\beta = \arg\min_\beta \sum (r_{i,t} - z_{i,t}^\top \beta)^2 + \lambda \lVert \beta \rVert^2` },
          { ul: [
            'The encoder is frozen: the [probe](term:probe) changes nothing in it.',
            'Prediction reads the final token; the latent tests read the mean over tokens.',
            'For a supervised model the probe can be compared with its own head: 0.0272 against 0.0269 on return. They agree.',
          ] },
        ],
        [
          { h: 'Why a linear probe' },
          { p: 'It measures what the embedding holds in a simple form. A deep probe could learn the task itself from a poor embedding, and would test the probe, not the encoder.' },
          { h: 'Why a million rows' },
          { p: 'The signal is faint: a probe fit on too few rows reads noise. Figure 4 of the paper: the return IC is still rising at a million rows.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Section 4.1, Figure 4, Table 2 and Appendix B`,
    },
    {
      title: '4. Taking the month out of the error bars',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Month', 'Method', 'Random ViT', 'Difference'],
            rows: [['1', '0.040', '0.035', '0.005'], ['2', '0.010', '0.006', '0.004'], ['3', '0.025', '0.020', '0.005'], ['Mean', '0.025', '', '0.0047'], ['Std. dev.', '0.015', '', '0.0006']],
          } },
        ],
        [
          { p: 'A good month lifts every method; a bad month sinks them all. Across months the method above swings by 0.015, three times the 0.0047 by which it beats the floor; yet it beats the floor every month.' },
          { p: 'Subtract the Random ViT of the same month first, and the error bar shrinks by more than twenty times. That is what the paper does for its standard errors: the month explains 97% to 99.9% of the variance, and the floor takes most of it away.' },
          { fold: 'Note', blocks: [{ p: 'Made-up numbers; the paper shows the effect in Figures 5 and 9.' }] },
        ],
      ],
      grid: '1fr 1.2fr',
      source: `${PAPER}, Section 4 and Figures 5 and 9; three made-up months`,
    },
  ],
};
