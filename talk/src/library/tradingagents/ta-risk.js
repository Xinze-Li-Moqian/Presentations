// Card: the risk management team of TradingAgents on the paper's example, one page for each unit of Figure 5:
// what Risky, Safe and Neutral wrote about Apple (in the order they speak), the "report" that goes to the manager,
// and what the manager wrote (linked from Part 1: from the stop on the risk team, and from the boxes of Figure 5).

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024), Appendix, Apple (AAPL) on 2024-11-19';
const RELEASE = 'TradingAgents release v0.1.0';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'The risk team on Apple',
  topics: ['llm-agents'],
  short: 'What each member of the TradingAgents risk team wrote about Apple, and what the manager decided.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. Risky speaks first',
      cols: [
        [
          { code: lines(
            'Risky Analyst: Let\'s dive into why a high-reward, high-risk approach with Apple Inc. (AAPL) is the optimal strategy right now ...',
            '',
            'First, let\'s address ==the conservative analyst\'s likely concerns== about the potential for price corrections due to overbought conditions and high valuation. While it\'s true that the RSI and CCI indicate overbought conditions, ==these are signs of strong upward momentum==. ...',
            '',
            'From a fundamental standpoint, Apple\'s strong profitability metrics, such as ++a 46.21% gross margin and a 164.59% ROE++, highlight its ability to generate significant returns. ...',
            '',
            'In conclusion, while there are risks associated with investing in Apple at this juncture, ==the potential rewards far outweigh them==. ...',
          ), lang: 'text' },
        ],
        [
          { h: 'Its goal' },
          { p: 'To make the case for the high-reward, high-risk side of the Trader\'s proposal.' },
          { h: 'What to see' },
          { ul: [
            'It speaks first, so it answers the "likely concerns" of the other two before they have spoken.',
            'An [RSI](term:rsi) that says overbought is read as momentum.',
            'The [gross margin](term:gross-margin) of 46.21% and the [ROE](term:roe) come from `fundamentals_report`, exact once more: the four reports are in its prompt.',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; four of its six paragraphs, shortened`,
    },
    {
      title: '2. Safe answers Risky',
      cols: [
        [
          { code: lines(
            'Safe Analyst: Let\'s take a closer look at the arguments presented by the Risky Analyst and why a conservative approach is more prudent in this situation.',
            '',
            'Firstly, ==the Risky Analyst highlights== the overbought conditions indicated by the RSI and CCI as signs of strong upward momentum. However, these indicators also suggest that the stock is potentially overvalued and ==ripe for a correction==. ... The conservative approach would be to ==wait for these indicators to stabilize== before making any aggressive moves ...',
            '',
            'From a fundamental perspective, while Apple\'s profitability metrics are indeed strong, ++the high valuation and insider sales++ are red flags that cannot be ignored. ... A conservative strategy would involve reassessing the valuation and ==waiting for a more favorable entry point== ...',
          ), lang: 'text' },
        ],
        [
          { h: 'Its goal' },
          { p: 'To protect the assets: low volatility, steady growth.' },
          { h: 'What to see' },
          { ul: [
            'It takes the points of Risky one by one: the last answer of Risky is in its prompt.',
            'The same [RSI](term:rsi), the opposite reading: a correction is due.',
            'The [P/E](term:pe-ratio) and the [insider sales](term:insider-transactions) are the warnings the Bear used.',
            'Its advice is to wait.',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; three of its six paragraphs, shortened`,
    },
    {
      title: '3. Neutral weighs the two',
      cols: [
        [
          { code: lines(
            'Neutral Analyst: Alright, let\'s dive into this discussion and find a balanced perspective between the Risky and Safe Analysts\' viewpoints on Apple Inc. (AAPL).',
            '',
            '... ==the Risky Analyst might be underestimating== the potential for a market correction. ... A more balanced approach would involve ==setting stop-loss orders or considering options strategies to hedge== against potential losses while still participating in the upside.',
            '',
            'On the other hand, the Safe Analyst is right to point out the risks associated with overvaluation and insider sales. ... However, ==the Safe Analyst might be overly cautious== ... a moderate approach could involve gradually building a position in Apple, allowing for ==dollar-cost averaging to mitigate== the risk of buying at a peak.',
          ), lang: 'text' },
        ],
        [
          { h: 'Its goal' },
          { p: 'A balanced view: the benefits and the risks of the proposal.' },
          { h: 'What to see' },
          { ul: [
            'One paragraph for each of the other two: it grants a point, then says what is missed.',
            'It is the one that says how to trade: [stop-loss orders](term:stop-loss), a [hedge](term:hedge) with options, [dollar-cost averaging](term:dollar-cost-averaging), diversification.',
          ] },
          { flag: 'The system cannot act on any of these: what leaves the graph is one word, BUY, SELL or HOLD.' },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; three of its five paragraphs, shortened`,
    },
    {
      title: '4. The report: three turns in one text',
      cols: [
        [
          { h: 'What the manager is given' },
          { code: lines(
            '==Risky Analyst:== Let\'s dive into why a high-reward, high-risk approach with Apple Inc. (AAPL) is the optimal strategy right now ...',
            '==Safe Analyst:== Let\'s take a closer look at the arguments presented by the Risky Analyst ...',
            '==Neutral Analyst:== Alright, let\'s dive into this discussion and find a balanced perspective ...',
          ), lang: 'text' },
          { h: 'How it gets there' },
          { code: lines(
            '# each of the three, at the end of its turn',
            'argument = f"Risky Analyst: {response.content}"',
            'new_risk_debate_state = {"history": history + "\\n" + argument, ...}',
            '',
            '# the Risk Judge, at the start of its own',
            'history = state["risk_debate_state"]["history"]',
          ) },
        ],
        [
          { ul: [
            'The arrow marked "Report" in Figure 5 is one field of the [shared state](term:shared-state): the `history` of `risk_debate_state`.',
            'It is the three turns, whole, one after another, each with the name of its speaker in front. Nobody summarizes them.',
            'With the default of one round it is three turns long; each further round adds three.',
            'The manager reads it under the heading "Analysts Debate History".',
          ] },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}, the first line of each turn; ${RELEASE}: agents/risk_mgmt/, agents/managers/risk_manager.py, shortened`,
    },
    {
      title: '5. The manager decides',
      cols: [
        [
          { code: lines(
            'Based on ==the investment plan provided and the analysis of both bullish and bearish perspectives==, ==I concur with the recommendation to **Buy**== Apple (AAPL) shares. Here is a summary of the rationale:',
            '',
            '1. **Strong Fundamentals and Growth Prospects:** ...',
            '2. **Innovation and Market Leadership:** ...',
            '3. **Resilience to External Risks:** ...',
            '4. **Positive Market Sentiment:** ...',
            '',
            'While the concerns about high valuation ratios and insider selling are valid, they are outweighed by Apple\'s strong fundamentals and growth potential. ... Additionally, the proposed risk management strategies, such as ==setting stop-loss orders and maintaining a diversified portfolio==, provide a prudent approach to mitigating potential risks.',
            '',
            'Therefore, ... ==I recommend a **Buy**== for Apple shares.',
          ), lang: 'text' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'A decision, four reasons, and the objections it sets aside. This is the "Key Points Summary" of Figure 5.',
            'From the risk team it keeps two measures of Neutral: [stop-loss orders](term:stop-loss) and diversification.',
            'It speaks of "the investment plan" and of "bullish and bearish perspectives", and names none of the three risk analysts.',
          ] },
          { p: 'This text is `final_trade_decision`. After the graph, one more call of a model reduces it to one word: BUY.' },
        ],
      ],
      grid: '1.35fr 1fr',
      source: `${PAPER}; shortened`,
    },
  ],
};
