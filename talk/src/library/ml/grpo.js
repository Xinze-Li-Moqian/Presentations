// Card: from a reward to GRPO: REINFORCE, baseline, ratio, PPO, critic and KL, GRPO (linked from Part 2).

const tex = String.raw;

export default {
  kicker: 'Background',
  kind: 'Method',
  label: 'From a reward to GRPO',
  topics: ['llm-training'],
  short: 'Group relative policy optimization: reinforcement learning on a language model, with the average reward of a group of answers to the same prompt as the baseline instead of a critic.',
  refs: ['deepseekmath-2024', 'ppo-2017', 'gae-2016', 'instructgpt-2022'],
  see: ['sft', 'lora'],
  pages: [
    {
      title: '1. Notation',
      blocks: [
        { table: {
          className: 'symbols',
          head: ['Symbol', 'Meaning'],
            rows: [
              ['$x \\sim \\mathcal{D}$', 'an input (sampled market data) from the training inputs $\\mathcal{D}$'],
              ['$y = (y_1, \\ldots, y_{|y|})$', 'an output of $|y|$ tokens: a thesis and a decision'],
              ['$y_{<t}$', 'the tokens before position $t$: $(y_1, \\ldots, y_{t-1})$'],
              ['$\\pi_\\theta(y_t \\mid x, y_{<t})$', 'probability of the next token $y_t$, given $x$ and $y_{<t}$'],
              ['$\\pi_\\theta(y \\mid x)$', 'probability of the whole output $y$, given $x$'],
              ['$R(x, y)$', 'reward of the whole output, once it is finished'],
              ['$\\pi_{\\theta_{\\text{old}}}$', 'the policy that sampled the outputs'],
              ['$\\pi_{\\text{ref}}$', 'the SFT model that training starts from'],
            ],
        } },
        { math: tex`\pi_\theta(y \mid x) = \prod_{t=1}^{|y|} \pi_\theta(y_t \mid x, y_{<t}), \qquad \log \pi_\theta(y \mid x) = \sum_{t=1}^{|y|} \log \pi_\theta(y_t \mid x, y_{<t})` },
      ],
      source: 'Notation of this card; Trading-R1 writes $q$ for the input and $o$ for the output',
    },
    {
      title: '2. The goal, and the simplest rule: REINFORCE',
      cols: [
        [
          { h: 'Goal' },
          { math: tex`J(\theta) = \mathbb{E}_{x \sim \mathcal{D}}\, \mathbb{E}_{y \sim \pi_\theta(\cdot \mid x)}\big[R(x, y)\big]` },
          { p: 'Make high-reward outputs more likely. Sampling $y$ cannot be differentiated through, so the gradient of $J$ is estimated from samples:' },
          { h: 'REINFORCE' },
          { math: tex`\nabla_\theta J(\theta) = \mathbb{E}_{x,\, y \sim \pi_\theta}\Big[\, R(x, y)\, \nabla_\theta \log \pi_\theta(y \mid x) \Big]` },
          { p: 'Sample an output $y$ for an input $x$, then raise $\\log \\pi_\\theta(y \\mid x)$, the log-probability of each of its tokens, in proportion to $R(x, y)$.' },
        ],
        [
          { h: 'Problem' },
          { ul: [
            'High variance: the estimate swings from sample to sample.',
            'If every reward is positive, every output is pushed up, the bad ones only less: the signal is in the differences, which the rule does not isolate.',
          ] },
        ],
      ],
      grid: '1.25fr 1fr',
      source: 'Williams (1992)',
    },
    {
      title: '3. Subtract a baseline',
      cols: [
        [
          { math: tex`\nabla_\theta J(\theta) = \mathbb{E}\Big[\big(R(x, y) - b(x)\big)\, \nabla_\theta \log \pi_\theta(y \mid x)\Big]` },
          { math: tex`A(x, y) = R(x, y) - b(x)` },
          { p: 'Any baseline $b(x)$ that does not depend on $y$ leaves the gradient unbiased and lowers its variance. The advantage $A(x, y)$ asks: was this output better or worse than expected for this input?' },
        ],
        [
          { h: 'Actor-critic' },
          { p: 'The best baseline is the expected reward of the input, $V(x) = \\mathbb{E}_{y \\sim \\pi_\\theta}[R(x, y)]$. A second network, the critic, learns it.' },
          { h: 'Problem' },
          { ul: ['A second network to train.', 'Each batch of samples gives one gradient step, then is thrown away.'] },
        ],
      ],
      source: 'Sutton and Barto, Reinforcement Learning (2018), Chapter 13',
    },
    {
      title: '4. Reuse the samples: the ratio $\\pi_\\theta / \\pi_{\\theta_{\\text{old}}}$',
      cols: [
        [
          { p: 'The gradient of page 3 needs $y \\sim \\pi_\\theta$; after one step, the samples are from an older policy. Each $y$ is a full thesis, costly to sample, so reweight the old ones:' },
          { math: tex`\mathbb{E}_{y \sim \pi_\theta}\big[f(y)\big] = \mathbb{E}_{y \sim \pi_{\theta_{\text{old}}}}\Big[\frac{\pi_\theta(y \mid x)}{\pi_{\theta_{\text{old}}}(y \mid x)}\, f(y)\Big]` },
          { p: 'An objective for the old samples, token by token:' },
          { math: tex`L(\theta) = \mathbb{E}_{y \sim \pi_{\theta_{\text{old}}}}\Big[\frac{1}{|y|}\sum_{t=1}^{|y|} \rho_t(\theta)\, \hat A_t\Big], \qquad \rho_t(\theta) = \frac{\pi_\theta(y_t \mid x, y_{<t})}{\pi_{\theta_{\text{old}}}(y_t \mid x, y_{<t})}` },
          { p: 'At $\\theta = \\theta_{\\text{old}}$, $\\rho_t = 1$ and $\\nabla_\\theta \\rho_t = \\nabla_\\theta \\log \\pi_\\theta(y_t \\mid x, y_{<t})$: the gradient of $L$ is the policy gradient of page 3.' },
        ],
        [
          { h: 'The loop' },
          { ul: [
            'Sample a batch with $\\pi_{\\theta_{\\text{old}}}$ and compute its advantages.',
            'Take $K$ gradient steps on $L(\\theta)$ with the same batch.',
            'Set $\\theta_{\\text{old}} \\leftarrow \\theta$ and sample again.',
          ] },
          { h: 'Why per token' },
          { p: 'The ratio of a whole output, $\\prod_t \\rho_t$, explodes or vanishes over hundreds of tokens; each $\\rho_t$ stays near 1.' },
          { h: 'Problem' },
          { p: 'The reweighting holds only while $\\pi_\\theta$ stays near $\\pi_{\\theta_{\\text{old}}}$, and nothing in $L$ keeps it there: if $\\hat A_t > 0$, $L$ grows without bound with $\\rho_t$.' },
        ],
      ],
      grid: '1.5fr 1fr',
      source: 'Importance sampling; Schulman et al. (2017), Section 2',
    },
    {
      title: '5. PPO: clip the ratio',
      cols: [
        [
          { math: tex`J_{\mathrm{PPO}}(\theta) = \mathbb{E}_{y \sim \pi_{\theta_{\text{old}}}}\Big[\frac{1}{|y|}\sum_{t=1}^{|y|}\min\big(\rho_t(\theta)\,\hat A_t,\ \mathrm{clip}(\rho_t(\theta),\,1-\epsilon,\,1+\epsilon)\,\hat A_t\big)\Big]` },
          { p: 'The objective $L$ of page 4, with the ratio clipped to $[1-\\epsilon,\\, 1+\\epsilon]$ (often $\\epsilon = 0.2$). Once a token has moved that far, moving it further gains nothing, and its gradient is 0. So the $K$ steps on one batch stay small. $\\hat A_t$ is an estimate of the advantage of token $t$.' },
          { h: 'Still open' },
          { p: 'Where $\\hat A_t$, the advantage of one token, comes from; and what keeps the policy from drifting far from the SFT model over many batches. In PPO for language models: a critic $V_\\phi$ and a KL penalty.' },
        ],
        [
          { h: 'The two cases' },
          { ul: [
            '$\\hat A_t > 0$: raise $\\pi_\\theta(y_t \\mid \\cdot)$, but only until $\\rho_t = 1 + \\epsilon$.',
            '$\\hat A_t < 0$: lower it, but only until $\\rho_t = 1 - \\epsilon$.',
            'The min keeps the unclipped term when it is worse: a step that went the wrong way is still corrected.',
          ] },
        ],
      ],
      grid: '1.3fr 1fr',
      source: 'Schulman et al. (2017)',
    },
    {
      title: '6. PPO for language models: the critic $V_\\phi$ and the KL penalty',
      cols: [
        [
          { h: 'The critic' },
          { p: 'The baseline of page 3, now for every token: a second network predicts, from the prefix, the reward the output will end with.' },
          { math: tex`V_\phi(x, y_{<t}) \approx \mathbb{E}_{y_t, y_{t+1}, \ldots \sim \pi_\theta}\big[R(x, y) \mid x, y_{<t}\big]` },
          { p: 'It is trained by regression on the rewards that come in. Each token then gets its own advantage (GAE); with $\\gamma = \\lambda = 1$, one reward at the end, and the KL term left aside:' },
          { math: tex`\hat A_t = R(x, y) - V_\phi(x, y_{<t})` },
        ],
        [
          { h: 'The KL penalty' },
          { p: 'A reward can be gamed: text that scores well and reads badly. So each token pays for moving away from the SFT model $\\pi_{\\text{ref}}$:' },
          { math: tex`r_t = -\beta \log \frac{\pi_\theta(y_t \mid x, y_{<t})}{\pi_{\text{ref}}(y_t \mid x, y_{<t})} + \mathbf{1}[t = |y|]\, R(x, y)` },
          { p: 'Summed over the output, the penalty is $\\beta$ times a sample estimate of $D_{\\mathrm{KL}}(\\pi_\\theta \\,\\|\\, \\pi_{\\text{ref}})$. It enters through the reward, and so through $V_\\phi$ and $\\hat A_t$.' },
        ],
      ],
      source: 'Ouyang et al. (2022), InstructGPT; GAE: Schulman et al. (2016)',
    },
    {
      title: '7. The engineering problem: four models',
      cols: [
        [
          { table: {
            head: ['Model', 'Used for', 'During RL'],
            rows: [
              ['Policy $\\pi_\\theta$', 'writes the outputs', 'trained'],
              ['Reference $\\pi_{\\text{ref}}$', 'the KL penalty', 'frozen'],
              ['Reward model', '$R(x, y)$, when the reward is learned', 'frozen'],
              ['Critic $V_\\phi$', 'the advantages $\\hat A_t$', 'trained'],
            ],
          } },
          { p: 'Two are trained, each with weights, gradients and optimizer states. The critic is usually as large as the policy, so it roughly doubles the memory and compute of training.' },
        ],
        [
          { h: 'And the critic is hard to learn' },
          { ul: [
            'It must give a value at every token, but the only signal is one reward at the end of a long output.',
            'A wrong $V_\\phi$ gives wrong advantages: the policy is pushed with noise, or the wrong way.',
          ] },
          { h: 'The question' },
          { p: 'Can the baseline come without a network?' },
        ],
      ],
      grid: '1.2fr 1fr',
      source: 'Shao et al., DeepSeekMath (2024), Section 4.1',
    },
    {
      title: '8. GRPO: the group is the baseline',
      blocks: [
        { p: 'For each input $x$, sample a group of $G$ outputs $y^{(1)}, \\ldots, y^{(G)} \\sim \\pi_{\\theta_{\\text{old}}}(\\cdot \\mid x)$, score each, $R_i = R(x, y^{(i)})$, and compare each output with its own group:' },
        { math: tex`\hat A_i = \frac{R_i - \mathrm{mean}(R_1, \ldots, R_G)}{\mathrm{std}(R_1, \ldots, R_G)}, \qquad \rho_{i,t}(\theta) = \frac{\pi_\theta(y^{(i)}_t \mid x, y^{(i)}_{<t})}{\pi_{\theta_{\text{old}}}(y^{(i)}_t \mid x, y^{(i)}_{<t})}` },
        { math: tex`J_{\mathrm{GRPO}}(\theta) = \mathbb{E}\Big[\frac{1}{G}\sum_{i=1}^{G}\frac{1}{|y^{(i)}|}\sum_{t=1}^{|y^{(i)}|}\min\big(\rho_{i,t}\,\hat A_i,\ \mathrm{clip}(\rho_{i,t}, 1-\epsilon, 1+\epsilon)\,\hat A_i\big)\Big] - \beta\, D_{\mathrm{KL}}\big(\pi_\theta \,\|\, \pi_{\text{ref}}\big)` },
        { ul: [
          'No critic: the mean reward of the group replaces $V_\\phi$, and every token of output $i$ gets the same $\\hat A_i$. Of the four models, three remain; the trained critic is the one removed.',
          'The KL penalty leaves the reward and enters the objective directly, so it no longer passes through $\\hat A_i$.',
        ] },
      ],
      source: 'Xiao et al., Trading-R1 (2025), Section 3, which writes $q$, $o_i$ and $r$ for both the reward and the ratio; Shao et al., DeepSeekMath (2024)',
    },
    {
      title: '9. An example: one group of five',
      cols: [
        [
          { p: 'One input $x$ whose true label is BUY. Five sampled decisions, scored with the decision matrix of Stage III alone:' },
          { table: {
            head: ['Output', 'Decision', '$R_i$', '$\\hat A_i$'],
            rows: [
              ['$y^{(1)}$', 'BUY', '+1.00', '+1.32'],
              ['$y^{(2)}$', 'STRONG BUY', '+0.75', '+1.09'],
              ['$y^{(3)}$', 'HOLD', '−1.00', '−0.50'],
              ['$y^{(4)}$', 'SELL', '−1.50', '−0.95'],
              ['$y^{(5)}$', 'no decision', '−1.50', '−0.95'],
            ],
          } },
        ],
        [
          { math: tex`\mathrm{mean}(R) = -0.45, \quad \mathrm{std}(R) = 1.10` },
          { math: tex`\hat A_1 = \frac{1.00 - (-0.45)}{1.10} = 1.32` },
          { ul: [
            'The two right-direction calls are pushed up, the others down.',
            'HOLD is pushed down less than SELL: it is a smaller mistake.',
            'If all five had the same reward, every $\\hat A_i$ would be 0: no signal from this group.',
          ] },
        ],
      ],
      source: 'Illustrative group; rewards from the decision matrix of Xiao et al., Trading-R1 (2025), Appendix',
    },
    {
      title: '10. Why Trading-R1 uses GRPO',
      cols: [
        [
          { h: 'Reason' },
          { ul: [
            'No value network: the baseline is the mean reward of the group.',
            'The authors report more stable training and lower memory use than PPO.',
            'The reward scores a whole thesis at the end, which is what a group comparison needs.',
          ] },
        ],
        [
          { h: 'Trade-off' },
          { ul: [
            'Each update needs $G$ complete outputs per input: expensive for long theses.',
            'Only differences within a group count: a group with equal rewards teaches nothing.',
          ] },
        ],
      ],
      source: 'Xiao et al., Trading-R1 (2025), Section 3',
    },
  ],
};
