export default {
  kind: 'Concept',
  label: 'Data splits: training, validation, out of sample',
  topics: ['backtesting'],
  short: 'The sample cut by date into windows with different jobs: a training window, where candidates are chosen and models are fitted; a validation window, to look at before committing; and an [out-of-sample](term:out-of-sample) window, left untouched until the final test. The cut is by date, never at random, so that nothing later leaks into an earlier choice ([look-ahead bias](term:look-ahead-bias)).',
  see: ['out-of-sample', 'look-ahead-bias', 'multiple-testing'],
};
