// Card: TradingAgents against the baselines on GOOGL and AMZN, the charts of the paper's appendix (linked from
// Part 1, where the AAPL chart is on the page).

import googl from '../../figures/dark/tradingagents-fig11-googl-returns.svg';
import amzn from '../../figures/dark/tradingagents-fig9-amzn-returns.svg';

const PAPER = 'Xiao et al., TradingAgents (2024)';

export default {
  kicker: 'TradingAgents',
  kind: 'Walkthrough',
  label: 'Cumulative returns on GOOGL and AMZN',
  topics: ['llm-agents', 'performance', 'backtesting'],
  short: 'Cumulative returns of TradingAgents against its baselines on GOOGL and AMZN.',
  refs: ['tradingagents-2024'],
  pages: [
    {
      title: 'GOOGL',
      cols: [
        [{ fig: googl, ratio: '864 / 576', alt: 'Cumulative returns on GOOGL, January to March 2024: TradingAgents rises to about 1.27, buy and hold dips below 1 in March and ends near 1.07' }],
        [
          { ul: [
            'Level with buy and hold for a month, then it pulls away in February.',
            'In March the stock dips and TradingAgents keeps rising.',
            'MACD and SMA catch up only with the rally at the end.',
          ] },
        ],
      ],
      grid: '1.7fr 1fr',
      source: `Figure 11 of ${PAPER}, Appendix`,
    },
    {
      title: 'AMZN',
      cols: [
        [{ fig: amzn, ratio: '864 / 576', alt: 'Cumulative returns on AMZN, January to March 2024: TradingAgents and buy and hold rise together, TradingAgents ending about 1.25 and buy and hold about 1.20' }],
        [
          { ul: [
            'A rising stock: buy and hold already earns 17%.',
            'TradingAgents follows it closely, as if long most of the time, and ends a few points above.',
            'This is the stock where its lead is smallest: 6 points.',
          ] },
        ],
      ],
      grid: '1.7fr 1fr',
      source: `Figure 9 of ${PAPER}, Appendix`,
    },
  ],
};
