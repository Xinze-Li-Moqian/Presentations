// Card: FutureX, a live benchmark of predictions (linked from Part 3).

const FUTUREX = 'Zeng et al., FutureX (2025), arXiv:2508.11987';

export default {
  kicker: 'Aside',
  kind: 'Dataset',
  label: 'FutureX: testing on the future itself',
  topics: ['llm-agents', 'backtesting'],
  short: 'A live benchmark that asks agents about events that have not happened yet, so that no answer can have been in their training data.',
  refs: ['futurex-2025'],
  pages: [
    {
      title: 'A live benchmark',
      cols: [
        [
          { p: 'Every question in FutureX is about an event whose outcome is not yet known. Agents answer on the start date; once the event resolves, about a week later, the system finds the outcome on the web and scores the answer, with no one in the loop.' },
          { p: 'No one knew the answer when the question was asked, so it cannot be in any training data: leakage is ruled out by construction.' },
        ],
        [
          { h: 'In the authors\' words' },
          { p: '"Probably the only methodologically sound way to evaluate future prediction capability is to do so prospectively, in a live, forward-looking pipeline."' },
          { h: 'Scale' },
          { ul: [
            'About 500 events a week, from 195 websites.',
            'Politics, economics, finance, crypto, sports, technology, weather, health, ...',
            'Four levels, from single choice to open-ended questions about volatile outcomes.',
          ] },
        ],
      ],
      source: `${FUTUREX}, Sections 1 and 3`,
    },
    {
      title: 'Two ways to keep the future out',
      blocks: [
        { table: {
          head: ['', 'FutureX: live', 'FinanceGym: point in time'],
          rows: [
            ['Questions', 'Events still to happen', 'Past events, each with a cutoff date'],
            ['Leakage', 'None: no one knows the answer yet', "Search stops at the cutoff; the model's memory does not"],
            ['Scored on', 'Whether the outcome is right', 'Rubric items of a research report'],
            ['Domain', 'Many: politics, economics, sports, ...', 'Finance'],
            ['Repeatable', 'No: a week later the answer is out', 'Yes, and at scale'],
          ],
        } },
      ],
      source: `${FUTUREX}; Xiao et al., FinanceHarness (2026), Section 3`,
    },
    {
      title: 'The price of each road',
      cols: [
        [
          { h: 'Live (FutureX)' },
          { ul: [
            'Slow: a score waits for the events to happen.',
            'Not repeatable: once a week has passed, its questions are no longer unknown, so later models cannot be tested on them.',
            'Hard to compare: each week brings other events of other difficulty.',
          ] },
        ],
        [
          { h: 'Point in time (FinanceGym)' },
          { ul: [
            'Repeatable, and can be run at scale.',
            'But it holds only if the model has not seen the period: its training cutoff must come before the test period.',
            'FinanceGym seals the search, not the memory: newer models may already know what happened.',
          ] },
        ],
      ],
      source: `${FUTUREX}, Section 1; Xiao et al., FinanceHarness (2026), Limitations`,
    },
  ],
};
