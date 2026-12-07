// Card: the two kinds of candidates of "From Hypotheses to Factors": the mechanical variants of a passed factor,
// and a hypothesis candidate with its five fields (linked from Talk 2: the stop on the candidates). The paper
// names the three variants and the five fields; the formulas of the variants and the example are written
// from them.

const lines = (...l) => l.join('\n');
const tex = String.raw;
const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'Two kinds of candidates',
  topics: ['llm-agents', 'factor-investing'],
  short: 'The two kinds of candidate a round of From Hypotheses to Factors tests: mechanical variants of passed factors, and hypotheses the agent writes in five fields.',
  refs: ['hypotheses-to-factors-2026'],
  pages: [
    {
      title: '1. Mechanical variants: does the signal survive a small change?',
      cols: [
        [
          { p: 'Take a factor $f$ that passed. Three variants, made without the agent:' },
          { table: {
            head: ['Variant', 'Score', 'Tests'],
            rows: [
              ['Lag by one day', '$s_{i,t-1}$', 'is the signal still there a day late?'],
              ['Short rolling mean', '$\\tfrac{1}{3}(s_{i,t} + s_{i,t-1} + s_{i,t-2})$', 'is it more than one day of noise?'],
              ['Cross-sectional [z-score](term:z-score)', '$(s_{i,t} - \\mu_t)/\\sigma_t$', 'does it depend on the scale of the score?'],
            ],
          } },
          { fold: 'Note', blocks: [{ p: 'The paper names the three; the window of the mean, here 3, is ours.' }] },
        ],
        [
          { h: 'Why' },
          { p: 'A real effect should not vanish when the signal is a day older or a little smoother. If the variants fail and only the original passes, the original was probably luck.' },
          { h: 'The danger' },
          { p: 'Alone, they only circle what was found first: many near-copies of one factor, all passing together. That is why the [good pool](card:hf-pools#2) is curated.' },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Sections 3.3 and 4.3`,
    },
    {
      title: '2. A hypothesis candidate: five fields',
      cols: [
        [
          { code: lines(
            'name:        smallcap_range_muted_volume',
            '',
            'hypothesis:  small tokens with a persistent intraday',
            '             range and muted volume shocks earn more',
            '             the next day',
            '',
            'rationale:   speculative attention is active but not',
            '             yet crowded',
            '',
            'type:        exploratory',
            '',
            'recipe:      rank( -0.6 * log1p(mcap)',
            '                   + 0.5 * mean(range, 10)',
            '                   - 0.2 * mean(volume_chg, 3) )',
          ), lang: 'text' },
        ],
        [
          { table: {
            head: ['Field', 'What it is for'],
            rows: [
              ['Hypothesis', 'a claim that can fail: a mechanism, and the returns it predicts'],
              ['Rationale', 'why expect it: earlier results in the trace, or how the market works'],
              ['Type', 'exploratory (a new mechanism) or exploiting (one already confirmed)'],
              ['Recipe', 'the claim as a [DSL](card:hf-dsl) formula the engine can run'],
            ],
          } },
          { p: 'Writing the claim apart from the formula lets a reader check that the recipe tests what the hypothesis says, and lets the agent learn about mechanisms, not only formulas.' },
        ],
      ],
      grid: '1fr 1.1fr',
      source: `${PAPER}, Sections 3.3 and 4.3; the example hypothesis is the paper's, the name and notation ours`,
    },
    {
      title: '3. Why a batch has both',
      blocks: [
        { table: {
          head: ['', 'Mechanical variants', 'Hypothesis candidates'],
          rows: [
            ['Made by', 'the engine, by rule', 'the agent, from the trace'],
            ['Moves', 'near what passed', 'anywhere the grammar can reach'],
            ['Good at', 'checking a finding is robust', 'finding new mechanisms'],
            ['Alone, it', 'over-exploits: near-duplicates', 'drifts: unconstrained exploration'],
          ],
        } },
        { p: 'Exploitation and exploration, as in a bandit: each round mixes local refinement with a broader search.' },
        { flag: 'The paper does not say how many candidates of each kind a round has, nor how many there were in all. And it has no run with only one kind, so the claim that the mix is better is not tested.' },
      ],
      source: `${PAPER}, Section 4.3; the remark is our reading`,
    },
  ],
};
