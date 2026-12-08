// Term: a factor of Table 1 of "From Hypotheses to Factors", by its name (linked from Talk 2: the stop on the pools).
// The paper prints only the name: the recipe is our reading of it, in the notation of the talk.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Concept',
  label: 'h4_low_volume_smallcap_range5',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t(-\\log \\mathrm{mcap}) + \\mathrm{rank}_t\\big(-\\log \\mathrm{avg}_{20}(\\mathrm{volume})\\big) + \\mathrm{rank}_t\\big(\\mathrm{avg}_{5}(\\mathrm{range})\\big)',
  short: [
    'The paper prints only this name. Our reading of it:',
    '$\\begin{aligned} s_{i,t} = {}& \\mathrm{rank}_t(-\\log \\mathrm{mcap}) \\\\ &+ \\mathrm{rank}_t\\big(-\\log \\mathrm{avg}_{20}(\\mathrm{volume})\\big) \\\\ &+ \\mathrm{rank}_t\\big(\\mathrm{avg}_{5}(\\mathrm{range})\\big) \\end{aligned}$',
    'The same three parts as `h5_smallcap_low_volume_range20`, each [ranked across coins](term:hf-recipe-rank): only the [range](term:range-factor) is over 5 days instead of 20.',
    'In Table 1 of the paper: 3rd of 9, out-of-sample Sharpe +2.250.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-pools', 'hf-factor-corr'],
};
