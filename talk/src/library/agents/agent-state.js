export default {
  kind: 'Concept',
  label: 'AgentState',
  topics: ['llm-agents'],
  short: 'The table as the code writes it: a class with one field for each row. It extends the `MessagesState` of LangGraph, which adds one more field, `messages`: the working messages of the agent that is running, deleted when it is done.',
  code: `class AgentState(MessagesState):
    company_of_interest: str
    trade_date: str
    market_report: str                           # Market Analyst
    sentiment_report: str                        # Social Analyst
    news_report: str                             # News Analyst
    fundamentals_report: str                     # Fundamentals Analyst
    investment_debate_state: InvestDebateState   # Bull and Bear
    investment_plan: str                         # Research Manager
    trader_investment_plan: str                  # Trader
    risk_debate_state: RiskDebateState           # Risky, Safe, Neutral
    final_trade_decision: str                    # Risk Judge`,
  source: 'Simplified from agents/utils/agent_states.py, TradingAgents release v0.1.0',
};
