export default {
  kind: 'Metric',
  label: 'VWAP: volume-weighted average price',
  topics: ['market-microstructure'],
  short: 'The average price of the trades in an interval, each weighted by its size: $\\sum p_i q_i / \\sum q_i$. A price that most of the volume actually traded at.',
};
