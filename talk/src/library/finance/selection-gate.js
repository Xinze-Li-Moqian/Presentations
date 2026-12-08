export default {
  kind: 'Concept',
  label: 'Selection gate',
  topics: ['backtesting', 'factor-investing'],
  short: 'A pass-or-fail bar that a candidate signal must clear to be kept, with thresholds fixed before the candidates are seen: for instance a minimum mean [IC](term:ic) and a minimum IC [t-statistic](term:t-statistic) on the training window. A fixed bar cannot be moved by the search; it does not count how many candidates tried it ([multiple testing](term:multiple-testing)). The gate of From Hypotheses to Factors, [worked through](card:hf-engine#4).',
  see: ['ic', 't-statistic', 'multiple-testing', 'hf-engine'],
};
