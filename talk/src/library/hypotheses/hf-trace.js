// Term: the experiment trace of "From Hypotheses to Factors" (its Sections 1 and 4; linked from Talk 2: the stop
// on one round), with one entry as an example. The paper lists the fields of an entry and prints none: the
// entry is ours, with the hypothesis and the recipe that the paper gives as its example (the stop on the recipe).

export default {
  kicker: 'From Hypotheses to Factors',
  kind: 'Walkthrough',
  label: 'Experiment trace',
  topics: ['llm-agents', 'factor-investing'],
  short: [
    'The log of the search: one entry for every factor that was tried, pass or fail.',
    'Entries are only added, never changed or removed. The agent reads the log at the start of each round, to decide what to try next.',
  ],
  example: [
    'hypothesis:      small coins with a wide daily range and quiet',
    '                 volume do better the next day',
    'rationale:       attention is there, but not yet crowded',
    'recipe:          rank(-0.6 log(1+mcap) + 0.5 MA10(range)',
    '                      - 0.2 MA3(Δvolume))',
    'metrics:         mean IC 0.03, t 8.3',
    'gate:            pass',
    'interpretation:  small, active coins work: try variants',
  ].join('\n'),
  source: 'One entry, as we picture it. The paper lists these fields and prints no entry; the hypothesis and the recipe are its example, the numbers and the interpretation are made up.',
  refs: ['hypotheses-to-factors-2026'],
  see: ['hf-round'],
};
