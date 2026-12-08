// Term: the weights of the combined score of "From Hypotheses to Factors" ("the linear combination is fit on the
// training period only", Section 4; linked from Talk 2: the stop on the combined score). The paper gives neither
// the weights nor the penalty; the form below is that of ridge regression, with the return that follows as target.

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Method',
  label: 'The weights of the combined score',
  topics: ['factor-investing'],
  short: [
    'Definition: the weights $w_1, w_2, w_3$ are those that make',
    '$\\begin{aligned} &\\textstyle\\sum_{t,i} \\big(r_{i,t+1:t+2} - \\sum_k w_k z_{k,i,t}\\big)^2 \\\\ &+ \\lambda \\textstyle\\sum_k w_k^2 \\end{aligned}$',
    'as small as it can be, the sum over the coins $i$ and the days $t$ of 2020–2022.',
    'The first term asks the combined score to be close to the [return that follows](term:hf-forward-return). The second, the [ridge](term:ridge) penalty, keeps the weights small, which matters when two factors are alike.',
    'They are fit once, then kept fixed for 2023 and for 2024–2026.',
    'The paper gives neither the weights nor $\\lambda$. On the page, $0.5, 0.3, 0.2$ are made up.',
  ],
  refs: ['hypotheses-to-factors-2026'],
  see: ['ridge', 'hf-zscore'],
};
