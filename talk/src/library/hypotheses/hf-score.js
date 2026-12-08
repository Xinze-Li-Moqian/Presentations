// Term: the score of a coin on a day, the first argument of the daily IC of "From Hypotheses to Factors"
// (linked from Talk 2: the stop on the IC).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The score of a coin on a day',
  topics: ['factor-investing', 'crypto'],
  formula: 's_{i,t}',
  short: [
    'Definition: $s_{i,t}$ is the number that the factor gives coin $i$ on day $t$, computed from data up to the close of day $t$ only.',
    'Example: for [momentum](term:momentum-factor), $s_{i,t} = \\tfrac{1}{3}\\big(r_{i,t} + r_{i,t-1} + r_{i,t-2}\\big)$.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-forward-return', 'ic'],
};
