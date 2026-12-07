// Card: the full result tables of "Towards Financial World Modeling" (linked from Talk 3: the stops on the
// references and the results). Copied from Tables 2, 4 and 3 of the paper; Table 3 is split over two pages and
// shows only the top-1 rate of T1 to T4, not the mean percentile.

import summary from '../../figures/dark/worldmodel-fig8-summary.svg';

const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'The results in full',
  topics: ['representation-learning', 'time-series-models'],
  short: 'The full result tables of Towards Financial World Modeling.',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. Prediction: rank IC of a ridge probe, 15 minutes ahead',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Encoder', 'Return', 'Vol', 'Spread'],
            rows: [
              ['Sup. return', '0.0272', '0.0695', '0.1305 ✗'],
              ['Sup. vol', '0.0197', '0.0883', '0.1480 ✗'],
              ['Sup. spread', '0.0178', '0.0762', '0.2517'],
              ['Sup. multihead', '0.0311', '0.0941', '0.2455'],
              ['[LeJEPA](term:lejepa) same stock', '0.0182', '0.0715', '0.1672 ✗'],
              ['[LeJEPA](term:lejepa) time warp', '0.0204', '0.0721', '0.1691 ✗'],
              ['[LeJEPA](term:lejepa) noising', '0.0175', '0.0688 ✗', '0.1625 ✗'],
              ['[LeJEPA](term:lejepa) cross-stock', '0.0169 ✗', '0.0693 ✗', '0.1667 ✗'],
              ['[LeJEPA](term:lejepa) C-S industry', '0.0173', '0.0692 ✗', '0.1660 ✗'],
            ],
          } },
        ],
        [
          { table: {
            numeric: true,
            head: ['Encoder', 'Return', 'Vol', 'Spread'],
            rows: [
              ['[DINO](term:dino)', '0.0097 ✗', '0.0310 ✗', '0.0626 ✗'],
              ['[BYOL](term:byol)', '0.0104 ✗', '0.0314 ✗', '0.0686 ✗'],
              ['[CPC](term:cpc)', '0.0184', '0.0697', '0.1519 ✗'],
              ['[I-JEPA](term:jepa)', '0.0103 ✗', '0.0256 ✗', '0.0646 ✗'],
              ['[MAE](term:mae)', '0.0181', '0.0684 ✗', '0.1435 ✗'],
              ['[TS2Vec](term:ts2vec)', '0.0205', '0.0719', '0.1500 ✗'],
              ['[CoST](term:cost)', '0.0100 ✗', '0.0339 ✗', '0.0302 ✗'],
              ['[TF-C](term:tf-c)', '0.0095 ✗', '0.0570 ✗', '0.1171 ✗'],
              ['[TimeMAE](term:timemae)', '0.0199', '0.0706', '0.1408 ✗'],
              ['Random [ViT](term:vit)', '0.0170', '0.0694', '0.1692'],
            ],
          } },
        ],
      ],
      grid: '1fr 1fr',
      source: `${PAPER}, Table 2; mean over 32 months; ✗: no better than the untrained Random ViT`,
    },
    {
      title: '2. Against classical and pretrained baselines',
      cols: [
        [
          { table: {
            numeric: true,
            head: ['Model', 'Return', 'Vol', 'Spread'],
            rows: [
              ['Mean reversion', '–', '0.0274', '0.1031'],
              ['[AR(p)](term:ar-arma)', '0.0136', '0.0442', '0.1688'],
              ['[ARMA(p,q)](term:ar-arma)', '0.0141', '0.0455', '0.1740'],
              ['[HAR-RV](term:har-rv)', '–', '0.0639', '–'],
              ['[GARCH(1,1)](term:garch)', '–', '0.0468', '–'],
              ['Ridge [ARDL](term:ardl)', '0.0180', '0.0624', '0.1857'],
              ['Ridge, 24-token tail', '0.0196', '0.0707', '0.1660'],
              ['[GBM](term:gbm), 24-token tail', '0.0097', '0.0632', '0.1034'],
            ],
          } },
        ],
        [
          { table: {
            numeric: true,
            head: ['Model', 'Return', 'Vol', 'Spread'],
            rows: [
              ['[Chronos-2](term:chronos)', '0.0230', '0.0928', '0.1289'],
              ['[Kronos](term:kronos)', '0.0171', '0.0621', '0.0560'],
              ['[TimesFM 3.0](term:timesfm)', '0.0232', '0.0947', '0.1362'],
              ['Sup. multihead', '0.0311', '0.0941', '0.2455'],
              ['Random [ViT](term:vit)', '0.0170', '0.0694', '0.1692'],
            ],
          } },
          { p: 'The baselines read the same normalized view the encoder gets. A ridge on the last 24 tokens does as well as most self-supervised encoders on return. TimesFM matches the multihead model on volatility; on spread nothing comes close to the supervised models.' },
        ],
      ],
      grid: '1fr 1fr',
      source: `${PAPER}, Table 4`,
    },
    {
      title: '3. Organization and factors: supervised and LeJEPA (T: multiple of chance)',
      blocks: [
        { table: {
          numeric: true,
          head: ['Encoder', 'T1 partner', 'T2 day', 'T3 firm', 'T4 partner firm', 'F1 decode', 'F2 span'],
          rows: [
            ['Sup. return', '2.26×', '1.76×', '1.25× ✗', '1.17×', '0.633', '0.202'],
            ['Sup. vol', '2.13×', '1.70×', '1.91×', '1.27×', '0.581', '0.207'],
            ['Sup. spread', '1.65× ✗', '1.45× ✗', '2.41×', '1.15× ✗', '0.459 ✗', '0.161'],
            ['Sup. multihead', '2.25×', '1.70×', '2.35×', '1.38×', '0.582', '0.243'],
            ['[LeJEPA](term:lejepa) same stock', '1.65× ✗', '1.31× ✗', '5.36×', '1.23×', '0.391 ✗', '0.199'],
            ['[LeJEPA](term:lejepa) time warp', '1.97×', '2.01×', '1.54× ✗', '1.07× ✗', '0.518', '0.218'],
            ['[LeJEPA](term:lejepa) noising', '2.33×', '2.03×', '1.59× ✗', '1.12× ✗', '0.381 ✗', '0.162'],
            ['[LeJEPA](term:lejepa) cross-stock', '2.46×', '2.09×', '1.55× ✗', '1.13× ✗', '0.415 ✗', '0.167'],
            ['[LeJEPA](term:lejepa) C-S industry', '2.58×', '2.22×', '1.52× ✗', '1.12× ✗', '0.433 ✗', '0.173'],
            ['Random [ViT](term:vit)', '1.82×', '1.48×', '1.81×', '1.16×', '0.495', '0.151'],
          ],
        } },
      ],
      source: `${PAPER}, Table 3`,
    },
    {
      title: '4. Organization and factors: the other SSL methods',
      blocks: [
        { table: {
          numeric: true,
          head: ['Encoder', 'T1 partner', 'T2 day', 'T3 firm', 'T4 partner firm', 'F1 decode', 'F2 span'],
          rows: [
            ['[DINO](term:dino)', '2.28×', '2.04×', '1.49× ✗', '1.23×', '0.544', '0.190'],
            ['[BYOL](term:byol)', '2.23×', '1.94×', '1.72× ✗', '1.19×', '0.444 ✗', '0.199'],
            ['[CPC](term:cpc)', '2.07×', '1.57×', '1.55× ✗', '1.15× ✗', '0.475 ✗', '0.166'],
            ['[I-JEPA](term:jepa)', '2.24×', '1.89×', '1.06× ✗', '1.24×', '0.608', '0.203'],
            ['[MAE](term:mae)', '2.42×', '2.10×', '1.23× ✗', '1.22×', '0.547', '0.178'],
            ['[TS2Vec](term:ts2vec)', '1.86×', '1.47× ✗', '3.99×', '1.37×', '0.464 ✗', '0.245'],
            ['[CoST](term:cost)', '2.13×', '2.00×', '1.03× ✗', '1.17×', '0.711', '0.181'],
            ['[TF-C](term:tf-c)', '2.15×', '1.55×', '4.14×', '1.39×', '0.534', '0.221'],
            ['[TimeMAE](term:timemae)', '3.35×', '2.66×', '1.32× ✗', '1.33×', '0.646', '0.207'],
          ],
        } },
        { p: 'T: top-1 retrieval as a multiple of chance (the paper also gives the mean percentile). F: higher is better. ✗: no better than the Random ViT on that measure.' },
      ],
      source: `${PAPER}, Table 3`,
    },
    {
      title: '5. Organization and factors: frozen TSFMs',
      blocks: [
        { table: {
          numeric: true,
          head: ['Encoder', 'T1 partner', 'T2 day', 'T3 firm', 'T4 partner firm', 'F1 decode', 'F2 span'],
          rows: [
            ['[Chronos-2](term:chronos)', '2.24×', '1.88×', '2.56×', '1.07× ✗', '0.674', '0.221'],
            ['[Kronos](term:kronos)', '2.90×', '2.27×', '1.43× ✗', '1.40×', '0.620', '0.184'],
            ['[TimesFM 3.0](term:timesfm)', '1.95×', '1.55×', '2.43×', '1.22×', '0.716', '0.194'],
            ['Random [ViT](term:vit)', '1.82×', '1.48×', '1.81×', '1.16×', '0.495', '0.151'],
          ],
        } },
        { p: 'Read at their last layer, with their channels averaged. TimesFM 3.0 is, with the multihead model, above the Random ViT on every test. Other layers do better on some tests (the paper sweeps them in Figure 11), but the trained ViTs are read only at their last.' },
      ],
      source: `${PAPER}, Table 3, Section 4.2 and Figure 11`,
    },
    {
      title: '6. How the rankings of the tasks agree',
      cols: [
        [{ fig: summary, ratio: 493.2 / 177.6, alt: 'Spearman correlations between the rankings of the 19 encoders on every pair of the nine tasks' }],
        [
          { ul: [
            'Volatility and return rankings agree (0.82): one representation serves both, as the multihead model shows.',
            'Own day and own firm disagree (−0.70): an encoder keeps one or the other.',
            'Prediction and organization are near zero against each other: on average $\\rho = -0.19$.',
          ] },
          { flag: 'Each correlation rests on 19 encoders.' },
        ],
      ],
      grid: '1.5fr 1fr',
      source: `${PAPER}, Figure 8`,
    },
  ],
};
