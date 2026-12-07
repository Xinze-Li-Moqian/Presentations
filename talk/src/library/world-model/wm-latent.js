// Card: the latent-space tests of "Towards Financial World Modeling": RankMe on a toy embedding, the four
// organization tasks, and the two factor tasks (linked from Talk 3: the stops on effective rank, organization and
// factors). The paper defines the tasks in the figure and caption of Table 3; the readings of T1 to T4 below are
// ours, from that figure, its caption and Appendix B.

const tex = String.raw;
const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'How an embedding is organized',
  topics: ['representation-learning'],
  short: 'How Towards Financial World Modeling tests the organization of an embedding: RankMe, four retrieval tasks, statistical factors.',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. RankMe: how many directions are used',
      cols: [
        [
          { math: tex`p_k = \frac{\sigma_k}{\sum_j \sigma_j}, \qquad \mathrm{RankMe} = \exp\Big(-\sum_k p_k \log p_k\Big)` },
          { p: '$\\sigma_k$: the singular values of the matrix of embeddings, one row per view.' },
          { table: {
            numeric: true,
            head: ['Singular values', '$p$', 'RankMe'],
            rows: [
              ['3, 1, 0, …', '0.75, 0.25', '1.75'],
              ['1, 1, 1, 0, …', '⅓, ⅓, ⅓', '3.00'],
              ['1 in all 384', '1/384 each', '384'],
            ],
          } },
        ],
        [
          { p: 'An effective count of dimensions: equal to $k$ when the variance is spread evenly over $k$ directions, less when it is uneven.' },
          { p: 'Supervised models score about 3: three targets, three directions. They throw away all else. The SSL methods keep 5.5 to 81; a random network keeps 43.' },
          { p: 'Neither high nor low is good in itself. Low means compressed towards the training task; for a world model that must serve tasks not known in advance, that may be too much.' },
        ],
      ],
      grid: '1.1fr 1fr',
      source: `${PAPER}, Section 4.2 and Table 5; the toy values are ours`,
    },
    {
      title: '2. Four retrieval tasks',
      blocks: [
        { p: 'Six firms from three industries (two per industry), many views of each across one month, all embedded. For each view as a query:' },
        { table: {
          head: ['Task', 'The right answer is', 'A high score means', 'Pairing it suits'],
          rows: [
            ['T1 Partner matched view', 'the view of the other firm of its industry, at the same time', 'peers at one moment are close', 'cross-stock, same industry'],
            ['T2 Own-day centroid', 'the mean of all views of its day', 'the market of the day is kept', 'cross-stock'],
            ['T3 Own-firm centroid', 'the mean of all views of its firm', 'the firm is kept', 'same stock'],
            ['T4 Partner firm centroid', 'the mean of all views of its industry partner', 'the industry is kept', '–'],
          ],
        } },
        { p: 'Each scored two ways: how often the right answer is the nearest, as a multiple of chance (higher is better), and its mean percentile among all candidates (lower is better).' },
        { fold: 'Note', blocks: [{ p: 'The paper defines these tasks by a figure and one caption; the readings in the table are ours.' }] },
      ],
      source: `${PAPER}, Table 3 and Section 4.2, Appendix B`,
    },
    {
      title: '3. Statistical factors, in four steps',
      cols: [
        [
          { ul: [
            '**Factors**: from the correlation matrix of realized returns in the month, [principal components](term:pca); in the example, $\\hat K = 6$ of them. Each firm gets a loading on each: $\\lambda_1, \\ldots, \\lambda_{\\hat K}$.',
            '**One point per firm**: average its embeddings over the month.',
            '**F1, decode**: fit a ridge from a firm\'s embedding to each of its loadings, test on firms left out of the fit. In the example, $\\lambda_1$: $r = 0.77$ for [I-JEPA](term:jepa), 0.62 for the Random ViT.',
            '**F2, span**: take the top 10 principal directions of the embeddings; how much of the $\\hat K$-dimensional loading space do they cover? In the example 1.24 of 6 for I-JEPA, 0.79 for the Random ViT.',
          ] },
        ],
        [
          { p: 'The organization tasks need labels: firm, day, industry. These need none: two firms are related if their prices move together.' },
          { p: 'A state that keeps these loadings could give a covariance matrix of the market: what a planner needs to know about what moves with what.' },
          { p: 'Best F2: TS2Vec 0.245, multihead 0.243; Random ViT 0.151.' },
        ],
      ],
      grid: '1.3fr 1fr',
      source: `${PAPER}, Table 3 and Section 4.2 (after Pelger, 2018)`,
    },
  ],
};
