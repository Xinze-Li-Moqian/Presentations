// Card: what happens after the search in "From Hypotheses to Factors": the ridge combination, the quintile
// portfolios, how to read Table 2, and what trading costs take (linked from Talk 2: the stops on the
// combination, the combined portfolio and the costs). The arithmetic of the last page is ours, from the
// turnover of Table 2.

const tex = String.raw;
const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'From factors to a portfolio',
  topics: ['factor-investing', 'portfolio-construction', 'market-microstructure'],
  short: 'After the search: the good factors combined by [ridge](term:ridge), sorted into [quintile](term:quintile-portfolio) portfolios, and what [trading costs](term:transaction-cost) take.',
  refs: ['hypotheses-to-factors-2026'],
  pages: [
    {
      title: '1. Ridge: one score from the good pool',
      cols: [
        [
          { p: 'First, each factor is turned into a [z-score](term:z-score) across the tokens of each day, so that all have the same scale:' },
          { math: tex`z^{f}_{i,t} = \frac{s^{f}_{i,t} - \mu^{f}_t}{\sigma^{f}_t} \qquad S_{i,t} = \big[z^{1}_{i,t}, \ldots, z^{q}_{i,t}\big]` },
          { p: 'Then one regression of next-day returns on the $q$ factors, over every token-day of 2020–2022:' },
          { math: tex`\hat\beta = \arg\min_\beta \sum_{(i,t) \in \mathcal{T}_{\text{train}}} \big(r_{i,t+1:t+2} - S_{i,t}\,\beta\big)^2 + \lambda\,\lVert\beta\rVert_2^2` },
          { p: 'The combined score of a token is $S_{i,t}\\hat\\beta$, a weighted sum of its factor scores. $\\hat\\beta$ is fixed after 2022 and used unchanged on 2023 and 2024–2026.' },
        ],
        [
          { h: 'Why ridge' },
          { ul: [
            'The factors overlap (small, illiquid, wide range). Ordinary least squares then gives large weights of opposite sign that cancel; the penalty $\\lambda\\lVert\\beta\\rVert^2$ keeps them small and shared.',
            'It is linear: each weight can be read. The paper says a nonlinear model such as LightGBM could do better, and leaves it.',
          ] },
          { flag: 'The paper gives neither the penalty λ nor how it was chosen, nor the fitted weights.' },
        ],
      ],
      grid: '1.3fr 1fr',
      source: `${PAPER}, Sections 3.4, 4.6 and 5.1`,
    },
    {
      title: '2. Quintiles and the long-short portfolio',
      cols: [
        [
          { ul: [
            'Each day, sort the tokens by the combined score and cut them into five groups of equal size: Q0 the lowest scores, Q4 the highest.',
            'Each group is a portfolio, held for one day: equal-weighted (each token the same amount) or market-cap-weighted (each token in proportion to its size).',
            'Long-short: buy Q4, short Q0, the same amount each. Its return is the return of Q4 minus that of Q0.',
          ] },
          { math: tex`r^{LS}_{t} = \bar r^{\,Q4}_{t+1:t+2} - \bar r^{\,Q0}_{t+1:t+2}` },
        ],
        [
          { h: 'On the five tokens' },
          { p: 'With five tokens each [quintile](term:quintile-portfolio) is one token. If the combined score ordered them as the [recipe](card:hf-dsl#3) did, Q4 is E (+0.9%) and Q0 is A (−1.2%):' },
          { math: tex`r^{LS} = 0.9\% - (-1.2\%) = 2.1\%` },
          { p: 'Had every token returned 3% less that day, the spread would be the same: it measures the ranking, not the market.' },
          { p: 'If the score works, the five curves are in order, Q4 on top. That is what Figure 2 tests.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Sections 4.6 and 5.1; the five tokens are those of the DSL card`,
    },
    {
      title: '3. How to read Table 2',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Group', 'Ann. return', 'Sharpe', 'Turnover'],
            rows: [
              ['Q0 (short)', '−52.9%', '−0.77', '0.351'],
              ['Q2', '−47.0%', '−0.75', '0.639'],
              ['Q4 (long)', '−10.4%', '−0.20', '0.384'],
              ['Long − short', '+44.5%', '1.55', '0.368'],
            ],
          } },
          { p: 'Equal-weighted, 2024 onward, after 5 [bp](term:basis-point).' },
        ],
        [
          { ul: [
            'Every quintile loses money: small tokens as a whole fell over 2024–2026.',
            'The order holds: the higher the score, the smaller the loss. The ranking works.',
            'The profit comes from the short side: Q0 falls 53% a year, Q4 only 10%.',
            'Shorting small tokens means borrowing them, which is often expensive or impossible. The table charges a trading fee, not a borrowing fee.',
            'Market-cap-weighted, the strategy does poorly: the effect lives in the smallest tokens.',
          ] },
        ],
      ],
      grid: '1fr 1.2fr',
      source: `${PAPER}, Table 2 and Section 1; the bullets are our reading`,
    },
    {
      title: '4. What trading costs take',
      cols: [
        [
          { p: 'A cost of $c$ per unit traded, charged on what changes each day:' },
          { math: tex`\text{cost per year} \approx c \times \text{daily turnover} \times 365` },
          { table: {
            numeric: true,
            head: ['One-way fee', 'Turnover 0.368', 'Twice 0.368'],
            rows: [
              ['5 bp', '6.7%', '13.4%'],
              ['10 bp', '13.4%', '26.9%'],
              ['20 bp', '26.9%', '53.7%'],
              ['50 bp', '67.2%', '134%'],
            ],
          } },
        ],
        [
          { p: '[Turnover](term:turnover) 0.368: about a third of the long-short portfolio changes each day. If that is the turnover of each leg, both legs trade it, and the cost doubles (right column).' },
          { p: 'With that reading, about 58% a year before costs, 44.5% after 5 bp, and near nothing after 20 bp: what Figure 3 shows, profitable to 10 bp, near break-even at 20 bp, lost at 50 bp.' },
          { p: 'A daily strategy on small tokens lives or dies by its costs. Many small tokens trade at spreads well above 20 bp.' },
          { flag: 'Our arithmetic, from the turnover of Table 2; the paper does not define turnover, and Table 3 gives numbers that fit neither reading.' },
        ],
      ],
      grid: '1fr 1.2fr',
      source: `Our arithmetic from ${PAPER}, Table 2 and Figure 3`,
    },
  ],
};
