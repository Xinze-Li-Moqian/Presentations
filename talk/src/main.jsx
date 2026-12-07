import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './deck/deck.css';
import './site/site.css';
import './part1/part1.css';
import './site/figurewalk.css';
import { Home } from './pages/Home.jsx';
import { Part1 } from './pages/Part1.jsx';
import { Part2 } from './pages/Part2.jsx';
import { Part3 } from './pages/Part3.jsx';
import { Talk2 } from './pages/Talk2.jsx';
import { Talk3 } from './pages/Talk3.jsx';

// The pages:
//   #/                 the two talks and their papers (#/talk1 is a legacy index link)
//   #/talk1/part1/n    Part 1, TradingAgents   } each a walk through the figures of its paper
//   #/talk1/part2/n    Part 2, Trading-R1      } (pages/FigureWalk.jsx; n: the stop)
//   #/talk1/part3/n    Part 3, FinanceHarness  } the last stop of Part 3 sums up the talk
//   #/talk2/n          Talk 2, From Hypotheses to Factors, a walk through the figures of its paper
//   #/talk3/n          Talk 3, Towards Financial World Modeling, the same
// The arrow keys carry on from the end of one part into the next.

const segments = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
const go = (hash) => {
  window.location.hash = hash;
};

function App() {
  const [route, setRoute] = useState(segments);
  useEffect(() => {
    const onHash = () => setRoute(segments());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const [talk, part, n] = route;
  if (talk === 'talk1') {
    if (part === 'part1') {
      const start = n === 'last' ? Infinity : (parseInt(n, 10) || 1) - 1;
      return <Part1 key="part1" start={start} onLeave={(d) => go(d > 0 ? '#/talk1/part2' : '#/')} />;
    }
    if (part === 'part2') {
      const start = n === 'last' ? Infinity : (parseInt(n, 10) || 1) - 1;
      return <Part2 key="part2" start={start} onLeave={(d) => go(d > 0 ? '#/talk1/part3' : '#/talk1/part1/last')} />;
    }
    if (part === 'part3') {
      const start = n === 'last' ? Infinity : (parseInt(n, 10) || 1) - 1;
      return <Part3 key="part3" start={start} onLeave={(d) => go(d > 0 ? '#/' : '#/talk1/part2/last')} />;
    }
  }
  if (talk === 'talk2') {
    const start = part === 'last' ? Infinity : (parseInt(part, 10) || 1) - 1;
    return <Talk2 key="talk2" start={start} onLeave={() => go('#/')} />;
  }
  if (talk === 'talk3') {
    const start = part === 'last' ? Infinity : (parseInt(part, 10) || 1) - 1;
    return <Talk3 key="talk3" start={start} onLeave={() => go('#/')} />;
  }
  return <Home />;
}

createRoot(document.getElementById('root')).render(
  <App />,
);
