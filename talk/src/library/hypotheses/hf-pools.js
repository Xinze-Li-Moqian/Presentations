// Card: the hold pool and the good pool of "From Hypotheses to Factors" (linked from Talk 2: the stop on the
// pools). The paper gives the three criteria in words; the grouping of the factors of Table 1 by family, and
// the correlation as a measure of redundancy, are ours.

const tex = String.raw;
const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'From the hold pool to the good pool',
  topics: ['factor-investing'],
  short: 'Passed factors go to the hold pool; the agent curates a smaller good pool, without near-duplicates.',
  refs: ['hypotheses-to-factors-2026'],
  pages: [
    {
      title: '1. Two pools',
      cols: [
        [
          { table: {
            head: ['', 'Hold pool', 'Good pool'],
            rows: [
              ['Who fills it', 'the engine', 'the agent'],
              ['Rule', 'every candidate that passed the [gate](card:hf-engine#4)', 'chosen from the hold pool'],
              ['Size', 'large, and only grows', 'small'],
              ['Used for', 'the trace, and the next mechanical variants', 'the [ridge combination](card:hf-portfolio)'],
            ],
          } },
        ],
        [
          { h: 'The agent chooses by' },
          { ul: [
            'Strength: the metrics on the training window.',
            'Diversity: different mechanisms, not one mechanism many times.',
            'Redundancy: how much a factor adds to those already chosen.',
          ] },
          { flag: 'The paper gives no rule for these three and no size for the good pool. Whether the 25 factors of Table 1 are the hold pool or the good pool, it does not say.' },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Section 4.6`,
    },
    {
      title: '2. Why curate: the near-duplicates of Table 1',
      cols: [
        [
          { table: {
            head: ['Mechanism', 'Factors in the top 9'],
            rows: [
              ['Small and illiquid, wide range', '`h5_smallcap_low_volume_range20`, `h4_low_volume_smallcap_range5`, `h4_smallcap_low_dollar_volume`, `h5_highrange_low_dollar_volume`'],
              ['Low volatility', '`h1_smallcap_lowvol_logret_vol`, `h1_highrange_lowvol_short_window`, `h2_momentum_lowvol_short_window`'],
              ['Momentum with a wide range', '`h3_lag_momentum_highrange`, `h4_lag_mom_highrange_20d_range`'],
            ],
          } },
        ],
        [
          { p: 'Read the names: four of the nine best say small, low volume, wide range, with a window of 5 or 20 days. They rank the tokens in nearly the same order.' },
          { p: 'Give all four to a regression, and that one mechanism gets four votes. The good pool keeps one or two of them.' },
          { p: 'One way to measure it: the correlation of two factors\' scores across tokens, day by day.' },
          { math: tex`\rho_{fg} = \tfrac{1}{T}\sum_t \mathrm{corr}_i\big(s^f_{i,t},\ s^g_{i,t}\big)` },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Table 1 and Section 4.6; the grouping and the measure are ours, from the names`,
    },
  ],
};
