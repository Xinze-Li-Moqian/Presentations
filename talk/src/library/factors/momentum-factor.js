export default {
  kind: 'Concept',
  label: 'Momentum',
  topics: ['factor-investing'],
  formula: '\\mathrm{avg}_3(r)',
  short: [
    'The guess: coins that rose lately keep rising.',
    'Definition: $\\mathrm{avg}_3(r)_{i,t} = \\tfrac{1}{3}\\big(r_{i,t} + r_{i,t-1} + r_{i,t-2}\\big)$, the average return of coin $i$ over the last 3 days.',
    'Here $r_{i,t} = P_{i,t} / P_{i,t-1} - 1$ is the return of day $t$, and $P_{i,t}$ the closing price of coin $i$ on day $t$.',
  ],
  see: ['reversal-factor', 'long-momentum-factor'],
};
