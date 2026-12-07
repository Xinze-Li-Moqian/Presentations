// Card: the evaluation engine and the gate of "From Hypotheses to Factors": the timing of the target, the IC of
// one day, the four metrics over the training window, and the gate (linked from Talk 2: the stop on the engine
// and the gate). The five tokens are those of the card hf-dsl; their returns and the eight daily ICs are made
// up, the arithmetic exact.

const lines = (...l) => l.join('\n');
const tex = String.raw;
const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The engine and the gate',
  topics: ['factor-investing', 'backtesting', 'crypto'],
  short: 'How the engine of From Hypotheses to Factors scores a factor: the one-day lag, the daily [IC](term:ic), its [t-statistic](term:t-statistic), and the gate.',
  refs: ['hypotheses-to-factors-2026'],
  pages: [
    {
      title: '1. What a score on day t is tested against',
      cols: [
        [
          { code: lines(
            'day t      day t+1          day t+2',
            '  │          │                │',
            '  close ──►  score known      ',
            '             buy at P(t+1) ──► sell at P(t+2)',
            '',
            '  r(t+1:t+2) = P(t+2) / P(t+1) - 1',
          ), lang: 'text' },
          { math: tex`r_{i,t+1:t+2} = \frac{P_{i,t+2}}{P_{i,t+1}} - 1` },
        ],
        [
          { ul: [
            'The score uses data up to the close of day t.',
            'The trade starts one day later and lasts one day.',
            'Without the day of lag, a score computed from the close of day t would be traded at that same close: a price nobody could still get once the score is known.',
          ] },
          { p: 'Crypto trades every day, weekends included, so a day here is a calendar day.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Section 3.1`,
    },
    {
      title: '2. The information coefficient of one day',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Token', 'Score $s_{i,t}$', 'Return $r_{i,t+1:t+2}$'],
            rows: [
              ['A', '0.2', '−1.2%'],
              ['B', '0.4', '+0.4%'],
              ['C', '0.6', '−0.6%'],
              ['D', '0.8', '+1.5%'],
              ['E', '1.0', '+0.9%'],
            ],
          } },
          { math: tex`\mathrm{IC}_t = \mathrm{corr}_{i \in \mathcal{I}_t}\big(s_{i,t},\ r_{i,t+1:t+2}\big) = 0.76` },
        ],
        [
          { p: 'The scores of [the DSL card](card:hf-dsl#3), and what the five tokens then returned. The [IC](term:ic) is the Pearson correlation of the two columns, across the tokens of one day.' },
          { p: 'It asks one thing: do higher scores come before higher returns? It ignores the level of the market. If every token fell 5%, the IC would be the same.' },
          { p: 'On five tokens one day says little. Over thousands of tokens, a factor with an IC of a few hundredths on average is already a good one.' },
        ],
      ],
      grid: '1fr 1.1fr',
      source: `Made-up returns, computed exactly; the formula: ${PAPER}, Section 4.5`,
    },
    {
      title: '3. Four numbers over the training window',
      cols: [
        [
          { p: 'Eight days of IC, made up: 0.06, −0.02, 0.04, 0.01, 0.05, −0.03, 0.03, 0.02.' },
          { math: tex`\overline{\mathrm{IC}} = \tfrac{1}{T}\sum_t \mathrm{IC}_t = 0.020 \qquad t_{\mathrm{IC}} = \frac{\overline{\mathrm{IC}}}{\mathrm{sd}(\mathrm{IC}_t)/\sqrt{T}} = \frac{0.020}{0.032/\sqrt{8}} = 1.76` },
          { p: 'Over 2020–2022, $T$ is about 1,100 days, and the same mean with the same spread would give $t \\approx 21$.' },
        ],
        [
          { table: {
            head: ['Metric', 'What it says'],
            rows: [
              ['Mean IC', 'how strong the ranking is, on average'],
              ['IC [$t$-statistic](term:t-statistic)', 'how steady it is: the mean against its noise'],
              ['Long-short Sharpe', 'the [Sharpe ratio](term:sharpe) of buying the top of the ranking and shorting the bottom, each day'],
              ['Coverage', 'the share of token-days with a score: a 10-day mean has none for a token\'s first days'],
            ],
          } },
        ],
      ],
      grid: '1fr 1fr',
      source: `${PAPER}, Sections 3.2 and 4.5; the eight ICs are made up`,
    },
    {
      title: '4. The gate',
      cols: [
        [
          { math: tex`\text{pass} \iff \overline{\mathrm{IC}}_{\text{train}} \ge \tau_{\mathrm{IC}} \ \ \text{and}\ \ t_{\mathrm{IC},\text{train}} \ge \tau_t` },
          { ul: [
            'Only two of the four numbers decide; Sharpe and coverage are recorded.',
            'Only the training window, 2020–2022, decides. 2023 (validation) may be looked at, and changes nothing. 2024 onward (pure [out-of-sample](term:out-of-sample)) is not touched until the end.',
            'The thresholds are read from the configuration, fixed before the round.',
            'Pass: into the [hold pool](card:hf-pools). Fail: stays in the trace as negative evidence.',
          ] },
          { flag: 'The paper does not give the values of the two thresholds.' },
        ],
        [
          { h: 'What the gate does not stop' },
          { p: 'Every candidate of every round is tested on the same three years. With a threshold like $t \\ge 2$, about one candidate in forty with no signal at all passes by chance; test hundreds, and some will.' },
          { p: 'The fixed protocol keeps the agent from moving the bar. It does not count how many times the bar was tried. The paper reports 25 factors, not the number of candidates behind them.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Sections 3.2 and 4.5; the right column is our reading`,
    },
  ],
};
