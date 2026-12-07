// Card: the Trader of TradingAgents: what it is given, what it writes, and where that goes (linked from Part 1:
// from the stop on the Trader, and from the boxes of Figure 4). The paper prints no text of the Trader in its
// appendix; the example of its output is Figure 4 itself, whose words are copied on the second page.

const lines = (...l) => l.join('\n');
const PAPER = 'Xiao et al., TradingAgents (2024)';
const RELEASE = 'TradingAgents release v0.1.0: agents/trader/trader.py';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'The Trader on Apple',
  topics: ['llm-agents'],
  short: 'The Trader of TradingAgents on Apple: what it is given, what it writes, and where that goes.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: '1. What the Trader is given',
      cols: [
        [
          { code: lines(
            'investment_plan = state["investment_plan"]',
            '...',
            'context = {',
            '    "role": "user",',
            '    "content": f"Based on a comprehensive analysis by a team of',
            '        analysts, here is an investment plan tailored for',
            '        {company_name}. ... Proposed Investment Plan:',
            '        {investment_plan} ...",',
            '}',
            'messages = [',
            '    {"role": "system",',
            '     "content": f"""You are a trading agent analyzing market data',
            '        to make investment decisions. ... always conclude your',
            "        response with 'FINAL TRANSACTION PROPOSAL:",
            "        **BUY/HOLD/SELL**' ... lessons learned: {past_memory_str}\"\"\"},",
            '    context,',
            ']',
            'result = llm.invoke(messages)',
          ) },
        ],
        [
          { h: 'Its goal' },
          { p: 'To turn the plan of the research team into one proposal: buy, hold or sell.' },
          { h: 'What to see' },
          { ul: [
            'One field of the [shared state](term:shared-state) is in its prompt: `investment_plan`, written by the Research Manager after the debate.',
            'It does not read the debate, and it does not read the four reports. They reach it only as far as the plan repeats them.',
            'The reports are used once, to look up two lessons from similar past situations.',
            'It has no tools: it cannot look at a price.',
          ] },
        ],
      ],
      grid: '1.25fr 1fr',
      source: `${RELEASE}; shortened, and the long strings broken over several lines`,
    },
    {
      title: '2. What it writes: the example of Figure 4',
      cols: [
        [
          { code: lines(
            'Key Points Summary:  Apple Inc. Trading Decision',
            '',
            'Strong Financials: ++High profitability, strong cash flow, robust margins++... (Growth Potential, Valuation Risks...)',
            '',
            '',
            'Decisions:  ==BUY Apple Shares==',
            '',
            'Reasoning: Strong financials and growth prospects ==outweigh valuation and liquidity risks==.',
            '',
            'Recommendation: ==Buy for long-term growth despite short-term risks.==',
          ), lang: 'text' },
        ],
        [
          { h: 'What to see' },
          { ul: [
            'A decision, the reason for it, and a recommendation: the form of a proposal, not of a report.',
            'The same material as before: the margins of `fundamentals_report`, and the two warnings the Bear raised, the valuation ([P/E](term:pe-ratio)) and the liquidity ([current ratio](term:current-ratio)).',
            'No quantity and no price: how much to buy, and when, is nowhere.',
          ] },
          { flag: 'The appendix of the paper prints what the analysts, the researchers, the risk team and the manager wrote about Apple, and nothing under the name of the Trader. These words of Figure 4 are the only example of its output.' },
        ],
      ],
      grid: '1.25fr 1fr',
      source: `The words of Figure 4 of ${PAPER}, copied from the figure`,
    },
    {
      title: '3. Where it goes',
      cols: [
        [
          { h: 'Written by the Trader' },
          { code: lines(
            'return {',
            '    "messages": [result],',
            '    "trader_investment_plan": result.content,',
            '    "sender": name,',
            '}',
          ) },
          { h: 'Read by Risky, Safe and Neutral' },
          { code: lines(
            'trader_decision = state["trader_investment_plan"]',
            '...',
            'prompt = f"""As the Risky Risk Analyst, ...',
            "Here is the trader's decision:",
            '{trader_decision}',
            '..."""',
          ) },
        ],
        [
          { ul: [
            'The whole answer is kept as `trader_investment_plan`: the reasoning, and the last line with the proposal.',
            'The three risk analysts argue about this text, each from its own stance.',
            'Nothing reads the last line as a value. "BUY" is taken out of a text only once, after the Risk Judge, by one more call of a model.',
          ] },
          { flag: 'In v0.1.0 the Risk Judge does not get this field: it is given the plan of the Research Manager. The proposal of the Trader reaches it through what the three analysts say about it.' },
        ],
      ],
      grid: '1.25fr 1fr',
      source: 'TradingAgents release v0.1.0: agents/trader/trader.py, agents/risk_mgmt/aggresive_debator.py; shortened',
    },
  ],
};
