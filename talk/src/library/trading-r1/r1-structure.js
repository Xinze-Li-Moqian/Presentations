import { StructureExample } from '../../part2/StructureExample.jsx';

export default {
  kicker: 'Stage I',
  kind: 'Walkthrough',
  label: 'How does Trading-R1 score a thesis?',
  topics: ['llm-agents', 'llm-training'],
  short: 'The reward Trading-R1 gives a thesis for its structure: the sections, and what fills them.',
  refs: ['trading-r1-2025'],
  pages: [3, 6, 10].map(count => ({
    choice: `${count} sections`,
    component: StructureExample,
    props: { count },
    source: 'Illustrative outputs for a fictional pump maker. Reward rules from Xiao et al., Trading-R1 (2025), Appendix 10.',
  })),
};
