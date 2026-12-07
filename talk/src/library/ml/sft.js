// Card: supervised fine-tuning, from notation to what Trading-R1 does (linked from Part 2).

const tex = String.raw;

export default {
  kicker: 'Background',
  kind: 'Method',
  label: 'Supervised fine-tuning',
  topics: ['llm-training'],
  short: 'Supervised fine-tuning: training a pretrained language model to predict, token by token, the answers of a set of examples.',
  see: ['lora', 'grpo'],
  pages: [
    {
      title: '1. Notation',
      blocks: [
        { table: {
          className: 'symbols',
          head: ['Symbol', 'Meaning'],
          rows: [
            ['$\\mathcal{D}_{\\text{SFT}} = \\{(x^{(n)}, y^{(n)})\\}_{n=1}^{N}$', '$N$ training pairs: an input and the output to imitate (in Trading-R1, a distilled thesis)'],
            ['$x$', 'an input: the prompt, here sampled market data'],
            ['$y = (y_1, \\ldots, y_{|y|})$', 'the target output, a sequence of $|y|$ tokens'],
            ['$y_{<t}$', 'the target tokens before position $t$'],
            ['$\\mathcal{V}$', 'the vocabulary: every token the model can write'],
            ['$\\pi_\\theta(v \\mid x, y_{<t})$', 'the probability the model gives to token $v \\in \\mathcal{V}$ at position $t$'],
          ],
        } },
        { math: tex`\pi_\theta(y \mid x) = \prod_{t=1}^{|y|} \pi_\theta(y_t \mid x, y_{<t})` },
      ],
      source: 'Notation of this card, the same as the GRPO card',
    },
    {
      title: '2. The objective: predict the next token of the target',
      cols: [
        [
          { math: tex`\mathcal{L}_{\text{SFT}}(\theta) = -\,\mathbb{E}_{(x, y) \sim \mathcal{D}_{\text{SFT}}}\Big[\frac{1}{|y|}\sum_{t=1}^{|y|} \log \pi_\theta(y_t \mid x, y_{<t})\Big]` },
          { p: 'Minimizing it maximizes the likelihood of the targets. At each position it is the cross-entropy between the model\'s distribution over $\\mathcal{V}$ and the one-hot target $y_t$.' },
        ],
        [
          { h: 'Teacher forcing' },
          { p: 'Every position is conditioned on the target prefix $y_{<t}$, not on what the model itself would have written, so all $|y|$ positions are trained in one pass.' },
          { h: 'Only the answer counts' },
          { p: 'The loss is summed over the tokens of $y$; the tokens of $x$ (system prompt and market data) are masked out.' },
        ],
      ],
      source: 'Standard maximum-likelihood fine-tuning',
    },
    {
      title: '3. One token, before and after',
      cols: [
        [
          { p: 'The target thesis ends with "DECISION: BUY". At the position of BUY, the loss is $-\\log \\pi_\\theta(\\text{BUY} \\mid x, y_{<t})$:' },
          { table: {
            head: ['', '$\\pi_\\theta(\\text{BUY} \\mid x, y_{<t})$', 'loss'],
            rows: [
              ['before training', '0.20', '$-\\log 0.20 = 1.61$'],
              ['after training', '0.90', '$-\\log 0.90 = 0.11$'],
            ],
          } },
        ],
        [
          { ul: [
            'The gradient raises the probability of the target token and lowers every other token of $\\mathcal{V}$ at that position.',
            'Every token of the thesis gives such a signal: thousands per example, against one number per output in RL.',
            'The model learns whatever the targets contain, mistakes included.',
          ] },
        ],
      ],
      source: 'Illustrative probabilities',
    },
    {
      title: '4. SFT and RL, side by side',
      blocks: [
        { math: tex`\nabla_\theta \mathcal{L}_{\text{SFT}} = -\,\mathbb{E}_{(x, y) \sim \mathcal{D}_{\text{SFT}}}\big[\nabla_\theta \log \pi_\theta(y \mid x)\big] \qquad \nabla_\theta J_{\text{RL}} = \mathbb{E}_{x,\; y \sim \pi_\theta}\big[R(x, y)\,\nabla_\theta \log \pi_\theta(y \mid x)\big]` },
        { p: 'The same direction, $\\nabla_\\theta \\log \\pi_\\theta(y \\mid x)$: SFT pushes up a given target with weight 1; RL pushes up the model\'s own samples, weighted by their reward.' },
        { table: {
          head: ['', 'SFT', 'RL (GRPO)'],
          rows: [
            ['Needs', 'a target output for every input', 'a reward for any output'],
            ['Signal', 'one per token of the target', 'one per sampled output'],
            ['Beyond its data', 'no: it imitates its targets', 'yes, wherever the reward is right'],
            ['Role in Trading-R1', 'warm start of each stage', 'refines what SFT set up'],
          ],
        } },
      ],
      source: 'Comparison of the two objectives; roles from Xiao et al., Trading-R1 (2025), Section 3',
    },
    {
      title: '5. SFT in Trading-R1',
      cols: [
        [
          { ul: [
            'Targets: theses made by reverse reasoning distillation, each paired with the market data it was written from.',
            'One SFT warm start per stage, with targets made for that stage: structure, then claims, then decisions.',
            'Backbone: Qwen3-4B, already tuned for reasoning.',
            'Inputs of 20 to 30 thousand tokens; theses of 6 to 8 thousand.',
            'Trained with [LoRA](card:lora) on one server of 8 H100 GPUs.',
          ] },
        ],
        [
          { h: 'Why a warm start' },
          { p: 'Without it, the authors report that models overfit to superficial heuristics, forget the structure of earlier stages, and write brittle theses.' },
          { flag: 'The paper gives no loss, learning rate, or number of epochs for SFT.' },
        ],
      ],
      source: 'Xiao et al., Trading-R1 (2025), Sections 3 and 4',
    },
  ],
};
