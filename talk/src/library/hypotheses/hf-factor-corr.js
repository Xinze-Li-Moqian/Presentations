// Term: how close two factors are, the measure of redundancy in our picture of how the good pool of "From
// Hypotheses to Factors" could be chosen (linked from Talk 2: the stop on the pools). The paper names redundancy
// and gives no measure; this one is ours, and usual. The example is made up, the arithmetic exact.

export default {
  kind: 'Metric',
  label: 'ρ: how close two factors are',
  topics: ['factor-investing'],
  formula: '\\rho',
  short: [
    'Definition: $\\rho_{fg} = \\tfrac{1}{T}\\sum_{t} \\mathrm{corr}_i\\big(s^f_{i,t},\\ s^g_{i,t}\\big)$. Each day $t$, take the scores that the two factors $f$ and $g$ give the coins, and their correlation across the coins; then the mean over the $T$ days of 2020–2022.',
    'Near 1: the two rank the coins almost the same way. They are one idea, counted twice.',
  ],
  example: [
    'one day          PEPE    DOGE    SOL     BTC',
    'score of #1      0.95    0.70    0.40    0.10',
    'score of #2      0.90    0.75    0.30    0.15',
    '',
    'correlation of the two rows, that day:  0.98',
    'ρ of #1 and #2 = the mean of this over all the days',
  ].join('\n'),
  source: 'Four made-up coins on one day; the arithmetic is exact.',
  see: ['ic', 'hf-pools'],
};
