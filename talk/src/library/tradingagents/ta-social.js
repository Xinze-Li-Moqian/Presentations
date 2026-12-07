// Card: the Social Media Analyst of TradingAgents: its tools in the release, the one it uses by default, what the
// paper ran, and the paper's report on Apple (linked from Part 1).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';
const RELEASE = 'TradingAgents release v0.1.0: agents/analysts/social_media_analyst.py, dataflows/interface.py';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'Social Media Analyst: tools and a report',
  topics: ['llm-agents'],
  short: 'The Social Media Analyst of TradingAgents: its tools, the calls it made, and its report.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. Its tools in the release',
      blocks: [
        { table: {
          head: ['Tool', 'When', 'Fetches', 'The date window'],
          rows: [
            ['`get_stock_news_openai`', '`online_tools` on (the default)', 'a web search by `gpt-4.1-mini` for posts on the stock', 'asked for in the prompt'],
            ['`get_reddit_stock_info`', '`online_tools` off', 'up to 5 posts a day on the company, from saved Reddit data', 'enforced: day by day, the past 7 days'],
          ],
        } },
        { p: 'Figure 1 of the paper shows X, Reddit and EODHD. In the release, the default is one web search; Reddit only with saved data. X is in neither.' },
      ],
      source: RELEASE,
    },
    {
      title: '2. The default tool, exactly',
      cols: [
        [
          { code: lines(
            'def get_stock_news_openai(ticker, curr_date):',
            '    response = client.responses.create(',
            '        model="gpt-4.1-mini",',
            '        input=[{"role": "system", "content": [{"type": "input_text", "text":',
            '            f"Can you search Social Media for {ticker} on TSLA"',
            '            f" from 7 days before {curr_date} to {curr_date}?"',
            '            " Make sure you only get the data posted during that period."}]}],',
            '        tools=[{"type": "web_search_preview",',
            '                "search_context_size": "low"}],',
            '        temperature=1)',
            '    return response.output[1].content[0].text',
          ) },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'The prompt names TSLA whatever the stock: for Apple it asks for posts "for AAPL on TSLA".',
            'The 7-day window is a request to the search. Nothing checks the dates of what comes back, so a backtest can read posts written after the trading day.',
            'The analyst reads the answer of another model: a summary of a search, not the posts.',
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
          { p: 'The trace in the appendix has two tool calls; the second is not in the release:' },
          { code: lines(
            'get_reddit_stock_info(query="Apple Inc",',
            '    start_date="2024-11-12", end_date="2024-11-19")',
            '    # searched r/wallstreetbets, r/stocks, r/investing,',
            '    # r/SecurityAnalysis, r/Finance, r/Economics',
            'get_EODHD_sentiment(symbol="AAPL", curr_date="2024-11-19")',
          ), lang: 'python' },
        ],
        [
          { h: 'What came back' },
          { ul: [
            'Reddit: no posts on Apple that week. The report says so.',
            'EODHD: one sentiment score a day, each from a count of 1 to 5 items.',
            'So the "social media" report rests on a few scored news items, not on social media.',
          ] },
        ],
      ],
      grid: '1.2fr 1fr',
      source: PAPER,
    },
    {
      title: '4. A sample report: sentiment_report',
      cols: [
        [
          { code: lines(
            '### Comprehensive Analysis of Apple Inc. (AAPL) Social Media',
            '### and Sentiment Trends (November 12 - November 19, 2024)',
            '',
            '#### Social Media Insights',
            'Upon reviewing the Reddit data ... there were no significant',
            'posts or discussions captured in the dataset. ...',
            '',
            '#### Sentiment Analysis',
            '1. Positive Sentiment Peaks:',
            '   - November 15, 2024: ... normalized score of 0.5445 ...',
            '3. Negative Sentiment:',
            '   - November 12, 2024: ... score of -0.201 ...',
            '',
            '#### Implications for Traders and Investors',
            '- Overall Trend: ... predominantly positive ...',
          ), lang: 'text' },
        ],
        [
          { h: 'The template' },
          { ul: [
            'Markdown, in sections: what was found, the data day by day, what it means for a trader.',
            'Numbers are copied from the tool output; the reading of them is the model\'s.',
            'The 0.5445 of November 15, its strongest day, rests on a count of 2.',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; abridged`,
    },
  ],
};
