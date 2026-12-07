// Card: which language models TradingAgents uses: the two kinds the paper names, which call uses which model in
// the release, and why the choice matters for a backtest (linked from Part 1: from the box "OpenAI o1 Deep
// Thinking" of Figure 1, and from the two stops on the judges).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024)';
const RELEASE = 'TradingAgents release v0.1.0';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'Which models it uses',
  topics: ['llm-agents'],
  short: 'Which language models TradingAgents uses: a quick-thinking one for most agents, a deep-thinking one for two.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. In the paper: two kinds of model',
      cols: [
        [
          { table: {
            head: ['Kind', 'Models named', 'Meant for'],
            rows: [
              ['Quick-thinking', '`gpt-4o-mini`, `gpt-4o`', 'fast, shallow work: summaries, fetching data, turning tables into text'],
              ['Deep-thinking', '`o1-preview`', 'reasoning: decisions, reports argued from evidence, analysis'],
            ],
          } },
          { p: 'The box of Figure 1, "OpenAI o1 Deep Thinking", is the second kind: a model that reasons for many steps before it answers, at a higher price and a longer wait.' },
        ],
        [
          { h: 'Who uses which, in the paper' },
          { ul: [
            'Analysts, researchers and traders: deep-thinking models.',
            'Fetching data from tools and APIs: quick-thinking models.',
            'The experiments ran on `o1-preview` and `gpt-4o`.',
          ] },
          { h: 'Why two' },
          { p: 'Cost. One decision takes 11 model calls and more than 20 tool calls; this is why the backtest is three months long.' },
        ],
      ],
      grid: '1.3fr 1fr',
      source: `${PAPER}, Section 3 (Backbone LLMs) and the footnote of Section 5; the README of the code for the models of the experiments`,
    },
    {
      title: '2. In the release: which call uses which model',
      cols: [
        [
          { table: {
            className: 'symbols',
            head: ['Call', 'Model', 'By default'],
            rows: [
              ['Research Manager, Risk Judge', '`deep_think_llm`', '`o4-mini`'],
              ['The four analysts, Bull, Bear, Trader, Risky, Safe, Neutral', '`quick_think_llm`', '`gpt-4o-mini`'],
              ['After the graph: the one word BUY, SELL or HOLD; the lessons for the memory', '`quick_think_llm`', '`gpt-4o-mini`'],
              ['Inside the web-search tools of three analysts', 'fixed in the code', '`gpt-4.1-mini`'],
              ['Looking up the memory', 'an embedding model', '`text-embedding-ada-002`'],
            ],
          } },
        ],
        [
          { code: lines(
            '# default_config.py',
            '"deep_think_llm": "o4-mini",',
            '"quick_think_llm": "gpt-4o-mini",',
          ) },
          { ul: [
            'Two settings choose the model of all twelve agents; any other model can be put in.',
            'Only the two judges reason deeply: the nodes that read a debate and decide.',
          ] },
          { flag: 'The paper gives deep-thinking models to analysts, researchers and traders. In the release ten of the twelve agents use the quick one.' },
        ],
      ],
      grid: '1.5fr 1fr',
      source: `${RELEASE}: default_config.py, graph/setup.py, graph/trading_graph.py, dataflows/interface.py, agents/utils/memory.py`,
    },
    {
      title: '3. Why the choice matters for a backtest',
      cols: [
        [
          { table: {
            head: ['Model', 'Knows the world until', 'The backtest: January to March 2024'],
            rows: [
              ['`gpt-4o`, `gpt-4o-mini`, `o1-preview` (the paper)', 'October 2023', 'after what the model knows'],
              ['`gpt-4.1-mini` (the web-search tools of the release)', 'June 2024', 'inside what the model knows'],
            ],
          } },
          { p: 'A model cannot have read the news of months that come after its [knowledge cutoff](term:knowledge-cutoff). With the models of the paper, the three months of the backtest are such months.' },
        ],
        [
          { ul: [
            'This is a strength of the paper: its models could not have memorized how the three stocks moved.',
            'It holds for those models only. The same backtest run today with the defaults of the release would use models trained after the test months.',
            'A cutoff protects the weights, not the tools: a web search can still bring back pages written later.',
          ] },
          { p: 'Part 3 comes back to the tools: in FinanceHarness an agent can search only documents published before the cutoff date of its question.' },
        ],
      ],
      grid: '1.3fr 1fr',
      source: `Knowledge cutoffs from the model documentation of OpenAI; the backtest is that of ${PAPER}`,
    },
  ],
};
