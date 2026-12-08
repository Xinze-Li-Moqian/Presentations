// Term: the t-statistic of the mean IC of a factor, the strength by which the gate of "From Hypotheses to Factors"
// passes a factor (linked from Talk 2: the stop on the pools). The paper names it "time-series t-statistic" and
// gives no formula: this one is the usual one. The example is made up, the arithmetic exact.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Metric',
  label: 'Strength: the t-statistic of the mean IC',
  topics: ['factor-investing', 'backtesting'],
  formula: 't_{\\mathrm{IC}}',
  short: [
    'Definition: $t_{\\mathrm{IC}} = \\overline{\\mathrm{IC}} \\,/\\, (\\mathrm{sd} / \\sqrt{T})$. Here $\\overline{\\mathrm{IC}}$ is the mean of the daily [ICs](term:ic) of the factor over the $T \\approx 1100$ days of 2020–2022, and $\\mathrm{sd}$ their standard deviation.',
    'It says how many standard errors the mean IC lies above zero. A useless factor gets above 2 about once in 44 tries.',
  ],
  example: [
    'day         1       2       3     ...    1100',
    'IC_t      0.05   -0.02    0.08    ...    0.03',
    '',
    'mean IC = 0.020        sd = 0.109',
    't_IC    = 0.020 / (0.109 / sqrt(1100)) = 6.1',
  ].join('\n'),
  source: 'A made-up factor; the arithmetic is exact. The strengths on the page are made up too: the paper reports none.',
  refs: ['hypotheses-to-factors-2026'],
  see: ['ic', 't-statistic', 'selection-gate'],
};
