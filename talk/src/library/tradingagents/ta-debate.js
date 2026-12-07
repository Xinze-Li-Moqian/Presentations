// Card: one round of the debate of TradingAgents, on the paper's example: what the Bull Researcher wrote about
// Apple, what the Bear Researcher answered, and the same facts read both ways (linked from Part 1, from the two
// researcher stops). The fundamentals report they argue from is the card ta-report.

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'A debate: Bull and Bear on Apple',
  topics: ['llm-agents'],
  short: 'One round of the TradingAgents debate on Apple: what the Bull said, what the Bear answered.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. The Bull speaks',
      cols: [
        [
          { code: lines(
            'Bull Researcher: Alright, let\'s dive into why Apple is a solid investment opportunity right now, despite some of the bearish concerns that have been raised.',
            '',
            'First off, let\'s talk about growth potential. Apple\'s expansion into ++the smart home market with a new AI-powered device++ is a significant move. ... This isn\'t just a new product; it\'s a strategic expansion that could drive significant revenue growth.',
            '',
            'Now, I know ==the bear argument might point to== challenges in China due to geopolitical tensions. But let\'s not forget that Apple has a history of navigating complex international markets successfully. ...',
            '',
            '==The bear argument might also highlight== insider sales as a red flag. However, ==insider sales can happen for a variety of reasons==, not necessarily because insiders believe the stock is overvalued. ...',
          ), lang: 'text' },
        ],
        [
          { h: 'Where it comes from' },
          { ul: [
            'The smart home device and China: `news_report`.',
            '[Insider sales](term:insider-transactions), and the margins it quotes further on: `fundamentals_report`.',
            'Later paragraphs use `sentiment_report` and `market_report` too: all four are in its prompt.',
          ] },
          { h: 'What to see' },
          { ul: [
            'It answers a bear who "might" object. In a first turn there is no bear argument yet, and the prompt still asks it to counter one.',
            'A conversational style: the prompt asks for that as well.',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; four of its eight paragraphs, shortened`,
    },
    {
      title: '2. The Bear answers',
      cols: [
        [
          { code: lines(
            'Bear Researcher: Alright, let\'s dive into why investing in Apple right now might be riskier than it seems, despite the bullish enthusiasm.',
            '',
            'Now, about the geopolitical tensions with China. ==The bullish view suggests== Apple can navigate these challenges due to brand loyalty and innovation. However, the reality is that geopolitical tensions can lead to sudden regulatory changes, tariffs, or even consumer boycotts ...',
            '',
            'Regarding financials, while Apple\'s profitability metrics are indeed strong, ++the high PE ratio++ is a red flag. It suggests that ==the stock is priced for perfection, leaving little room for error==. ... ==The bullish argument glosses over this== by attributing it to investor confidence ...',
            '',
            'Insider sales are another point of concern. ==While it\'s true that insiders sell for various reasons==, the pattern of significant sales by top executives could indicate a lack of confidence in the stock\'s current valuation. ...',
          ), lang: 'text' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'It has read the Bull: "the bullish view suggests", "the bullish argument glosses over". The turn of the Bull is in its prompt, as `current_response`.',
            'The same topics in the same order: growth, China, financials, insiders, liquidity, sentiment, conclusion.',
            'It concedes each fact, then turns it: "while it\'s true that ...".',
          ] },
          { p: 'With the default of one round the debate ends here. Both turns are kept as one text, the `history` of `investment_debate_state`, for the Research Manager.' },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; four of its eight paragraphs, shortened`,
    },
    {
      title: '3. The same facts, read both ways',
      blocks: [
        { table: {
          head: ['Fact', 'Bull', 'Bear', 'From'],
          rows: [
            ['A smart home device', '"a strategic expansion that could drive significant revenue growth"', 'a late entry against Amazon and Google: "an uphill battle"', '`news_report`'],
            ['Tension with China', 'Apple has handled hard markets before; loyal customers are a buffer', 'tariffs, new rules or boycotts could hit supply and sales', '`news_report`'],
            ['A high [P/E](term:pe-ratio)', 'usual for a company with strong growth prospects', '"priced for perfection, leaving little room for error"', '`fundamentals_report`'],
            ['[Insider](term:insider-transactions) sales', '"can happen for a variety of reasons"', 'a pattern among top executives', '`fundamentals_report`'],
            ['[Current ratio](term:current-ratio) below 1', 'the cash flow is strong', 'a problem if conditions worsen', '`fundamentals_report`'],
            ['Sentiment', '"predominantly positive"', '"mixed, with notable negative sentiment days"', '`sentiment_report`'],
          ],
        } },
        { p: 'Both argue from the same four reports: what differs is the reading. Choosing between the two readings is left to the Research Manager.' },
      ],
      source: `${PAPER}; the words in quotation marks are the agents', the rest is our summary`,
    },
  ],
};
