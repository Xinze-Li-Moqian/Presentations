// Term: the return that a score is tested against, the second argument of the daily IC of "From Hypotheses to
// Factors" (its Section 3.1; linked from Talk 2: the stop on the IC).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The return that follows a score',
  topics: ['factor-investing', 'crypto'],
  formula: 'r_{i,t+1:t+2}',
  short: [
    'Definition: $r_{i,t+1:t+2} = P_{i,t+2} / P_{i,t+1} - 1$, with $P_{i,t}$ the closing price of coin $i$ on day $t$: the coin is bought at the close of day $t+1$ and sold at the close of day $t+2$.',
    'The score of day $t$ is known only once day $t$ has closed, so the trade starts one day later.',
    'It is the same daily return as the input $r_{i,t} = P_{i,t} / P_{i,t-1} - 1$, two days later: $r_{i,t+1:t+2} = r_{i,t+2}$. A factor may use returns up to day $t$; it is tested against the return of day $t+2$.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-score', 'ic', 'hf-engine'],
};
