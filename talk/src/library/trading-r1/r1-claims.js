import { ClaimExample } from '../../part2/ClaimExample.jsx';

export default {
  kicker: 'Stage II',
  kind: 'Walkthrough',
  label: 'How does Trading-R1 score a claim?',
  topics: ['llm-agents', 'llm-training'],
  short: 'The reward Trading-R1 gives a thesis for its claims: whether each one is backed by evidence it quotes.',
  refs: ['trading-r1-2025'],
  pages: [
    { choice: 'Quote + source', props: { initialLength: 'Standard', initialSource: true } },
    { choice: 'Quote only', props: { initialLength: 'Standard', initialSource: false } },
    { choice: 'Short opinion', props: { initialLength: 'Short', initialSource: true } },
  ].map(example => ({
    ...example,
    component: ClaimExample,
    source: 'Illustrative thesis. The pump maker, quotation, and source are fictional. Reward rules from Xiao et al., Trading-R1 (2025), Appendix 10.',
  })),
};
