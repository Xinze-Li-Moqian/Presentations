export default {
  kind: 'Concept',
  label: 'Range',
  topics: ['factor-investing'],
  formula: '\\mathrm{avg}_{10}(\\mathrm{range})',
  short: [
    'The guess: a coin whose price moves a lot within each day is drawing attention.',
    'Definition: $\\mathrm{avg}_{10}(\\mathrm{range})_{i,t} = \\tfrac{1}{10}\\sum_{k=0}^{9} \\mathrm{range}_{i,t-k}$, with $\\mathrm{range}_{i,t} = (H_{i,t} - L_{i,t}) / P_{i,t}$: the highest price of the day minus the lowest, over the closing price.',
  ],
  see: ['range-change-factor'],
};
