export default {
  kind: 'Concept',
  label: 'Volume shock',
  topics: ['factor-investing'],
  formula: '-\\mathrm{avg}_3(\\Delta\\mathrm{volume})',
  short: [
    'The guess: a sudden jump in trading means the crowd has arrived, and the rise is over.',
    'Definition: $-\\tfrac{1}{3}\\sum_{k=0}^{2} \\Delta\\mathrm{volume}_{i,t-k}$, with $\\Delta\\mathrm{volume}_{i,t} = \\mathrm{volume}_{i,t} / \\mathrm{volume}_{i,t-1} - 1$ the change in volume from one day to the next.',
  ],
  see: ['thin-trading-factor'],
};
