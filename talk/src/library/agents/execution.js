export default {
  kind: 'Concept',
  label: 'Execution',
  topics: ['llm-agents'],
  short: [
    'Not a part of the released code. The graph ends at the Risk Judge; one more call of a model reduces its text to one word, BUY, SELL or HOLD, and that word is handed back to the program that asked.',
    'No agent has a tool to place an order: the code holds no broker, no position and no price. In the backtest of the paper a program outside the system turned the word into a trade. It is not published.',
  ],
  code: `# the example that comes with the code
_, decision = ta.propagate("NVDA", "2024-05-10")
print(decision)`,
  source: 'TradingAgents release v0.1.0: main.py',
};
