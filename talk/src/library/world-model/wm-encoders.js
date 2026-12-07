// Card: how the encoders of "Towards Financial World Modeling" are trained: the supervised pairwise loss on four
// stocks, the five pairings of views, and the 14 self-supervised methods (linked from Talk 3: the stops on the
// supervised and self-supervised encoders). The paper does not give the form of its pairwise loss; the one on the
// first page is the usual one (RankNet), and the four stocks are made up.

const tex = String.raw;
const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'How the encoders are trained',
  topics: ['representation-learning'],
  short: 'How the encoders of Towards Financial World Modeling are trained: a pairwise ranking loss, five pairings of views, 14 self-supervised methods.',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. Supervised: a pairwise ranking loss on four stocks',
      cols: [
        [
          { p: 'Four stocks of one day, the return that followed and the model\'s score: A +0.3% (0.9), B +0.1% (1.2), C −0.2% (−0.1), D −0.4% (0.2).' },
          { math: tex`\ell = \frac{1}{|P|}\sum_{(i,j) \in P} \log\big(1 + e^{-(s_i - s_j)}\big), \qquad P = \{(i,j) : r_i > r_j\}` },
          { table: {
            numeric: true,
            head: ['Pair (better, worse)', '$s_i - s_j$', 'Loss'],
            rows: [['A, B', '−0.3', '0.854'], ['A, C', '1.0', '0.313'], ['A, D', '0.7', '0.403'], ['B, C', '1.3', '0.241'], ['B, D', '1.0', '0.313'], ['C, D', '−0.3', '0.854']],
          } },
        ],
        [
          { p: 'Every pair of stocks from the same day, the one that did better first. A pair in the right order with a wide gap costs little; a pair in the wrong order (A below B, C below D) costs most. The mean here is 0.497.' },
          { p: 'Only the order matters, not the size of the returns: the same thing [rank IC](term:rank-ic) measures. A few huge moves cannot dominate the loss.' },
          { p: 'In training: 16 stocks of one day, so 120 pairs; 256 such days per step. The multihead model has three heads, one per target, and the gradient of each is scaled to count equally.' },
          { fold: 'Note', blocks: [{ p: 'The paper says "pairwise [learning-to-rank](term:learning-to-rank) loss" and no more; this form is the common one, and the four stocks are made up.' }] },
        ],
      ],
      grid: '1fr 1.1fr',
      source: `${PAPER}, Appendix B and Figure 10; the loss written out is ours`,
    },
    {
      title: '2. Self-supervised: the five pairings',
      blocks: [
        { table: {
          head: ['Pairing', 'The second view is', 'The embedding learns to ignore', 'Closest test'],
          rows: [
            ['Same stock, different view', 'another stretch of the same stock-day', 'which part of the day', 'own firm (T3)'],
            ['Time warping', 'the same stock-day at another number of seconds per step', 'the time scale', '–'],
            ['Gaussian noising', 'the same view with noise added', 'small perturbations', '–'],
            ['Cross-stock', 'another stock at the same time', 'which stock', 'own day (T2)'],
            ['Cross-stock, same industry', 'another stock of the same industry ([Fama–French 49](term:fama-french-49)) at the same time', 'which stock within an industry', 'partner (T1)'],
          ],
        } },
        { p: 'Train to make two views agree, and the embedding drops whatever differs between them. "Same stock" keeps the firm and loses the day: it learns to tell firms apart by their bid and ask sizes. "Cross-stock" keeps the day and loses the firm.' },
        { p: 'These are tried with [LeJEPA](term:lejepa), a joint-embedding method whose regularizer pulls the embeddings towards an isotropic Gaussian, with a weight $\\lambda$ swept for each pairing. [DINO](term:dino) and [BYOL](term:byol) use time warping.' },
      ],
      source: `${PAPER}, Figure 3, Section 1 and Appendix B`,
    },
    {
      title: '3. The 14 self-supervised methods',
      cols: [
        [
          { table: {
            head: ['Family', 'Methods', 'The task'],
            rows: [
              ['Joint embedding', '[LeJEPA](term:lejepa) (5 pairings), [DINO](term:dino), [BYOL](term:byol)', 'two views, one embedding'],
              ['Predict in embedding space', '[I-JEPA](term:jepa)', 'predict the embedding of a masked part'],
              ['Contrastive', '[CPC](term:cpc), [TS2Vec](term:ts2vec), [CoST](term:cost), [TF-C](term:tf-c)', 'pull matching views together, push others apart'],
              ['Masked reconstruction', '[MAE](term:mae), [TimeMAE](term:timemae)', 'rebuild the masked part of the input'],
            ],
          } },
        ],
        [
          { p: 'Most come from images (DINO, BYOL, I-JEPA, MAE); the contrastive and TimeMAE methods were made for time series.' },
          { p: 'Each starts from its official defaults and is tuned the same way: four hyperparameters one at a time, then a grid over the two that matter most, on five tuning months.' },
          { fold: 'Note', blocks: [{ p: 'The grouping into families is ours.' }] },
        ],
      ],
      grid: '1.4fr 1fr',
      source: `${PAPER}, Section 1 and Appendix B`,
    },
  ],
};
