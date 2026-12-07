// Card: one search round of "From Hypotheses to Factors", step by step, and the entry each candidate leaves in
// the trace (linked from Talk 2: the stop on the round, and the stop on the agent). The paper prints no entry of
// its trace: the one on the second page is ours, written from the fields Sections 3 and 4 list, with the
// hypothesis the paper gives as its example.

const lines = (...l) => l.join('\n');
const PAPER = 'Huang et al., From Hypotheses to Factors (2026)';

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'One round, step by step',
  topics: ['llm-agents', 'factor-investing'],
  short: 'One search round of From Hypotheses to Factors: who does each step, and the entry each candidate leaves in the trace.',
  refs: ['hypotheses-to-factors-2026'],
  pages: [
    {
      title: '1. Who does what in a round',
      blocks: [
        { table: {
          head: ['Step', 'Who', 'What happens'],
          rows: [
            ['1', 'Agent', 'Reads the trace: which mechanisms were confirmed, which rejected, which came close to the gate.'],
            ['2', 'Engine + agent', 'A batch of candidates: [mechanical variants](card:hf-candidates) of the best factors, and [hypotheses](card:hf-candidates#2) the agent writes.'],
            ['3', 'Agent', 'Writes each candidate as a [recipe of the DSL](card:hf-dsl).'],
            ['4', 'Engine', '[Computes the scores and the metrics](card:hf-engine) on the training window, 2020–2022.'],
            ['5', 'Engine', 'Applies the [gate](card:hf-engine#4) and appends metrics and pass or fail to the log.'],
            ['6', 'Agent', 'Writes an interpretation of each result and a summary of the round; updates the [hold and good pools](card:hf-pools).'],
            ['7', 'Engine', 'Once the search stops: the [ridge combination and the portfolios](card:hf-portfolio), on validation and out of sample.'],
          ],
        } },
        { p: 'Steps 1 to 6 repeat; the paper runs five rounds. The agent decides only what to test next. The data, the metrics and the thresholds are in a configuration file it cannot change.' },
      ],
      source: `${PAPER}, Section 4.1`,
    },
    {
      title: '2. What one candidate leaves in the trace',
      cols: [
        [
          { code: lines(
            'name:           smallcap_range_muted_volume',
            'hypothesis:     small tokens with a persistent intraday range',
            '                and muted volume shocks outperform the next day',
            'rationale:      speculative attention is active but not yet crowded',
            'type:           exploratory',
            'recipe:         rank( -0.6 * log1p(mcap)',
            '                      + 0.5 * mean(range, 10)',
            '                      - 0.2 * mean(volume_chg, 3) )',
            '',
            'metrics:        IC_mean, IC_t, Sharpe_LS, coverage',
            'decision:       pass | fail',
            '',
            'interpretation: ...',
          ), lang: 'text' },
        ],
        [
          { h: 'Who writes each field' },
          { ul: [
            'The first five, before the test: the agent. These are the five fields every hypothesis candidate must have.',
            '`metrics` and `decision`: the engine, from the training window only.',
            '`interpretation`: the agent again, after reading the metrics.',
          ] },
          { h: 'Why keep the failures' },
          { p: 'The log is append-only. A failed recipe stays in it as negative evidence: in the next round the agent reads it as a mechanism that did not work, and the reader of the paper could count how many things were tried.' },
          { fold: 'Note', blocks: [{ p: 'The paper lists these fields but prints no entry of its trace. This one is ours, with the paper’s example hypothesis; the name and the notation of the recipe are ours.' }] },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}, Sections 3.2, 3.3 and 4.3; the entry is ours`,
    },
    {
      title: '3. What the agent sees at round k',
      blocks: [
        { math: String.raw`h_k = \{\,C_{1:k-1},\ M_{1:k-1},\ E_{1:k-1}\,\} \;\longrightarrow\; a_k = \{\,c_{k,1}, \ldots, c_{k,n_k}\,\} \;\longrightarrow\; m(c_{k,j})` },
        { table: {
          head: ['Symbol', 'In the trace'],
          rows: [
            ['$C_{1:k-1}$', 'every candidate of the earlier rounds: hypothesis, rationale, type, recipe'],
            ['$M_{1:k-1}$', 'their metrics, from the engine'],
            ['$E_{1:k-1}$', 'the interpretations, decisions and round summaries, in words'],
            ['$a_k$', 'the batch of round $k$: what the agent does'],
            ['$m(c_{k,j})$', 'mean [IC](term:ic), IC [$t$-statistic](term:t-statistic), [long-short](term:long-short) [Sharpe](term:sharpe), coverage: what comes back'],
          ],
        } },
        { p: 'Read as reinforcement learning: the trace is the state, a batch of candidates the action, the engine the environment. But nothing is trained. GPT-5.4 is the policy, and it learns only by reading the trace again.' },
      ],
      source: `${PAPER}, Section 3.2; the last paragraph is our reading`,
    },
  ],
};
