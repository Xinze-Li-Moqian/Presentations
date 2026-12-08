// Term: a factor of Table 1 of "From Hypotheses to Factors", by its name (linked from Talk 2: the stop on the pools).
// The paper prints only the name: the recipe is our reading of it, in the notation of the talk.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Concept',
  label: 'h1_smallcap_lowvol_logret_vol',
  topics: ['factor-investing', 'crypto'],
  formula: '\\mathrm{rank}_t(-\\log \\mathrm{mcap}) + \\mathrm{rank}_t\\big(-\\mathrm{std}_{20}(\\ell)\\big)',
  short: [
    'The paper prints only this name. Our reading of it:',
    '$\\begin{aligned} s_{i,t} = {}& \\mathrm{rank}_t(-\\log \\mathrm{mcap}) \\\\ &+ \\mathrm{rank}_t\\big(-\\mathrm{std}_{20}(\\ell)\\big) \\end{aligned}$',
    'Two parts, each [ranked across coins](term:hf-recipe-rank): a small [market cap](term:size-factor), and a calm price, a low [volatility](term:low-volatility-factor) of the log returns $\\ell_{i,t} = \\log(P_{i,t} / P_{i,t-1})$ over 20 days.',
    'In Table 1 of the paper: 1st of 9, out-of-sample Sharpe +2.412.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-pools', 'hf-factor-corr'],
};
