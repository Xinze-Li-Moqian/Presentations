// Card: the Fundamentals Analyst of TradingAgents: its tools in the release, the one it uses by default, what the
// paper ran, and the paper's report on Apple (linked from Part 1).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';
const RELEASE = 'TradingAgents release v0.1.0: agents/analysts/fundamentals_analyst.py, dataflows/interface.py';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'Fundamentals Analyst: tools and a report',
  topics: ['llm-agents', 'fundamental-analysis'],
  short: 'The Fundamentals Analyst of TradingAgents: its tools, the calls it made, and its report.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. Its tools in the release',
      blocks: [
        { table: {
          head: ['Tool', 'When', 'Fetches', 'The date'],
          rows: [
            ['`get_fundamentals_openai`', 'default', 'a web search by `gpt-4.1-mini` for discussions of the stock, listed as a table', 'asked for in the prompt'],
            ['`get_simfin_balance_sheet`, `_cashflow`, `_income_stmt`', '`online_tools` off', 'the latest statement, annual or quarterly, from saved SimFin data', 'enforced: published before the day'],
            ['`get_finnhub_company_insider_sentiment`', '`online_tools` off', 'monthly insider share purchase ratio (MSPR), past 30 days', 'enforced'],
            ['`get_finnhub_company_insider_transactions`', '`online_tools` off', 'insider buys and sells, past 30 days', 'enforced'],
          ],
        } },
      ],
      source: RELEASE,
    },
    {
      title: '2. The default tool, exactly',
      cols: [
        [
          { code: lines(
            'def get_fundamentals_openai(ticker, curr_date):',
            '    response = client.responses.create(',
            '        model="gpt-4.1-mini",',
            '        input=[{"role": "system", "content": [{"type": "input_text", "text":',
            '            f"Can you search Fundamental for discussions on {ticker}"',
            '            f" during of the month before {curr_date} to the month of"',
            '            f" {curr_date}. Make sure you only get the data posted during"',
            '            " that period. List as a table, with PE/PS/Cash flow/ etc"}]}],',
            '        tools=[{"type": "web_search_preview",',
            '                "search_context_size": "low"}],',
            '        temperature=1)',
          ) },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'It searches for discussions of the fundamentals: the numbers are what web pages say about the filings, read by another model.',
            'The month is a request to the search, not a filter.',
            'With `online_tools` off, the statements come from SimFin, dated: the safer choice for a backtest.',
          ] },
        ],
      ],
      grid: '1.25fr 1fr',
      source: `${RELEASE}, simplified`,
    },
    {
      title: '3. What the paper ran',
      cols: [
        [
          { code: lines(
            'get_finnhub_company_profile(ticker="AAPL")',
            'get_finnhub_company_financials_history(ticker="AAPL",',
            '    freq="quarterly", end_date="2024-11-19")',
            'get_finnhub_basic_company_financials(ticker="AAPL")',
            'get_finnhub_company_insider_sentiment(ticker="AAPL",',
            '    curr_date="2024-11-19")',
            'get_finnhub_company_insider_transactions(ticker="AAPL",',
            '    curr_date="2024-11-19")',
          ), lang: 'python' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'Finnhub throughout, with three tools the release does not have.',
            'Two calls take no date: the profile and the basic financials (52-week range, returns, margins, P/E). Unless they were saved as of that day, they give the values of the day they were run.',
          ] },
        ],
      ],
      grid: '1.2fr 1fr',
      source: PAPER,
    },
    {
      title: '4. A sample report: fundamentals_report',
      cols: [
        [
          { code: lines(
            '### Comprehensive Fundamental Analysis Report for Apple Inc. (AAPL)',
            '#### Company Profile         market cap ~ $3.55 trillion ...',
            '#### Financial Overview      52-week range $164.075 - $237.49 ...',
            '#### Profitability Metrics   gross margin 46.21%, ROE 164.59% ...',
            '#### Growth Metrics          EPS quarterly YoY -34% ...',
            '#### Liquidity and Solvency  current ratio 0.8673 ...',
            '#### Valuation Metrics       P/E 37.793, P/B 62.2048 ...',
            '#### Cash Flow and Dividends',
            '#### Insider Sentiment       predominantly negative (MSPR) ...',
            '#### Insider Transactions    sales by executives ...',
            '#### Analysis and Insights   strengths / weaknesses / valuation',
            '#### Investment Considerations',
            '#### Conclusion',
          ), lang: 'text' },
        ],
        [
          { h: 'The template' },
          { ul: [
            'The closest to a fixed template: the sections follow the tools, one per call.',
            'Numbers to 4 or 5 significant figures, as the tool gives them.',
            'It takes a view: "short-term bearish strategies might be considered", from insider sales.',
          ] },
        ],
      ],
      grid: '1.45fr 1fr',
      source: `${PAPER}; abridged`,
    },
  ],
};
