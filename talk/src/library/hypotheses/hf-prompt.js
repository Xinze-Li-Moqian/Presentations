// Term: the prompt of the agent of "From Hypotheses to Factors" (linked from Talk 2: the stop on the agent and the
// trace). The paper says one sentence about it and does not print it. The example is a prompt written by us from
// what the paper says the agent does: the steps of a round (Section 4.1), the five fields of a candidate (4.3),
// the inputs and operators of the DSL (4.2), and what the agent cannot change (4.1).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'The prompt of the agent',
  topics: ['llm-agents', 'factor-investing'],
  short: [
    '**The paper does not print its prompt.** It only says that the prompt makes the agent an autonomous quantitative researcher, working under the DSL and the engine.',
    'An example of such a prompt, written by us from Section 4 of the paper:',
  ],
  example: [
    'You are an autonomous quantitative researcher. You search for',
    'factors that predict the returns of cryptocurrencies.',
    '',
    'EACH ROUND',
    '1. Read the trace: which ideas were confirmed, which rejected,',
    '   which came close to the gate.',
    '2. Propose new candidates, each with a name, a hypothesis that',
    '   can be proven wrong, a rationale, a type (exploratory, or',
    '   building on a confirmed idea), and a recipe.',
    '3. When the results are back, write what you make of them.',
    '',
    'RULES',
    '- A recipe uses only these inputs and operators, and at least',
    '  one operator over time or one nonlinear one:',
    '    inputs     open, high, low, close, volume, mcap, return, ...',
    '    operators  rank, zscore, lag, mean, std, diff, pct_change,',
    '               log, abs, clip, weighted sum',
    '- You cannot change the data, the metrics or the thresholds.',
    '- A failed candidate stays in the trace. Learn from it.',
  ].join('\n'),
  source: 'Written by us from Section 4 of the paper: the steps of a round, the five fields of a candidate, the inputs and operators of the DSL, and what the agent cannot change. It is not the prompt of the authors.',
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-trace'],
};
