// Card: the LangGraph graph that TradingAgents builds, drawn from the code (scripts/langgraph.py), with one page
// for each of its loops (linked from Part 1, from the LangGraph logo on the Source code stop). On the first page
// every node and every edge is a spot: pointing at it, or a click, opens a small window that says what it does
// (NODE and EDGE below; where each one is drawn comes from the script, in tradingagents-graph.json).

import all from '../../figures/dark/tradingagents-graph-all.svg';
import analysts from '../../figures/dark/tradingagents-graph-analysts.svg';
import debate from '../../figures/dark/tradingagents-graph-debate.svg';
import risk from '../../figures/dark/tradingagents-graph-risk.svg';
import where from '../../figures/dark/tradingagents-graph.json';

const lines = (...l) => l.join('\n');
const RATIO = '1250 / 548';
const CODE = 'TradingAgents release v0.1.0: graph/setup.py and graph/conditional_logic.py; drawn from the code, not a figure of the paper';

// ---------- what each node and each edge says ----------
// An entry is [title, text, code, file]: the code is the piece of the release that the node or the edge is, cut
// down to what matters ("..." where lines are left out, never reworded), and the file is where it stands.
const code = (...l) => l.join('\n');
const ANALYSTS = [
  ['Market', 'market_report', 'prices and technical indicators', 'market_analyst', 'market_analyst_node',
    ['get_YFin_data_online', 'get_stockstats_indicators_report_online'], ['get_YFin_data', 'get_stockstats_indicators_report']],
  ['Social', 'sentiment_report', 'social media posts and company news', 'social_media_analyst', 'social_media_analyst_node',
    ['get_stock_news_openai'], ['get_reddit_stock_info']],
  ['News', 'news_report', 'world and macroeconomic news', 'news_analyst', 'news_analyst_node',
    ['get_global_news_openai', 'get_google_news'], ['get_finnhub_news', 'get_reddit_news']],
  ['Fundamentals', 'fundamentals_report', 'financial statements and insider data', 'fundamentals_analyst', 'fundamentals_analyst_node',
    ['get_fundamentals_openai'],
    ['get_finnhub_company_insider_sentiment', 'get_finnhub_company_insider_transactions', 'get_simfin_balance_sheet', 'get_simfin_cashflow', 'get_simfin_income_stmt']],
];
const QUICK = 'Quick-thinking model (`gpt-4o-mini` by default).';
const DEEP = 'Deep-thinking model (`o4-mini` by default).';
const DEBATE = '$n$ is `max_debate_rounds`, 1 by default.';
const RISK = '$n$ is `max_risk_discuss_rounds`, 1 by default.';
const SETUP = 'graph/setup.py';
const LOGIC = 'graph/conditional_logic.py';

const debateTest = code(
  'def should_continue_debate(self, state: AgentState) -> str:',
  '    if (',
  '        state["investment_debate_state"]["count"] >= 2 * self.max_debate_rounds',
  '    ):',
  '        return "Research Manager"',
  '    if state["investment_debate_state"]["current_response"].startswith("Bull"):',
  '        return "Bear Researcher"',
  '    return "Bull Researcher"',
);
const riskTest = code(
  'def should_continue_risk_analysis(self, state: AgentState) -> str:',
  '    if (',
  '        state["risk_debate_state"]["count"] >= 3 * self.max_risk_discuss_rounds',
  '    ):',
  '        return "Risk Judge"',
  '    if state["risk_debate_state"]["latest_speaker"].startswith("Risky"):',
  '        return "Safe Analyst"',
  '    if state["risk_debate_state"]["latest_speaker"].startswith("Safe"):',
  '        return "Neutral Analyst"',
  '    return "Risky Analyst"',
);
const researcher = (side, other) => code(
  `def ${side}_node(state) -> dict:`,
  '    investment_debate_state = state["investment_debate_state"]',
  '    history = investment_debate_state.get("history", "")',
  `    ...  # the four reports, two memories, the last ${other} argument: the prompt`,
  '    response = llm.invoke(prompt)',
  `    argument = f"${side[0].toUpperCase()}${side.slice(1)} Analyst: {response.content}"`,
  '    new_investment_debate_state = {',
  '        "history": history + "\\n" + argument,',
  '        ...',
  '        "current_response": argument,',
  '        "count": investment_debate_state["count"] + 1,',
  '    }',
  '    return {"investment_debate_state": new_investment_debate_state}',
);
const debator = (fn, name, others) => code(
  `def ${fn}(state) -> dict:`,
  '    risk_debate_state = state["risk_debate_state"]',
  '    history = risk_debate_state.get("history", "")',
  '    trader_decision = state["trader_investment_plan"]',
  `    ...  # the four reports, the last answers of ${others}: the prompt`,
  '    response = llm.invoke(prompt)',
  `    argument = f"${name} Analyst: {response.content}"`,
  '    new_risk_debate_state = {',
  '        "history": history + "\\n" + argument,',
  '        ...',
  `        "latest_speaker": "${name}",`,
  '        "count": risk_debate_state["count"] + 1,',
  '    }',
  '    return {"risk_debate_state": new_risk_debate_state}',
);

const NODE = {
  start: ['START', 'Where the graph is entered. The state holds the ticker and the trade date; the four reports are empty and the two debate counts are 0.', code(
    'def create_initial_state(self, company_name, trade_date):',
    '    return {',
    '        "messages": [("human", company_name)],',
    '        "company_of_interest": company_name,',
    '        "trade_date": str(trade_date),',
    '        "investment_debate_state": InvestDebateState(',
    '            {"history": "", "current_response": "", "count": 0}',
    '        ),',
    '        "risk_debate_state": RiskDebateState({..., "count": 0}),',
    '        "market_report": "",',
    '        ...  # and the other three reports',
    '    }',
  ), 'graph/propagation.py'],
  bull: ['Bull Researcher', ['Argues for buying, from the four reports, the debate so far, and two memories of similar past situations.', `Each turn adds 1 to the count of the debate. ${QUICK}`],
    researcher('bull', 'bear'), 'agents/researchers/bull_researcher.py'],
  bear: ['Bear Researcher', ['Argues against buying, from the four reports, the debate so far, and two memories of similar past situations.', `Each turn adds 1 to the count of the debate. ${QUICK}`],
    researcher('bear', 'bull'), 'agents/researchers/bear_researcher.py'],
  rm: ['Research Manager', ['Reads the whole debate and decides between Buy, Sell and Hold. Its `investment_plan` goes to the Trader.', DEEP], code(
    'def research_manager_node(state) -> dict:',
    '    history = state["investment_debate_state"].get("history", "")',
    '    ...  # two memories; the prompt: decide Buy, Sell or Hold, and plan',
    '    response = llm.invoke(prompt)',
    '    new_investment_debate_state = {',
    '        "judge_decision": response.content,',
    '        ...',
    '    }',
    '    return {',
    '        "investment_debate_state": new_investment_debate_state,',
    '        "investment_plan": response.content,',
    '    }',
  ), 'agents/managers/research_manager.py'],
  trader: ['Trader', ['Turns the investment plan into a proposal that ends with BUY, HOLD or SELL: `trader_investment_plan`.', QUICK], code(
    'def trader_node(state, name):',
    '    investment_plan = state["investment_plan"]',
    '    ...  # two memories; context: "Proposed Investment Plan: {investment_plan}"',
    '    messages = [',
    '        {"role": "system", "content": f"""You are a trading agent ...',
    "            always conclude your response with 'FINAL TRANSACTION",
    "            PROPOSAL: **BUY/HOLD/SELL**' ...\"\"\"},",
    '        context,',
    '    ]',
    '    result = llm.invoke(messages)',
    '    return {',
    '        "messages": [result],',
    '        "trader_investment_plan": result.content,',
    '        "sender": name,',
    '    }',
  ), 'agents/trader/trader.py'],
  risky: ['Risky Analyst', ['Champions the high-reward, high-risk side of the proposal, and answers the other two.', `Each turn adds 1 to the count of the risk discussion. ${QUICK}`],
    debator('risky_node', 'Risky', 'Safe and Neutral'), 'agents/risk_mgmt/aggresive_debator.py'],
  safe: ['Safe Analyst', ['Argues for protecting the assets and for low volatility, and answers the other two.', `Each turn adds 1 to the count of the risk discussion. ${QUICK}`],
    debator('safe_node', 'Safe', 'Risky and Neutral'), 'agents/risk_mgmt/conservative_debator.py'],
  neutral: ['Neutral Analyst', ['Weighs the benefits and the risks of the proposal, and questions both of the others.', `Each turn adds 1 to the count of the risk discussion. ${QUICK}`],
    debator('neutral_node', 'Neutral', 'Risky and Safe'), 'agents/risk_mgmt/neutral_debator.py'],
  judge: ['Risk Judge', ['Reads the risk discussion and writes `final_trade_decision`: Buy, Sell or Hold, with its reasons.', DEEP], code(
    'def risk_manager_node(state) -> dict:',
    '    history = state["risk_debate_state"]["history"]',
    '    trader_plan = state["investment_plan"]',
    '    ...  # two memories; the prompt: decide Buy, Sell or Hold',
    '    response = llm.invoke(prompt)',
    '    ...',
    '    return {',
    '        "risk_debate_state": new_risk_debate_state,',
    '        "final_trade_decision": response.content,',
    '    }',
  ), 'agents/managers/risk_manager.py'],
  end: ['END', 'The graph stops. Outside it, one more call of the quick-thinking model reduces the final decision to one word: BUY, SELL or HOLD.', code(
    '# in propagate(company_name, trade_date)',
    'final_state = self.graph.invoke(init_agent_state, **args)',
    '...',
    'return final_state, self.process_signal(final_state["final_trade_decision"])',
  ), 'graph/trading_graph.py'],
};
const EDGE = {
  'start>a0': ['START → Market Analyst', '`add_edge`: the graph starts with the first analyst of the list.', code(
    'first_analyst = selected_analysts[0]',
    'workflow.add_edge(START, f"{first_analyst.capitalize()} Analyst")',
  ), SETUP],
  'bull>bear': ['Bull → Bear', `Taken while the count is below $2n$: the Bull spoke last, so the Bear answers. ${DEBATE}`, debateTest, LOGIC],
  'bear>bull': ['Bear → Bull', `Taken while the count is below $2n$: another round. With the default $n = 1$ it is never taken. ${DEBATE}`, debateTest, LOGIC],
  'bull>rm': ['Bull → Research Manager', `Declared, but never taken: the Bull speaks first, so after its turn the count is odd, and the debate ends at $2n$. ${DEBATE}`, debateTest, LOGIC],
  'bear>rm': ['Bear → Research Manager', `Taken when the count reaches $2n$: the debate is over. ${DEBATE}`, debateTest, LOGIC],
  'rm>trader': ['Research Manager → Trader', '`add_edge`: the investment plan always goes to the Trader.', 'workflow.add_edge("Research Manager", "Trader")', SETUP],
  'trader>risky': ['Trader → Risky Analyst', '`add_edge`: the risk discussion starts, and Risky speaks first.', 'workflow.add_edge("Trader", "Risky Analyst")', SETUP],
  'risky>safe': ['Risky → Safe', `Risky spoke last, so Safe is next. ${RISK}`, riskTest, LOGIC],
  'safe>neutral': ['Safe → Neutral', `Safe spoke last, so Neutral is next. ${RISK}`, riskTest, LOGIC],
  'neutral>risky': ['Neutral → Risky', `Taken while the count is below $3n$: another round. With the default $n = 1$ it is never taken. ${RISK}`, riskTest, LOGIC],
  'neutral>judge': ['Neutral → Risk Judge', `Taken when the count reaches $3n$: the discussion is over. ${RISK}`, riskTest, LOGIC],
  'risky>judge': ['Risky → Risk Judge', `Declared, but never taken: the count reaches $3n$ only after Neutral, the third speaker. ${RISK}`, riskTest, LOGIC],
  'safe>judge': ['Safe → Risk Judge', `Declared, but never taken: the count reaches $3n$ only after Neutral, the third speaker. ${RISK}`, riskTest, LOGIC],
  'judge>end': ['Risk Judge → END', '`add_edge`: the graph always stops after the judge.', 'workflow.add_edge("Risk Judge", END)', SETUP],
};
const onward = code(
  '# in the loop over the analysts',
  'if i < len(selected_analysts) - 1:',
  '    next_analyst = f"{selected_analysts[i+1].capitalize()} Analyst"',
  '    workflow.add_edge(current_clear, next_analyst)',
  'else:',
  '    workflow.add_edge(current_clear, "Bull Researcher")',
);
EDGE['c3>bull'] = ['Msg Clear Fundamentals → Bull Researcher', '`add_edge`: after the last analyst, the debate starts, and the Bull speaks first.', onward, SETUP];
ANALYSTS.forEach(([name, report, reads, file, fn, online, offline], i) => {
  const key = name.toLowerCase();
  const next = ANALYSTS[i + 1]?.[0];
  const test = code(
    `def should_continue_${key}(self, state: AgentState):`,
    '    messages = state["messages"]',
    '    last_message = messages[-1]',
    '    if last_message.tool_calls:',
    `        return "tools_${key}"`,
    `    return "Msg Clear ${name}"`,
  );
  NODE[`a${i}`] = [`${name} Analyst`, [`Reads ${reads}. Each time it is called it either asks for tools or writes its report, which is kept in the state as \`${report}\`.`, QUICK], code(
    `def ${fn}(state):`,
    '    ...',
    '    if toolkit.config["online_tools"]:  # the default',
    online.length > 1 ? code('        tools = [', ...online.map((t) => `            toolkit.${t},`), '        ]') : `        tools = [toolkit.${online[0]}]`,
    '    ...  # the prompt: its task, the date, the ticker',
    '    chain = prompt | llm.bind_tools(tools)',
    '    result = chain.invoke(state["messages"])',
    '    return {',
    '        "messages": [result],',
    `        "${report}": result.content,`,
    '    }',
  ), `agents/analysts/${file}.py`];
  NODE[`t${i}`] = [`tools_${key}`, 'A LangGraph `ToolNode`: it runs the tool calls of the last message and adds their results to the messages. It calls no model.', code(
    `"${key}": ToolNode(`,
    '    [',
    '        # online tools',
    ...online.map((t) => `        self.toolkit.${t},`),
    '        # offline tools',
    ...offline.map((t) => `        self.toolkit.${t},`),
    '    ]',
    '),',
  ), 'graph/trading_graph.py'];
  NODE[`c${i}`] = [`Msg Clear ${name}`, `Deletes every message of the state, so that the next node starts clean. The report is not lost: \`${report}\` is a field of its own.`, code(
    'def create_msg_delete():',
    '    def delete_messages(state):',
    '        messages = state["messages"]',
    '        return {"messages": [RemoveMessage(id=m.id) for m in messages]}',
    '',
    '    return delete_messages',
  ), 'agents/utils/agent_utils.py'];
  EDGE[`a${i}>t${i}`] = [`${name} Analyst → tools_${key}`, 'Taken when the last message of the analyst asks for tools.', test, LOGIC];
  EDGE[`t${i}>a${i}`] = [`tools_${key} → ${name} Analyst`, '`add_edge`: the results always go back to the analyst, which reads them and goes on.', code('# in the loop over the analysts', 'workflow.add_edge(current_tools, current_analyst)'), SETUP];
  EDGE[`a${i}>c${i}`] = [`${name} Analyst → Msg Clear ${name}`, 'Taken when the last message asks for no tool, that is, when the report is written.', test, LOGIC];
  if (next) EDGE[`c${i}>a${i + 1}`] = [`Msg Clear ${name} → ${next} Analyst`, '`add_edge`: on to the next analyst. In v0.1.0 the four run one after another, not at the same time.', onward, SETUP];
});

const entry = ([title, text, source, file]) => ({ title, text, code: source, source: `tradingagents/${file}, release v0.1.0${source.includes('\n') ? '; shortened' : ''}` });
const SPOTS = {
  view: where.view,
  items: [
    // edges first, so that a node is over the ends of its edges
    ...Object.entries(where.edges).map(([id, { path }]) => ({ path, ...entry(EDGE[id]) })),
    ...Object.entries(where.nodes).map(([id, box]) => ({ box, ...entry(NODE[id]) })),
  ],
};

export default {
  kicker: 'LangGraph',
  kind: 'Walkthrough',
  label: 'The graph in the code',
  topics: ['llm-agents'],
  short: 'The LangGraph graph the TradingAgents code builds: every node and edge.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: 'Nodes and edges',
      blocks: [
        { fig: all, ratio: RATIO, spots: SPOTS, alt: 'The TradingAgents graph: four analysts in a row, each with a tool node and a message-clearing node; a Bull and Bear debate into the Research Manager; the Trader; three risk analysts in turn into the Risk Judge; END' },
        { p: '20 nodes between START and END: 12 agents, 4 tool nodes, and 4 nodes that clear the message history. Every edge is in `setup.py`; at a dashed one a function decides: the tool loops, the debate, the risk discussion. Every node and every edge can be clicked.' },
      ],
      source: CODE,
    },
    {
      title: 'Analysts: the tool loop',
      cols: [
        [{ fig: analysts, ratio: RATIO, alt: 'The four analysts lit: each one goes to its tool node and back while it calls tools, then to its message-clearing node' }],
        [
          { code: lines(
            'def should_continue_market(state):',
            '    if state["messages"][-1].tool_calls:',
            '        return "tools_market"',
            '    return "Msg Clear Market"',
          ) },
          { ul: [
            'An analyst goes to its tools and back as long as it asks for tools.',
            '`Msg Clear` then deletes the messages: the next analyst starts clean, and only the report stays in the state.',
            'In v0.1.0 the four run one after another.',
          ] },
        ],
      ],
      grid: '1.55fr 1fr',
      source: CODE,
    },
    {
      title: 'Researchers: a debate as a loop',
      cols: [
        [{ fig: debate, ratio: RATIO, alt: 'Bull and Bear Researcher lit: they hand the turn to each other until the count is reached, then the Research Manager' }],
        [
          { code: lines(
            'def should_continue_debate(state):',
            '    if state["investment_debate_state"]["count"] \\',
            '            >= 2 * self.max_debate_rounds:',
            '        return "Research Manager"',
            '    if current_response.startswith("Bull"):',
            '        return "Bear Researcher"',
            '    return "Bull Researcher"',
          ) },
          { ul: [
            'The loop is two conditional edges that point at each other.',
            'With the default `max_debate_rounds = 1`, Bull speaks once and Bear once.',
          ] },
        ],
      ],
      grid: '1.55fr 1fr',
      source: `${CODE}; simplified`,
    },
    {
      title: 'Risk: three in turn',
      cols: [
        [{ fig: risk, ratio: RATIO, alt: 'Trader, the three risk analysts and the Risk Judge lit: Risky, Safe and Neutral speak in turn until the count is reached, then the Risk Judge, then END' }],
        [
          { code: lines(
            'def should_continue_risk_analysis(state):',
            '    if state["risk_debate_state"]["count"] \\',
            '            >= 3 * self.max_risk_discuss_rounds:',
            '        return "Risk Judge"',
            '    # Risky -> Safe -> Neutral -> Risky ...',
          ) },
          { ul: [
            'The same pattern with three speakers: each conditional edge names the next one, or the judge.',
            'By default each of the three speaks once.',
            'The Risk Judge, like the Research Manager, uses the deep-thinking model.',
          ] },
        ],
      ],
      grid: '1.55fr 1fr',
      source: `${CODE}; simplified`,
    },
  ],
};
