export default {
  kind: 'Metric',
  label: 'EFQ: effective-to-quoted spread',
  topics: ['market-microstructure'],
  short: 'How much of the quoted half-spread a trade actually pays: 0% is a fill at the midpoint, 100% at the bid or ask, more than 100% when the order walks the book. Measured on real orders: 55% to 88%.',
  refs: ['levy-2022'],
};
