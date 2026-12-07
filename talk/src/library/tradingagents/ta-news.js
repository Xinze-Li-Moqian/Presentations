// Card: the News Analyst of TradingAgents: its tools in the release, the one it uses by default, what the paper
// ran, and the paper's report on Apple (linked from Part 1).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';
const RELEASE = 'TradingAgents release v0.1.0: agents/analysts/news_analyst.py, dataflows/interface.py';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'News Analyst: tools and a report',
  topics: ['llm-agents'],
  short: 'The News Analyst of TradingAgents: its tools, the calls it made, and its report.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. Its tools in the release',
      blocks: [
        { table: {
          head: ['Tool', 'When', 'Fetches', 'The date window'],
          rows: [
            ['`get_global_news_openai`', 'default', 'a web search by `gpt-4.1-mini` for macro news', 'asked for in the prompt'],
            ['`get_google_news`', 'always', 'Google News results for a query the model writes', 'enforced by the search filter'],
            ['`get_finnhub_news`', '`online_tools` off', 'headlines and summaries on one ticker, saved from Finnhub', 'enforced'],
            ['`get_reddit_news`', '`online_tools` off', 'up to 5 top posts a day from saved Reddit news', 'enforced'],
          ],
        } },
        { p: 'The prompt of the analyst says to "look at news from EODHD, and finnhub": by default it has neither. Figure 1 shows Bloomberg and Reuters; they reach it only if a search returns them.' },
      ],
      source: RELEASE,
    },
    {
      title: '2. The default tool, exactly',
      cols: [
        [
          { code: lines(
            'def get_global_news_openai(curr_date):',
            '    response = client.responses.create(',
            '        model="gpt-4.1-mini",',
            '        input=[{"role": "system", "content": [{"type": "input_text", "text":',
            '            f"Can you search global or macroeconomics news"',
            '            f" from 7 days before {curr_date} to {curr_date}"',
            '            " that would be informative for trading purposes?"',
            '            " Make sure you only get the data posted during that period."}]}],',
            '        tools=[{"type": "web_search_preview",',
            '                "search_context_size": "low"}],',
            '        temperature=1)',
          ) },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'No stock in the prompt: this tool is for the world, not the company.',
            'As for the social tool, the window is a request. A search today for "the week of 2024-11-19" can bring back what happened after it.',
            '`get_google_news` does pass the dates to Google as a filter.',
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
            'get_EODHD_news(start_date="2024-11-12", end_date="2024-11-19")',
            'get_finnhub_news(ticker="AAPL",  ...same dates)',
            'get_finnhub_news(ticker="TSM",   ...)',
            'get_finnhub_news(ticker="GOOGL", ...)',
            'get_finnhub_news(ticker="AMZN",  ...)',
          ), lang: 'python' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'EODHD and Finnhub, as the prompt says: the paper ran tools that the release does not have.',
            'The model chose the other tickers itself: a supplier (TSM) and two peers.',
          ] },
        ],
      ],
      grid: '1.3fr 1fr',
      source: PAPER,
    },
    {
      title: '4. A sample report: news_report',
      cols: [
        [
          { code: lines(
            'Based on the recent news from EODHD and Finnhub, here is a',
            'comprehensive report on the current state of the world ...',
            '',
            '### Global Economic and Political Environment',
            '1. US-China Relations and Trade: ...',
            '3. Inflation and Federal Reserve Policy: The October CPI',
            '   inflation report showed a rise to 2.6% ...',
            '',
            '### Sector-Specific Insights',
            '1. Technology and AI:  - Apple ...  - Google ...  - Amazon ...',
            '2. Semiconductors:     - TSMC ...',
            '',
            '### Market Sentiment and Investor Behavior',
            '### Conclusion',
          ), lang: 'text' },
        ],
        [
          { h: 'The template' },
          { ul: [
            'From the world to the sector to the stock, then a conclusion.',
            'Apple is one bullet among peers: this report is the macro view, the Social Media Analyst covers the company news.',
            'The prompt asks for a Markdown table at the end; this report has none.',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; abridged`,
    },
  ],
};
