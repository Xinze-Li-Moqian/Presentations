export default {
  kind: 'Concept',
  label: 'Shared state',
  topics: ['llm-agents'],
  short: 'One dictionary with fixed fields that LangGraph passes through the graph. Every agent reads from it and returns the fields it changes; nothing else is passed from one agent to the next.',
};
