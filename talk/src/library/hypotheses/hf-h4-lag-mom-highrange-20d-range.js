// Term: a factor of Table 1 of "From Hypotheses to Factors", by its name (linked from Talk 2: the stop on the pools).
// The paper prints only the name: the recipe is our reading of it, in the notation of the talk.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Concept',
  label: 'h4_lag_mom_highrange_20d_range',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t\\big(\\mathrm{lag}_1(\\mathrm{avg}_{5}(r))\\big) + \\mathrm{rank}_t\\big(\\mathrm{avg}_{20}(\\mathrm{range})\\big)',
  short: [
    'The paper prints only this name. Our reading of it:',
    '$\\begin{aligned} s_{i,t} = {}& \\mathrm{rank}_t\\big(\\mathrm{lag}_1(\\mathrm{avg}_{5}(r))\\big) \\\\ &+ \\mathrm{rank}_t\\big(\\mathrm{avg}_{20}(\\mathrm{range})\\big) \\end{aligned}$',
    'The same two parts as `h3_lag_momentum_highrange`, each [ranked across coins](term:hf-recipe-rank): only the [range](term:range-factor) is over 20 days instead of 10.',
    'In Table 1 of the paper: 8th of 9, out-of-sample Sharpe +1.728.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-pools', 'hf-factor-corr'],
};
