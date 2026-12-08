export default {
  kind: 'Concept',
  label: 'Low volatility',
  topics: ['factor-investing'],
  formula: '-\\mathrm{std}_{10}(r)',
  short: [
    'The guess: calm coins do better than wild ones.',
    'Definition: $-\\mathrm{std}_{10}(r)_{i,t}$, with $\\mathrm{std}_{10}(r)_{i,t} = \\sqrt{\\tfrac{1}{9}\\sum_{k=0}^{9}\\big(r_{i,t-k} - \\mathrm{avg}_{10}(r)_{i,t}\\big)^2}$: the standard deviation of the last 10 daily returns of coin $i$ (their [volatility](term:volatility)).',
  ],
  see: ['volatility'],
};
