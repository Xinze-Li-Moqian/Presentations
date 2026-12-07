// Card: the Market Analyst of TradingAgents: its tools, what the paper ran, and the paper's report on Apple
// (linked from Part 1).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';
const RELEASE = 'TradingAgents release v0.1.0: agents/analysts/market_analyst.py, dataflows/interface.py';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'Market Analyst: tools and a report',
  topics: ['llm-agents', 'technical-analysis'],
  short: 'The Market Analyst of TradingAgents: the tools the code gives it, the calls it made in the paper, and the report it wrote.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. Its tools in the release',
      blocks: [
        { table: {
          head: ['Tool', 'When', 'Fetches', 'The date window'],
          rows: [
            ['`get_YFin_data_online`', 'default', 'daily prices and volume from Yahoo Finance', 'enforced: a date range'],
            ['`get_stockstats_indicators_report_online`', 'default', 'one technical indicator (RSI, MACD, ...), computed from those prices', 'enforced'],
            ['`get_YFin_data`, `get_stockstats_indicators_report`', '`online_tools` off', 'the same, from saved data', 'enforced'],
          ],
        } },
        { p: 'Prices have dates, so the window holds online and off: the Market Analyst is the one analyst whose default tools cannot see past the trading day.' },
      ],
      source: RELEASE,
    },
    {
      title: '2. What the paper ran',
      cols: [
        [
          { code: lines(
            'get_YFin_data(symbol="AAPL", curr_date="2024-11-19")',
            '# then it picks 8 indicators and asks for each:',
            'for indicator in ["rsi", "adx", "boll", "macd",',
            '                  "vwma", "atr", "supertrend", "cci"]:',
            '    get_stockstats_indicators_report(symbol="AAPL",',
            '        indicator=indicator, curr_date="2024-11-19")',
          ), lang: 'python' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'Two rounds of the ReAct loop: prices first, then the indicators it chose after reading them.',
            'Eight calls in one turn: the model can ask for several tools at once.',
          ] },
        ],
      ],
      grid: '1.2fr 1fr',
      source: `${PAPER}; the eight calls written as a loop`,
    },
    {
      title: '3. A sample report: market_report',
      cols: [
        [
          { code: lines(
            'Based on the analysis of AAPL\'s recent market data and selected',
            'technical indicators, here is a detailed and nuanced report ...',
            '',
            '### Momentum Indicators    RSI ... reached 100 and 89.85 ...',
            '### Trend Indicators       ADX ... Supertrend ...',
            '### Volatility Indicators  Bollinger Bands ... ATR ...',
            '### Volume Indicators      VR (Volume Variation Index) ...',
            '### Price Action and Support/Resistance   CCI ...',
            '### Moving Averages        MACD ...',
            '### Summary and Insights',
            'Traders should be cautious of potential price corrections ...',
          ), lang: 'text' },
        ],
        [
          { h: 'The template' },
          { ul: [
            'One section per kind of indicator, then a summary for the trader.',
            'It reports VR, which it never asked for, and leaves out VWMA, which it did: check a report against its tool calls.',
          ] },
        ],
      ],
      grid: '1.4fr 1fr',
      source: `${PAPER}; abridged`,
    },
  ],
};
