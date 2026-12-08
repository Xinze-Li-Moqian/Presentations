// Term: a factor of Table 1 of "From Hypotheses to Factors", by its name (linked from Talk 2: the stop on the pools).
// The paper prints only the name: the recipe is our reading of it, in the notation of the talk.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Concept',
  label: 'h5_smallcap_low_volume_range20',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t(-\\log \\mathrm{mcap}) + \\mathrm{rank}_t\\big(-\\log \\mathrm{avg}_{20}(\\mathrm{volume})\\big) + \\mathrm{rank}_t\\big(\\mathrm{avg}_{20}(\\mathrm{range})\\big)',
  short: [
    'The paper prints only this name. Our reading of it:',
    '$\\begin{aligned} s_{i,t} = {}& \\mathrm{rank}_t(-\\log \\mathrm{mcap}) \\\\ &+ \\mathrm{rank}_t\\big(-\\log \\mathrm{avg}_{20}(\\mathrm{volume})\\big) \\\\ &+ \\mathrm{rank}_t\\big(\\mathrm{avg}_{20}(\\mathrm{range})\\big) \\end{aligned}$',
    'Three parts, each [ranked across coins](term:hf-recipe-rank) on day $t$, then added: a small [market cap](term:size-factor), a low trading [volume](term:thin-trading-factor) over 20 days, and a wide daily [range](term:range-factor) over 20 days.',
    'In Table 1 of the paper: 2nd of 9, out-of-sample Sharpe +2.410.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-pools', 'hf-factor-corr'],
};
