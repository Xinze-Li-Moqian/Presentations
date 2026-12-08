// Term: one term of the example recipe of "From Hypotheses to Factors" (its Equation 9), with its exact definition
// (linked from Talk 2: the stop on the recipe of the paper).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'Rank across coins',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t',
  short: [
    'Definition: $\\mathrm{rank}_t(x)_i$ is the place of $x_{i,t}$ among the values of all coins on day $t$, as a share: the fraction of coins whose value is at or below it. The highest value gets 1.',
    'After the rank, only the order of the coins on that day counts, not the size of the sum inside.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-dsl', 'z-score'],
};
