import { useContext, useLayoutEffect, useRef, useState } from 'react';
import katex from 'katex';
import { Code } from '../deck/Code.jsx';
import { CardLink } from './CardLink.jsx';
import { Fold, TermLink, TermSpot } from './Term.jsx';
import { Luck } from './Luck.jsx';
import { GatePlot, IcPlot, RevealTable } from './StepViews.jsx';
import { StepContext } from './steps.js';
import { CITED, TERMS } from '../library/index.js';
import pythonLogo from '../figures/python-logo.svg';
import langgraphLogo from '../figures/langgraph-logo.svg';

// What a panel or a card says, as a list of blocks:
//   { h } a small heading      { p } a paragraph       { ul } a list        { flag } our remark, in red (as rich as { p })
//   { math } TeX               { code, lang }          { fig, ratio, alt } a picture (a click enlarges it)
//   { code, terms } Python whose names explain themselves: terms is { name: 'term:id' }, and pointing at the name
//   opens the window of that entry with its `code` shown (the body of the function)
//   { fold: 'Note', blocks } blocks folded under a label, drawn once opened: what is not the point of the page
//   { steps: [{ who, what, mark }] } the steps of a process, as numbered rows. In a walk through a figure
//   (pages/FigureWalk.jsx) each row is a button: a click on it, or the next press of the arrow key, lights the
//   modules its `mark` names (written as the `mark` of a stop) in place of those of the stop; `quiet` names those
//   of them that are lit without the arrows that point into them
//   { curate: { factors: [{ name, term: 'term:id', t }], corr, bar, strength, caption, flag } } a choice of factors, one decision per step: the strongest (by t)
//   first, each kept unless its correlation with a factor kept already (corr, a matrix in the order of factors) is
//   at least bar. Drawn as the list with its decisions, and the matrix with the pairs that decide lit; a name with
//   a `term` explains itself; `strength` heads the column of t, `caption` goes over the matrix
//   { luck: { gate, train, variants, test } } the picture of the stop on luck (Luck.jsx), drawn up to the step lit
//   { reveal }, { icplot }, { gate }: a table and two pictures drawn step by step (StepViews.jsx)
//   { def: 'IC of day $t$', blocks } a definition, set apart as in a paper: "Definition (its name).", then the blocks
//   that say what is given and what is defined
//   in a { code } of lang 'text' (a report, a turn of a debate), ++words++ are lit as a fact taken from a report
//     and ==words== as what the writer says of another agent, or concludes: the places the notes beside it point at
//   { fig, ..., spots: { view: [w, h], items: [{ box | path, title, text }] } } a picture whose parts explain
//     themselves: each item is a spot over the picture, in the coordinates of `view`, that opens a small window
//   { table: { head, rows, numeric, className } }                 { tech } the sentence with the Python and LangGraph logos
// In text (and table cells), arXiv numbers and the names of cited papers link to arXiv; `backticks` mark code,
// $dollars$ inline TeX, and [words](card:id) is a link that opens a card (components/Card.jsx), [words](card:id#3)
// one at its third page; **words** are the point of a sentence, set bold and bright; [words](term:id) is a term, which explains itself in a small window when pointed at
// (components/Term.jsx).
export const BLOCKS = ['h', 'p', 'flag', 'math', 'ul', 'code', 'fig', 'table', 'tech', 'fold', 'def', 'steps', 'curate', 'luck', 'reveal', 'icplot', 'gate'];

/** The steps a block walks through, one per press of the arrow key ([{ mark, quiet }], see FigureWalk.jsx), or null. */
export function stepsOf(block) {
  if (block.steps) return block.steps;
  if (block.curate) return block.curate.factors.map(() => ({})); // one decision per factor; the figure keeps the marks of the stop
  if (block.reveal) return block.reveal.steps;
  if (block.gate) return block.gate.steps;
  return null;
}

export { StepContext };

/** A formula in TeX, typeset. */
export function Formula({ tex, className = 'fw-math' }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true, throwOnError: false }) }} />;
}

/** TeX inside a line of text. */
function InlineMath({ tex }) {
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { throwOnError: false }) }} />;
}

// Papers cited in the text, linked: an arXiv number anywhere, and the names that the references of the library
// (src/library/references/) say they are cited by.
const ARXIV = /arXiv:(\d{4}\.\d{4,5})/;
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CITE = new RegExp(`(${['arXiv:\\d{4}\\.\\d{4,5}', ...Object.keys(CITED).map(escape)].join('|')})`); // one group only, for split

function Cite({ text }) {
  const arxiv = text.match(ARXIV)?.[1];
  const href = arxiv ? `https://arxiv.org/abs/${arxiv}` : CITED[text];
  return (
    <a className="cite" href={href} target="_blank" rel="noreferrer" onClick={(e) => e.currentTarget.blur()}>
      {text}
    </a>
  );
}

/** Plain text with its citations linked. */
const cite = (text, key) =>
  text.split(CITE).map((bit, i) => {
    if (!bit) return null;
    return i % 2 ? <Cite key={`${key}-c${i}`} text={bit} /> : bit;
  });

const LINK = /\[([^\]]*)\]\((?:(card|term|formula):([\w-]+)(?:#(\d+))?|(https?:\/\/[^)\s]+))\)/g;

/** Text with `code` between backticks, [links](card:id) to cards, [terms](term:id), [](formula:id) (the formula of an entry, as a term) and [pages](https://...) elsewhere. */
export function Rich({ text }) {
  // **the point of the sentence**, which can hold code, TeX and links of its own; ** inside `code` is code
  const spans = [];
  const masked = text.replace(/`[^`]+`/g, (m) => `\u0000${spans.push(m) - 1}\u0000`);
  if (masked.includes('**')) {
    const unmask = (t) => t.replace(/\u0000(\d+)\u0000/g, (_, n) => spans[n]);
    return masked.split(/(\*\*[^*]+\*\*)/).map((bit, i) =>
      i % 2 ? (
        <strong key={i} className="point">
          <Rich text={unmask(bit.slice(2, -2))} />
        </strong>
      ) : (
        <Rich key={i} text={unmask(bit)} />
      ),
    );
  }
  // `code` and $inline TeX$; a mark of punctuation right after TeX stays on its line
  const code = (part, key) => {
    const bits = part.split(/(`[^`]+`|\$[^$]+\$)/);
    return bits.map((bit, i) => {
      if (bit.startsWith('`') && bit.endsWith('`') && bit.length > 1) return <code key={`${key}-${i}`}>{bit.slice(1, -1)}</code>;
      if (bit.startsWith('$') && bit.endsWith('$') && bit.length > 1) {
        const mark = /^[.,;:!?)]+/.exec(bits[i + 1] ?? '')?.[0];
        if (!mark) return <InlineMath key={`${key}-${i}`} tex={bit.slice(1, -1)} />;
        bits[i + 1] = bits[i + 1].slice(mark.length);
        return (
          <span key={`${key}-${i}`} className="nowrap">
            <InlineMath tex={bit.slice(1, -1)} />
            {mark}
          </span>
        );
      }
      return cite(bit, `${key}-${i}`);
    });
  };
  // the words of a link: `code` and $inline TeX$ too, so that a formula can be a term or open a card
  const words = (part, key) =>
    part.split(/(`[^`]+`|\$[^$]+\$)/).map((bit, i) => {
      if (bit.startsWith('`') && bit.endsWith('`') && bit.length > 1) return <code key={`${key}-${i}`}>{bit.slice(1, -1)}</code>;
      if (bit.startsWith('$') && bit.endsWith('$') && bit.length > 1) return <InlineMath key={`${key}-${i}`} tex={bit.slice(1, -1)} />;
      return bit;
    });
  const out = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    out.push(...code(text.slice(last, m.index), `t${last}`));
    out.push(
      m[5] ? (
        <a key={`l${m.index}`} className="cite" href={m[5]} target="_blank" rel="noreferrer" onClick={(e) => e.currentTarget.blur()}>
          {words(m[1], `w${m.index}`)}
        </a>
      ) : m[2] === 'formula' ? (
        // the formula of the entry itself, which opens its window: written nowhere but in the entry
        <TermLink key={`l${m.index}`} term={m[3]} Rich={Rich} formula>
          <InlineMath tex={TERMS[m[3]]?.formula ?? m[3]} />
        </TermLink>
      ) : m[2] === 'term' ? (
        <TermLink key={`l${m.index}`} term={m[3]} Rich={Rich}>
          {words(m[1], `w${m.index}`)}
        </TermLink>
      ) : (
        <CardLink key={`l${m.index}`} card={m[3]} page={m[4] ? m[4] - 1 : 0}>
          {words(m[1], `w${m.index}`)}
        </CardLink>
      ),
    );
    last = m.index + m[0].length;
  }
  out.push(...code(text.slice(last), `t${last}`));
  return out;
}

/** A picture with spots over it: each one opens a small window that says what that part is (Term.jsx). */
function Spots({ block, onZoom }) {
  const img = useRef(null);
  const [box, setBox] = useState(null); // where the picture is, so that the spots lie exactly over it
  useLayoutEffect(() => {
    const fit = () => {
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = img.current;
      setBox({ left, top, width, height });
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(img.current);
    return () => watch.disconnect();
  }, []);
  const { view, items } = block.spots;
  return (
    <div className="fig-spots">
      <img ref={img} className="p1-figure" src={block.fig} alt={block.alt} style={{ aspectRatio: block.ratio }} title="Click a node or an edge; elsewhere to enlarge" onClick={() => onZoom(block)} />
      {box && (
        <svg viewBox={`0 0 ${view[0]} ${view[1]}`} style={box}>
          {items.map((item, i) => (
            <TermSpot key={i} entry={item} box={item.box} path={item.path} Rich={Rich} />
          ))}
        </svg>
      )}
    </div>
  );
}

/** Text of a report or a debate, with its lit places: ++a fact++ and ==a stance== (see the top of this file). */
function marked(text) {
  return text.split(/(\+\+[\s\S]+?\+\+|==[\s\S]+?==)/).map((bit, i) => {
    if (i % 2 === 0) return bit;
    return (
      <mark key={i} className={bit.startsWith('+') ? 'lit-fact' : 'lit-say'}>
        {bit.slice(2, -2)}
      </mark>
    );
  });
}

/** The steps of a process. In a walk, a click on a row lights its modules in the figure; a second click lets go. */
function Steps({ steps }) {
  const walk = useContext(StepContext);
  return (
    <table className={walk ? 'steps live' : 'steps'}>
      <thead>
        <tr>
          <th />
          <th>Who</th>
          <th>What</th>
        </tr>
      </thead>
      <tbody>
        {steps.map((step, i) => (
          <tr
            key={i}
            className={walk?.step === i ? 'on' : undefined}
            onClick={
              walk &&
              ((e) => {
                if (e.target.closest('.term, .card-link, a')) return; // a word that explains itself keeps its own click
                walk.pick(i);
              })
            }
          >
            <td>
              {walk ? (
                <button type="button" className="steps-n" aria-pressed={walk.step === i} onClick={(e) => e.currentTarget.blur()}>
                  {i + 1}
                </button>
              ) : (
                i + 1
              )}
            </td>
            <td>{step.who}</td>
            <td>
              <Rich text={step.what} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A choice of factors, one decision per step (see the top of this file). In a walk the step is the walk's; elsewhere
 *  every decision is shown. A click on a row goes to its decision. */
function Curate({ curate }) {
  const walk = useContext(StepContext);
  const { factors, corr, bar, strength, caption, flag } = curate;
  const termOf = (f) => /^term:([\w-]+)$/.exec(f.term ?? '')?.[1];
  const order = factors.map((_, i) => i).sort((a, b) => factors[b].t - factors[a].t);
  const rank = Object.fromEntries(order.map((i, r) => [i, r + 1]));
  // the decisions, in the order of strength: { i, keep, near: [j, corr] | null }
  const kept = [];
  const decisions = order.map((i) => {
    const near = kept.map((j) => [j, corr[i][j]]).sort((a, b) => b[1] - a[1])[0] ?? null;
    const keep = !near || near[1] < bar;
    if (keep) kept.push(i);
    return { i, keep, near };
  });
  const at = walk ? (walk.step ?? -1) : decisions.length - 1; // the decision shown last
  const done = (r) => r <= at; // r: a place in the order, from 0
  const keptBy = (r) => decisions.slice(0, r).filter((d) => d.keep).map((d) => d.i); // kept before place r
  const current = at >= 0 ? decisions[at] : null;
  const two = (x) => x.toFixed(2);
  const maxT = Math.max(...factors.map((f) => f.t));

  const note = current
    ? !current.near
      ? `#${rank[current.i]}: the strongest. **Kept.**`
      : current.keep
        ? `#${rank[current.i]}: closest to #${rank[current.near[0]]}, $\\rho = ${two(current.near[1])} < ${bar}$. A different idea: **kept.**`
        : `#${rank[current.i]}: $\\rho = ${two(current.near[1])} \\ge ${bar}$ with #${rank[current.near[0]]}. A copy: **dropped.**`
    : 'No decision yet.';
  const pool = decisions.filter((d, r) => done(r) && d.keep).map((d) => `#${rank[d.i]}`);

  const state = (i) => {
    const r = rank[i] - 1;
    if (r === at) return 'now';
    if (!done(r)) return 'open';
    return decisions[r].keep ? 'kept' : 'dropped';
  };
  const cellClass = (i, j) => {
    const names = ['cell'];
    if (current && i === current.i && keptBy(at).includes(j)) {
      names.push(corr[i][j] >= bar ? 'fail' : 'pass');
      if (current.near && j === current.near[0]) names.push('near');
    }
    if ([i, j].some((k) => state(k) === 'dropped')) names.push('out');
    return names.join(' ');
  };

  return (
    <div className="curate">
      <table className="curate-list">
        <thead>
          <tr>
            <th>#</th>
            <th>Factor</th>
            <th>
              <Rich text={strength ?? 't'} />
            </th>
            <th>Decision</th>
          </tr>
        </thead>
        <tbody>
          {decisions.map((d, r) => (
            <tr
              key={d.i}
              className={[state(d.i), done(r) && (d.keep ? 'yes' : 'no')].filter(Boolean).join(' ')}
              onClick={
                walk &&
                ((e) => {
                  if (e.target.closest('.term, .card-link, a')) return; // a name that explains itself keeps its own click
                  walk.pick(r);
                })
              }
            >
              <td>{r + 1}</td>
              <td>
                {termOf(factors[d.i]) ? (
                  <TermLink term={termOf(factors[d.i])} Rich={Rich}>
                    <code>{factors[d.i].name}</code>
                  </TermLink>
                ) : (
                  <code>{factors[d.i].name}</code>
                )}
              </td>
              <td>
                <span className="curate-t">
                  <span className="curate-bar" style={{ width: `${(60 * factors[d.i].t) / maxT}px` }} />
                  {factors[d.i].t.toFixed(1)}
                </span>
              </td>
              <td className="curate-verdict">{done(r) ? (d.keep ? '✓ good pool' : `✗ copy of #${rank[d.near[0]]}`) : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {flag && <p className="p1-flag curate-flag">{flag}</p>}
      <div className="curate-side">
        {caption && (
          <p className="curate-caption">
            <Rich text={caption} />
          </p>
        )}
        <div className="curate-matrix" style={{ gridTemplateColumns: `repeat(${order.length + 1}, 1fr)` }}>
          <span className="head" />
          {order.map((j) => (
            <span key={`h${j}`} className={`head ${state(j)}`}>
              {rank[j]}
            </span>
          ))}
          {order.map((i) => [
            <span key={`r${i}`} className={`head ${state(i)}`}>
              {rank[i]}
            </span>,
            ...order.map((j) =>
              i === j ? (
                <span key={`${i}-${j}`} className="cell self" />
              ) : (
                <span key={`${i}-${j}`} className={cellClass(i, j)} style={{ background: `rgb(169 203 188 / ${(0.06 + 0.5 * corr[i][j]).toFixed(2)})` }}>
                  {two(corr[i][j]).replace(/^0/, '')}
                </span>
              ),
            ),
          ])}
        </div>
        <p className="curate-note">
          <Rich text={note} />
        </p>
        <p className="curate-pool">
          Good pool: {pool.length ? pool.join(', ') : 'empty'}
        </p>
      </div>
    </div>
  );
}

export function Block({ block, onZoom }) {
  if (block.h) return <h4>{block.h}</h4>;
  if (block.p) {
    return (
      <p>
        <Rich text={block.p} />
      </p>
    );
  }
  if (block.flag) {
    return (
      <p className="p1-flag">
        <Rich text={block.flag} />
      </p>
    );
  }
  if (block.math) return <Formula tex={block.math} />;
  if (block.ul) {
    return (
      <ul>
        {block.ul.map((item) => (
          <li key={item}>
            <Rich text={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.code && block.lang === 'text') {
    return (
      <pre>
        <code className="language-text">{marked(block.code)}</code>
      </pre>
    );
  }
  if (block.code) {
    // `terms`, name -> 'term:id': a name of the code that explains itself, in a window that shows the code of its entry
    const wrap =
      block.terms &&
      ((name, node, key) => {
        const target = /^term:([\w-]+)$/.exec(block.terms[name] ?? '');
        return target ? (
          <TermLink key={`term-${key}`} term={target[1]} Rich={Rich} code>
            {node}
          </TermLink>
        ) : undefined;
      });
    return (
      <pre>
        <Code className={`language-${block.lang ?? 'python'}`} wrap={wrap}>
          {block.code}
        </Code>
      </pre>
    );
  }
  if (block.steps) return <Steps steps={block.steps} />;
  if (block.curate) return <Curate curate={block.curate} />;
  if (block.luck) return <Luck luck={block.luck} />;
  if (block.reveal) return <RevealTable reveal={block.reveal} Rich={Rich} />;
  if (block.icplot) return <IcPlot icplot={block.icplot} />;
  if (block.gate) return <GatePlot gate={block.gate} Rich={Rich} />;
  if (block.def) {
    return (
      <div className="fw-def">
        <p className="fw-def-name">
          <strong>Definition</strong> (<Rich text={block.def} />).
        </p>
        {block.blocks.map((b, i) => (
          <Block key={i} block={b} onZoom={onZoom} />
        ))}
      </div>
    );
  }
  if (block.fold) {
    return (
      <Fold label={block.fold}>
        {block.blocks.map((b, i) => (
          <Block key={i} block={b} onZoom={onZoom} />
        ))}
      </Fold>
    );
  }
  if (block.fig && block.spots) return <Spots block={block} onZoom={onZoom} />;
  if (block.fig) {
    return (
      <img
        className="p1-figure"
        src={block.fig}
        alt={block.alt}
        style={{ aspectRatio: block.ratio }}
        title="Click to enlarge"
        onClick={() => onZoom(block)}
      />
    );
  }
  if (block.table) {
    const { head, rows, numeric, className } = block.table;
    return (
      <table className={[numeric && 'numeric', className].filter(Boolean).join(' ') || undefined}>
        <thead>
          <tr>
            {head.map((cell, i) => (
              <th key={i}>
                <Rich text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, n) => (
            // by its place and its first cell: two rows may start with the same words (the same year)
            <tr key={`${n}-${row[0]}`}>
              {row.map((cell, i) => (
                <td key={i}>
                  <Rich text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (block.tech) {
    return (
      <p>
        The code is in <img className="p1-logo python" src={pythonLogo} alt="Python" /> and uses{' '}
        <CardLink card="ta-graph">
          <img className="p1-logo" src={langgraphLogo} alt="LangGraph" />
        </CardLink>
        . We read release v0.1.0 (June 2025).
      </p>
    );
  }
  if (import.meta.env.DEV) console.warn('A block of no known kind:', block);
  return null;
}

