// Term: one term of the example recipe of "From Hypotheses to Factors" (its Equation 9), with its exact definition
// (linked from Talk 2: the stop on the recipe of the paper).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The size term of the recipe',
  topics: ['factor-investing', 'crypto'],
  formula: '-0.6\\,\\log(1+\\mathrm{mcap})',
  short: [
    'Definition: $-0.6\\,\\log(1 + \\mathrm{mcap}_{i,t})$, with $\\mathrm{mcap}_{i,t} = P_{i,t} \\times N_{i,t}$ the market capitalization of coin $i$ on day $t$: the closing price times the number of coins in circulation.',
    'The smaller the coin, the higher this term. It is the [size](term:size-factor) factor with a weight of 0.6, and with $1 + \\mathrm{mcap}$ in the log, which keeps the log defined at zero.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['size-factor', 'hf-dsl'],
};
