// Card: LoRA, low-rank adapters (linked from Part 2).

const tex = String.raw;

export default {
  kicker: 'Background',
  kind: 'Method',
  label: 'LoRA: low-rank adaptation',
  topics: ['llm-training'],
  short: 'Low-rank adaptation: fine-tune a large model by freezing its weights and learning a small low-rank change to them.',
  refs: ['lora-2021', 'trading-r1-2025'],
  see: ['sft'],
  pages: [
    {
      title: '1. Notation',
      blocks: [
        { p: 'Inside the network, one weight matrix at a time. (Here $u$ is the input of a layer, not the prompt $x$.)' },
        { table: {
          className: 'symbols',
          head: ['Symbol', 'Meaning'],
          rows: [
            ['$W_0 \\in \\mathbb{R}^{d \\times k}$', 'a pre-trained weight matrix, for example a projection in attention'],
            ['$u \\in \\mathbb{R}^{k}$, $h \\in \\mathbb{R}^{d}$', 'the input and the output of that layer: $h = W_0 u$'],
            ['$\\Delta W \\in \\mathbb{R}^{d \\times k}$', 'the change that fine-tuning makes to $W_0$'],
            ['$r \\ll \\min(d, k)$', 'the rank of the change'],
            ['$B \\in \\mathbb{R}^{d \\times r}$, $A \\in \\mathbb{R}^{r \\times k}$', 'two small matrices whose product is the change'],
            ['$\\alpha$', 'a constant that scales the change'],
          ],
        } },
      ],
      source: 'Notation of Hu et al., LoRA (2021)',
    },
    {
      title: '2. Freeze the weights, learn a low-rank change',
      cols: [
        [
          { math: tex`h = W_0\,u + \Delta W\,u = W_0\,u + \frac{\alpha}{r}\,B A\,u` },
          { ul: [
            '$W_0$ is frozen: no gradient, no optimizer state.',
            'Only $A$ and $B$ are trained.',
            'The product $BA$ has rank at most $r$.',
          ] },
        ],
        [
          { h: 'Start from no change' },
          { math: tex`A \sim \mathcal{N}(0, \sigma^2), \qquad B = 0 \quad\Rightarrow\quad \Delta W = BA = 0` },
          { p: 'At the first step the model is exactly the pre-trained one; the change grows from zero. These are the labels in Figure 3 of Trading-R1.' },
        ],
      ],
      source: 'Hu et al., LoRA (2021); Figure 3 of Xiao et al., Trading-R1 (2025)',
    },
    {
      title: '3. How much smaller',
      cols: [
        [
          { math: tex`\underbrace{d \times k}_{\text{full update}} \qquad\text{against}\qquad \underbrace{r\,(d + k)}_{\text{LoRA}}` },
          { table: {
            numeric: true,
            head: ['For $d = k = 4096$', 'Parameters', 'Share'],
            rows: [
              ['full $\\Delta W$', '16,777,216', '100%'],
              ['LoRA, $r = 64$', '524,288', '3.1%'],
              ['LoRA, $r = 16$', '131,072', '0.8%'],
              ['LoRA, $r = 8$', '65,536', '0.4%'],
            ],
          } },
        ],
        [
          { ul: [
            'Fewer trained parameters means less memory for gradients and optimizer states: the reason long inputs fit on fewer GPUs.',
            'After training, $W = W_0 + \\frac{\\alpha}{r} BA$ can be merged: the model runs as fast as before.',
            'One base model can keep several small adapters, for example one per stage.',
          ] },
        ],
      ],
      source: 'Illustrative sizes; Hu et al., LoRA (2021)',
    },
    {
      title: '4. Why it works, and what it costs',
      cols: [
        [
          { h: 'Why' },
          { p: 'Hu et al. find that the change fine-tuning needs has a low "intrinsic rank": a small $r$ recovers most of what full fine-tuning gives, on their tasks.' },
        ],
        [
          { h: 'Trade-off' },
          { ul: [
            'A rank-$r$ change cannot express everything a full update can; a large shift of behaviour may need a larger $r$ or full fine-tuning.',
            'The rank, $\\alpha$, and which matrices get adapters are choices to tune.',
          ] },
          { flag: 'Trading-R1 does not report its rank, its α, or which layers carry adapters, nor whether the RL stage also used LoRA.' },
        ],
      ],
      source: 'Hu et al., LoRA (2021); Xiao et al., Trading-R1 (2025), Sections 3 and 4',
    },
  ],
};
