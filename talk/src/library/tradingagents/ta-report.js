// Card: what a "structured report" of TradingAgents is, shown on one example: the fundamentals report on Apple from
// the paper's appendix, the code that stores it, the debate that quotes it, and who reads which field (linked
// from Part 1, from the stop on communication). The terms of finance in it explain themselves (src/library/).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';
const RELEASE = 'TradingAgents release v0.1.0';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'What a structured report looks like',
  topics: ['llm-agents'],
  short: 'What a structured report of TradingAgents is: a named field of the shared state, and who reads it.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. A report is a named field of the state',
      cols: [
        [
          { h: 'Written once' },
          { code: lines(
            '# the last lines of the Fundamentals Analyst',
            'result = chain.invoke(state["messages"])',
            'return {',
            '    "messages": [result],',
            '    "fundamentals_report": result.content,',
            '}',
          ) },
          { h: 'Read by name' },
          { code: lines(
            '# the first lines of the Bull Researcher',
            'fundamentals_report = state["fundamentals_report"]',
            'prompt = f"""You are a Bull Analyst ...',
            'Company fundamentals report: {fundamentals_report}',
            '..."""',
          ) },
        ],
        [
          { ul: [
            'The report is the last answer of the analyst, kept in the [shared state](term:shared-state) under a fixed name.',
            'A later agent takes it by that name and puts it into its own prompt. It never sees the messages of the analyst: those are deleted.',
            '"Structured" is the name and the place. The content is text in Markdown, as the model wrote it.',
          ] },
          { flag: 'Nothing checks the content: there is no schema, and no field for a number. The prompt asks for a table at the end, and the model may leave it out.' },
        ],
      ],
      grid: '1.15fr 1fr',
      source: `${RELEASE}: agents/analysts/fundamentals_analyst.py, agents/researchers/bull_researcher.py; shortened`,
    },
    {
      title: '2. An example: fundamentals_report on Apple',
      cols: [
        [
          { code: lines(
            '### Comprehensive Fundamental Analysis Report for Apple Inc. (AAPL)',
            '#### Profitability Metrics',
            '- **Gross Margin**: ++46.21%++',
            '- **Net Profit Margin**: ++23.97%++',
            '- **Return on Equity (ROE)**: 164.59%',
            '#### Liquidity and Solvency',
            '- **Current Ratio**: 0.8673',
            '- **Total Debt to Equity**: 1.8723',
            '#### Valuation Metrics',
            '- **P/E Ratio**: 37.793',
            '#### Insider Sentiment',
            'The insider sentiment for 2024 shows a predominantly negative trend, with several months exhibiting the most negative Monthly Share Purchase Ratio (MSPR) possible. ...',
            '#### Analysis and Insights',
            '- **Weaknesses**: ==Liquidity constraints and high leverage== pose potential risks ...',
            '- **Valuation**: The stock is trading at a premium ... ==caution is advised due to potential overvaluation==.',
          ), lang: 'text' },
        ],
        [
          { h: 'Reading it' },
          { ul: [
            'Profit: a high [gross margin](term:gross-margin) and [net margin](term:net-margin); the [ROE](term:roe) is above 100% because the equity is small.',
            'Safety: a [current ratio](term:current-ratio) below 1 and [debt](term:debt-to-equity) of almost twice the equity.',
            'Price: a [P/E](term:pe-ratio) near 38, which the report itself calls a premium.',
            'Insiders: [executives](term:insider-transactions) sold, and the [MSPR](term:mspr) is negative.',
          ] },
          { h: 'Its shape' },
          { p: 'Headings, then numbers as bullets, then the analyst\'s own judgement. Twelve sections in all; five are shown.' },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; five of its twelve sections, shortened`,
    },
    {
      title: '3. The same numbers, in the debate',
      cols: [
        [
          { code: lines(
            'Bull Researcher: Alright, let\'s dive into why Apple is a solid investment opportunity right now, despite some of the bearish concerns that have been raised. ...',
            '',
            'Speaking of financials, Apple\'s profitability metrics are outstanding. With ++a gross margin of 46.21% and a net profit margin of 23.97%++, Apple is operating at a level of efficiency that most companies can only dream of. ==Yes, the P/E ratio is high, but== that\'s often the case with companies that have strong growth prospects ...',
            '',
            '==Let\'s address the liquidity and leverage concerns==. While Apple\'s current and quick ratios are below 1, indicating potential liquidity constraints, it\'s important to remember that Apple generates substantial cash flow. ...',
          ), lang: 'text' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'The margins arrive exact: 46.21% and 23.97%, as in the report. No chat history stood between the analyst and the researcher.',
            'The warnings of the report (price, liquidity, insiders) are what the Bull argues against.',
            'This is the free-form part. Each turn is added to one text, `investment_debate_state["history"]`, with the name of its speaker in front.',
          ] },
          { p: 'The Research Manager reads that text and writes the next report: `investment_plan`.' },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; three of its eight paragraphs, shortened`,
    },
    {
      title: '4. Who reads which field',
      blocks: [
        { table: {
          className: 'symbols',
          head: ['Agent', 'Puts into its prompt', 'Writes'],
          rows: [
            ['An analyst', 'its own messages: the ticker, the date, its tool results', 'its report: `market_report`, `sentiment_report`, `news_report`, `fundamentals_report`'],
            ['Bull, Bear', 'the four reports, the debate so far', 'a turn of `investment_debate_state`'],
            ['Research Manager', 'the debate', '`investment_plan`'],
            ['Trader', '`investment_plan`', '`trader_investment_plan`'],
            ['Risky, Safe, Neutral', 'the four reports, `trader_investment_plan`, the discussion so far', 'a turn of `risk_debate_state`'],
            ['Risk Judge', 'the discussion, `investment_plan`', '`final_trade_decision`'],
          ],
        } },
        { p: 'The five agents with a memory also use the four reports to look up lessons from similar past situations.' },
        { flag: 'In v0.1.0 the Risk Judge is given investment_plan, the plan of the Research Manager, under the name "the trader\'s plan". The proposal of the Trader reaches it only through the discussion.' },
      ],
      source: `${RELEASE}: the first lines of each agent in agents/`,
    },
  ],
};
