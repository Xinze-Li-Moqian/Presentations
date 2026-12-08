// Term: one term of the example recipe of "From Hypotheses to Factors" (its Equation 9), with its exact definition
// (linked from Talk 2: the stop on the recipe of the paper).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The range term of the recipe',
  topics: ['factor-investing', 'crypto'],
  formula: '+0.5\\,\\mathrm{MA}_{10}(\\mathrm{range})',
  short: [
    'Definition: $0.5 \\times \\tfrac{1}{10}\\sum_{k=0}^{9} \\mathrm{range}_{i,t-k}$. $\\mathrm{MA}_{10}$ is the moving average over the last 10 days.',
    'The paper lists the high-low range among the inputs of the DSL and gives no formula for it. The usual one is $\\mathrm{range}_{i,t} = (H_{i,t} - L_{i,t}) / P_{i,t}$: the highest price of the day minus the lowest, over the closing price.',
    'A coin whose price moved a lot within each of the last 10 days scores higher. It is the [range](term:range-factor) factor with a weight of 0.5.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['range-factor', 'hf-dsl'],
};
