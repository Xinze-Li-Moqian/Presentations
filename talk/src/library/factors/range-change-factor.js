export default {
  kind: 'Concept',
  label: 'Range change',
  topics: ['factor-investing'],
  formula: '\\mathrm{range} - \\mathrm{avg}_{10}(\\mathrm{range})',
  short: [
    'The guess: a coin that moves more today than it usually does is waking up.',
    'Definition: $\\mathrm{range}_{i,t} - \\tfrac{1}{10}\\sum_{k=0}^{9} \\mathrm{range}_{i,t-k}$, with $\\mathrm{range}_{i,t} = (H_{i,t} - L_{i,t}) / P_{i,t}$: the range of today against its average over the last 10 days.',
    'The search of From Hypotheses to Factors found changes in range noisy, and levels more stable.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['range-factor'],
};
