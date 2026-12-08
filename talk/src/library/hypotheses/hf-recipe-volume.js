// Term: one term of the example recipe of "From Hypotheses to Factors" (its Equation 9), with its exact definition
// (linked from Talk 2: the stop on the recipe of the paper).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The volume term of the recipe',
  topics: ['factor-investing', 'crypto'],
  formula: '-0.2\\,\\mathrm{MA}_{3}(\\Delta\\mathrm{volume})',
  short: [
    'Definition: $-0.2 \\times \\tfrac{1}{3}\\sum_{k=0}^{2} \\Delta\\mathrm{volume}_{i,t-k}$, the moving average over the last 3 days of the change in volume.',
    'The paper calls this input the volume percentage change: $\\Delta\\mathrm{volume}_{i,t} = \\mathrm{volume}_{i,t} / \\mathrm{volume}_{i,t-1} - 1$.',
    'A recent jump in trading lowers the score. It is the [volume shock](term:volume-shock-factor) factor with a weight of 0.2.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['volume-shock-factor', 'hf-dsl'],
};
