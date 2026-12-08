// Term: a factor of Table 1 of "From Hypotheses to Factors", by its name (linked from Talk 2: the stop on the pools).
// The paper prints only the name: the recipe is our reading of it, in the notation of the talk.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Concept',
  label: 'h3_lag_momentum_highrange',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t\\big(\\mathrm{lag}_1(\\mathrm{avg}_{5}(r))\\big) + \\mathrm{rank}_t\\big(\\mathrm{avg}_{10}(\\mathrm{range})\\big)',
  short: [
    'The paper prints only this name. Our reading of it:',
    '$\\begin{aligned} s_{i,t} = {}& \\mathrm{rank}_t\\big(\\mathrm{lag}_1(\\mathrm{avg}_{5}(r))\\big) \\\\ &+ \\mathrm{rank}_t\\big(\\mathrm{avg}_{10}(\\mathrm{range})\\big) \\end{aligned}$',
    'Two parts, each [ranked across coins](term:hf-recipe-rank): [momentum](term:momentum-factor) over 5 days, taken one day late ($\\mathrm{lag}_1$), and a wide daily [range](term:range-factor) over 10 days.',
    'In Table 1 of the paper: 5th of 9, out-of-sample Sharpe +1.879.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-pools', 'hf-factor-corr'],
};
