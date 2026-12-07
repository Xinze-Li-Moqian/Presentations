export default {
  kind: 'Metric',
  label: 'IC: information coefficient',
  topics: ['factor-investing'],
  short: [
    'The correlation, across assets at one moment, between a forecast and what then happened. 1 would be a perfect forecast, 0 none; for returns, a few hundredths on average is already useful, because it holds over thousands of assets and days.',
    'Computed with values (Pearson) or with ranks ([rank IC](term:rank-ic)), then averaged over time; its [t-statistic](term:t-statistic) says how steady it is.',
  ],
  see: ['rank-ic', 't-statistic', 'sharpe'],
  pages: [
    {
      title: 'The IC of one day, by hand',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Asset', 'Forecast', 'Return that followed'],
            rows: [['A', '0.2', '−1.2%'], ['B', '0.4', '+0.4%'], ['C', '0.6', '−0.6%'], ['D', '0.8', '+1.5%'], ['E', '1.0', '+0.9%']],
          } },
          { math: String.raw`\mathrm{IC}_t = \mathrm{corr}_i\big(\hat r_{i,t},\ r_{i,t+1}\big) = 0.76` },
        ],
        [
          { ul: [
            'Across assets, at one moment: does a higher forecast come before a higher return?',
            'It ignores the market\'s level: if every asset fell 5%, the IC would not change.',
            'It ignores the forecast\'s scale: a forecast doubled has the same IC.',
            'Averaged over many days, it is the usual measure of a signal before any portfolio is built.',
          ] },
          { p: 'Used in [From Hypotheses to Factors](card:hf-engine#2) (Pearson, daily) and [Towards Financial World Modeling](card:wm-ic#2) (ranks, every 15 minutes).' },
        ],
      ],
      grid: '1fr 1.1fr',
      source: 'Five made-up assets; the arithmetic is exact',
    },
  ],
};
