export default {
  kind: 'Concept',
  label: 'Long momentum',
  topics: ['factor-investing'],
  formula: '\\mathrm{avg}_{20}(r)',
  short: [
    'The guess: a rise that has lasted for weeks is more reliable than one of a few days.',
    'Definition: $\\mathrm{avg}_{20}(r)_{i,t} = \\tfrac{1}{20}\\sum_{k=0}^{19} r_{i,t-k}$, the average return of coin $i$ over the last 20 days, with $r_{i,t} = P_{i,t} / P_{i,t-1} - 1$.',
  ],
  see: ['momentum-factor'],
};
