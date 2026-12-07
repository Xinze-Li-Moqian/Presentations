// Card: what a world model is, and what one would need to hold for markets (linked from Talk 3: the stop on the
// world model). The three parts are the usual reading of DINO-WM, V-JEPA 2 and LeWM, which the paper cites; the
// second page follows the paper's Introduction and Conclusion.

const PAPER = 'Merchant et al., Towards Financial World Modeling (2026)';

export default {
  kicker: 'Towards Financial World Modeling',
  kind: 'Walkthrough',
  label: 'World models',
  topics: ['world-models'],
  short: 'A model of the world an agent can plan with: an encoder that makes a state, dynamics that predict the next state given an action, a planner.',
  refs: ['financial-world-modeling-2026'],
  pages: [
    {
      title: '1. Three parts',
      cols: [
        [
          { table: {
            head: ['Part', 'Does', 'In symbols'],
            rows: [
              ['Encoder', 'turns what is observed into a state', '$z_t = E(o_t)$'],
              ['Dynamics', 'predicts the next state, given an action', '$\\hat z_{t+1} = f(z_t, a_t)$'],
              ['Planner', 'imagines the outcome of candidate actions with $f$, and picks the best', '$a^\\star = \\arg\\max_a\\ \\text{value}(f(z_t, a))$'],
            ],
          } },
          { p: 'The planner never touches the world while it plans: everything it knows passes through $z$. Whatever $E$ throws away, no plan can use.' },
        ],
        [
          { h: 'Where the encoder comes from' },
          { ul: [
            '[DINO-WM](term:dino-wm): a pretrained image encoder, frozen; only the dynamics is learned on top.',
            '[V-JEPA 2](term:v-jepa-2): a predictive encoder pretrained on video, then adapted to predict under actions.',
            '[LeWM](term:lewm): the encoder learned or fine-tuned together with the dynamics.',
          ] },
          { p: 'All three start from an encoder trained without labels. This paper asks which way of training a market encoder would be a good start.' },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Sections 1 and 2`,
    },
    {
      title: '2. What the state of a market would need to hold',
      cols: [
        [
          { p: 'Take the action "buy 50,000 shares of one stock in the next ten minutes". To plan it, a model must foresee:' },
          { table: {
            head: ['What', 'Why', 'Tested here by'],
            rows: [
              ['the return', 'is the trade worth it', 'return IC'],
              ['the volatility', 'how much risk it carries', 'volatility-change IC'],
              ['the spread and depth', 'what it costs to trade', 'spread-change IC'],
              ['the market as a whole', 'is the move the stock\'s or everyone\'s', 'day organization (T2), factors (F1, F2)'],
              ['the firm and its peers', 'what moves with it', 'firm and industry organization (T1, T3, T4)'],
            ],
          } },
        ],
        [
          { p: 'A state good at only the first line is a return forecast, not a state. That is why the paper scores every encoder twice: on what can be predicted from it, and on how its space is organized.' },
          { flag: 'The paper builds no dynamics and no planner. Whether the encoders that score well here make better plans is the open question.' },
        ],
      ],
      grid: '1.4fr 1fr',
      source: `${PAPER}, Sections 1 and 5; the example order is ours`,
    },
  ],
};
