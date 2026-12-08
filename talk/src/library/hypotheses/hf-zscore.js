// Term: the rescaling of each factor before the combination of "From Hypotheses to Factors" ("each factor is
// standardized cross-sectionally by date", Section 4; linked from Talk 2: the stop on the combined score). The
// example is the first column of the table of that stop: made up, the arithmetic exact.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Method',
  label: 'Rescaling a factor each day',
  topics: ['factor-investing'],
  formula: 'z_{k,i,t}',
  short: [
    'Definition: $z_{k,i,t} = (s_{k,i,t} - \\bar s_{k,t}) \\,/\\, \\mathrm{sd}_{k,t}$. Here $s_{k,i,t}$ is the score of coin $i$ on day $t$ by factor $k$, and $\\bar s_{k,t}$, $\\mathrm{sd}_{k,t}$ are the mean and the standard deviation of these scores over the coins of that day.',
    'Why: the three factors come in different units, such as a sum of ranks or a log of market cap. Rescaled, each has mean 0 and sd 1 every day, and they can be added.',
  ],
  example: [
    'factor #1, one day      PEPE   DOGE   SOL    ETH    BTC',
    'score s                  2.6    2.2   2.0    1.8    1.4',
    '',
    'mean 2.0,  sd 0.4',
    'z = (s - 2.0) / 0.4      1.5    0.5   0.0   -0.5   -1.5',
  ].join('\n'),
  source: 'Made-up scores; the arithmetic is exact (the sd divides by the number of coins).',
  refs: ['hypotheses-to-factors-2026'],
  see: ['z-score', 'hf-ridge-weights'],
};
