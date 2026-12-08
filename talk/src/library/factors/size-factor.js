export default {
  kind: 'Concept',
  label: 'Size',
  topics: ['factor-investing'],
  formula: '-\\log(\\mathrm{mcap})',
  short: [
    'The guess: small coins rise more than large ones.',
    'Definition: $s_{i,t} = -\\log(\\mathrm{mcap}_{i,t})$, with $\\mathrm{mcap}_{i,t} = P_{i,t} \\times N_{i,t}$ the market capitalization: the closing price times the number of coins in circulation.',
    'The minus sign gives smaller coins the higher score. The log turns a coin a thousand times larger into a fixed step down, not a thousand times less.',
  ],
  see: ['thin-trading-factor'],
};
