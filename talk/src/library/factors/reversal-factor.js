export default {
  kind: 'Concept',
  label: 'Reversal',
  topics: ['factor-investing'],
  formula: '-\\mathrm{avg}_3(r)',
  short: [
    'The guess: coins that rose lately fall back, and coins that fell bounce.',
    'Definition: $-\\mathrm{avg}_3(r)_{i,t} = -\\tfrac{1}{3}\\big(r_{i,t} + r_{i,t-1} + r_{i,t-2}\\big)$, with $r_{i,t} = P_{i,t} / P_{i,t-1} - 1$ the return of day $t$: [momentum](term:momentum-factor) with its sign turned.',
    'Both guesses can be written down; the test on past data says which one held.',
  ],
  see: ['momentum-factor'],
};
