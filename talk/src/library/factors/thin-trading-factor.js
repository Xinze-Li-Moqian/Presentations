export default {
  kind: 'Concept',
  label: 'Thin trading',
  topics: ['factor-investing'],
  formula: '-\\log(\\mathrm{volume})',
  short: [
    'The guess: coins that few people trade are overlooked, and rise more.',
    'Definition: $s_{i,t} = -\\log(\\mathrm{volume}_{i,t})$, where $\\mathrm{volume}_{i,t}$ is the amount of coin $i$ traded on day $t$, in dollars.',
  ],
  see: ['size-factor', 'volume-shock-factor'],
};
