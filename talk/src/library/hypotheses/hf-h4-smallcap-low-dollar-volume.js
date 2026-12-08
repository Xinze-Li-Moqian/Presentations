// Term: a factor of Table 1 of "From Hypotheses to Factors", by its name (linked from Talk 2: the stop on the pools).
// The paper prints only the name: the recipe is our reading of it, in the notation of the talk.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Concept',
  label: 'h4_smallcap_low_dollar_volume',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t(-\\log \\mathrm{mcap}) + \\mathrm{rank}_t\\big(-\\log \\mathrm{avg}_{20}(\\mathrm{volume})\\big)',
  short: [
    'The paper prints only this name. Our reading of it:',
    '$\\begin{aligned} s_{i,t} = {}& \\mathrm{rank}_t(-\\log \\mathrm{mcap}) \\\\ &+ \\mathrm{rank}_t\\big(-\\log \\mathrm{avg}_{20}(\\mathrm{volume})\\big) \\end{aligned}$',
    'Two parts, each [ranked across coins](term:hf-recipe-rank): a small [market cap](term:size-factor), and a low trading [volume](term:thin-trading-factor) in dollars over 20 days. These are two of the three parts of `h5_smallcap_low_volume_range20`.',
    'In Table 1 of the paper: 6th of 9, out-of-sample Sharpe +1.796.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-pools', 'hf-factor-corr'],
};
