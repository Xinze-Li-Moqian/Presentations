import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Block, Formula, Rich, StepContext, stepsOf } from '../components/Blocks.jsx';
import { CardProvider, useCard } from '../components/Card.jsx';
import { landing } from '../components/landing.js';
import { TermSpot } from '../components/Term.jsx';
import { TERMS } from '../library/index.js';
import { HEIGHT, Stage, WIDTH } from '../site/Stage.jsx';
import REGIONS from '../figures/dark/regions.json';

// A walk through the figures of a paper, as one page. The figures are the paper's own, on the dark ground
// of the site (scripts/figures.py), and every module of them is a button. At each stop the modules it is
// about are lit, in one colour, and the rest of the figure is dimmed; the figure that details them opens
// below the main one; the text, code and pictures of the stop are in a panel beside or under them.
//
// `content` is { FIGURES, MAIN, STOPS, CHAPTERS, OPEN } (see part2/content.js):
//   FIGURES  id -> { src, name (its entry in regions.json), alt }
//   MAIN     the id of the figure that is always on the page (a stop can put another in its place: `main`)
//   OPEN     figure id -> region id -> the stop a click on that module goes to
// A stop is { id, chapter, title, layout, main, mark, detail, blocks | cols + grid, source }:
//   main     the id of a figure that takes the place of the main one on this stop; `mark` then names its modules
//   layout   'bottom': the figure over a panel; 'side': a panel on the left, the figures on the right;
//            'detail': a short panel and the main figure side by side, the detail figure across the page under them
//   mark     the modules of the main figure to light: a list of region ids (in the colour `tone`), or
//            { tone: [ids], ... } for several colours
//   detail   { fig, mark, tone }: the figure that opens under the main one, and the modules of it to light;
//            or { math: [{ label, tex, wide }] }: formulas that open there instead, two to a row (a wide one alone)
// A block of the panel can also be { math } (TeX).
// A block { steps: [{ who, what, mark }] } makes the stop a small walk of its own: the arrow keys light its steps one
// after the other (the modules each `mark` names) before they turn the page, and a click on a step lights it.
// A step can name modules as `quiet`: lit, without the arrows that point into them.
// Any block that has steps of its own does the same (stepsOf in Blocks.jsx: a { curate } block, one step per decision).
// A link in the text, [words](card:id), opens the card of an entry of src/library/ over the page (components/Card.jsx); CARDS
// (optional) adds cards that only this walk uses.
// A mark can also name a line of a figure (its `paths` in regions.json), which is lit along its length.
// The arrows of a figure (its `arrows` in regions.json, found by scripts/figures.py) light up by themselves
// when they point into a lit module, or when both the modules they join are lit.

const BAR = 52;
const GAP = 14;
const EDGE = 20;
const SIDE = 560; // the width of a panel on the left
const SHRINK = [1, 0.96, 0.92, 0.88, 0.84, 0.8]; // as for a card: the text of a panel that does not fit is shrunk, to 80%
const TONES = {
  accent: '#c6ff00', // a lit module: fluorescent yellow-green, apart from the red and green the figures use for sell and buy
  sft: '#e9cf9b',
  rft: '#a9cbbc',
  data: '#bfb6b2',
  bull: '#80dca9',
  bear: '#e0434f',
  trader: '#d99a5b',
};

/** The marks of a stop as a list of [region id, colour]. */
function marksOf(mark, tone) {
  if (!mark) return [];
  if (Array.isArray(mark)) return mark.map((id) => [id, TONES[tone ?? 'accent'] ?? tone]);
  return Object.entries(mark).flatMap(([t, ids]) => ids.map((id) => [id, TONES[t] ?? t]));
}

/** The largest box of the given aspect that fits in `area`, centred across, and at its top or (`middle`) centred down. */
function fit(area, aspect, middle = false) {
  let w = area.w;
  let h = w / aspect;
  if (h > area.h) {
    h = area.h;
    w = h * aspect;
  }
  return { x: area.x + (area.w - w) / 2, y: area.y + (middle ? (area.h - h) / 2 : 0), w, h };
}

/**
 * One figure, with its modules as buttons. `marks` are lit and the rest is dimmed;
 * `open` (region id -> stop id) are the modules a click goes somewhere from. A module can open a card instead of
 * going to a stop: its target is then written as in a link, 'card:ta-risk' or 'card:ta-risk#2' for its second page.
 * With 'term:execution' it explains itself instead, in the small window of that term (components/Term.jsx).
 */
function Figure({ fig, box, marks, open, onOpen, picked, quiet = [] }) {
  const card = useCard();
  const press = (id) => {
    const link = /^card:([\w-]+)(?:#(\d+))?$/.exec(open[id]);
    if (link) card.open(link[1], link[2] ? link[2] - 1 : 0);
    else onOpen(open[id], id);
  };
  const { size, regions, paths = {}, arrows = [] } = REGIONS[fig.name];
  const [W, H] = size;
  const pad = Math.max(W, H) * 0.004;
  // the module clicked to get here is lit too, in the colour of the stop, if the stop does not light it already
  const all = picked && regions[picked] && !marks.some(([id]) => id === picked) ? [...marks, [picked, marks[0]?.[1] ?? TONES.accent]] : marks;
  const lit = all.filter(([id]) => regions[id]);
  const litPaths = all.filter(([id]) => paths[id]); // lines of the figure lit along their length
  // an arrow of the figure is lit when it points into a lit module, in its colour, or when it touches two of
  // the lit modules, in the colour of the first: a box
  // when one of its ends is at it, a label (a small module, such as "If Correct") when it runs by it
  const near = pad * 1.5;
  const label = H * 0.09; // a label is one line of words: lower than any box
  const litArrows = arrows.flatMap((arrow, i) => {
    const [ax, ay, aw, ah] = arrow.box;
    const hit = lit.filter(([id]) => {
      const [x, y, w, h] = regions[id];
      if (h < label) return ax <= x + w + near && x <= ax + aw + near && ay <= y + h + near && y <= ay + ah + near;
      return arrow.pts.some(([px, py]) => px >= x - near && px <= x + w + near && py >= y - near && py <= y + h + near);
    });
    // or when it points into a lit module: what feeds the step a stop is about
    const into = lit.find(([id]) => {
      if (quiet.includes(id)) return false; // lit, but what feeds it is not the point (a step that reads from it)
      const [x, y, w, h] = regions[id];
      return (arrow.heads ?? []).some(([hx, hy]) => hx >= x - near && hx <= x + w + near && hy >= y - near && hy <= y + h + near);
    });
    if (into) return [[i, arrow, into[1]]];
    return hit.length >= 2 ? [[i, arrow, hit[0][1]]] : [];
  });
  const spots = Object.keys(open ?? {})
    .filter((id) => regions[id])
    .sort((a, b) => regions[b][2] * regions[b][3] - regions[a][2] * regions[a][3]); // the smaller on top
  const maskId = `mask-${fig.name}`;
  const rect = (id, extra = 0) => {
    const [x, y, w, h] = regions[id];
    return { x: x - pad - extra, y: y - pad - extra, width: w + 2 * (pad + extra), height: h + 2 * (pad + extra) };
  };
  return (
    <div className="fw-fig" style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
      <img src={fig.src} alt={fig.alt} draggable="false" />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={-W} y={-H} width={3 * W} height={3 * H}>
            <rect x={-W} y={-H} width={3 * W} height={3 * H} fill="white" />
            {lit.map(([id]) => (
              <rect key={id} {...rect(id)} rx={pad * 2} fill="black" />
            ))}
          </mask>
        </defs>
        <rect
          className="fw-dim"
          x={-pad * 3}
          y={-pad * 3}
          width={W + pad * 6}
          height={H + pad * 6}
          mask={`url(#${maskId})`}
          style={{ opacity: lit.length ? 1 : 0 }}
        />
        {litArrows.map(([i, arrow, colour]) =>
          arrow.line ? (
            // a line drawn as a stroke, with its head (a figure drawn here, not converted)
            <g key={`arrow-${i}`} className="fw-arrow" style={{ color: colour }}>
              <path d={arrow.d} className="fw-arrow-line" style={{ stroke: colour, strokeDasharray: arrow.dashed ? '4 3' : undefined }} />
              <path d={arrow.head} style={{ fill: colour }} />
            </g>
          ) : (
            <path
              key={`arrow-${i}`}
              className="fw-arrow"
              d={arrow.d}
              transform={arrow.at ? `translate(${arrow.at[0]} ${arrow.at[1]})` : undefined}
              style={{ fill: colour, color: colour }}
            />
          ),
        )}
        {litPaths.map(([id, colour]) => (
          <path key={id} className="fw-line" d={paths[id]} style={{ stroke: colour, color: colour }} />
        ))}
        {lit.map(([id, colour], i) => (
          <rect
            key={id}
            className="fw-mark"
            {...rect(id)}
            rx={pad * 2}
            style={{ stroke: colour, color: colour, animationDelay: `${i * 70}ms` }}
          />
        ))}
        {spots.map((id) => {
          const term = /^term:([\w-]+)$/.exec(open[id]);
          if (term) {
            const at = rect(id);
            return <TermSpot key={id} entry={TERMS[term[1]]} box={[at.x, at.y, at.width, at.height]} rx={pad * 2} Rich={Rich} />;
          }
          return (
            <rect key={id} className="fw-spot" {...rect(id)} rx={pad * 2} onClick={() => press(id)}>
              <title>{id}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * `route` is the address of the page (its stops are `route/1`, `route/2`, ...), `title` what the bar
 * says. `start` is the stop to open at (0-based). `onLeave(direction)` is called when the arrow keys step
 * past the first (-1) or the last (+1) stop.
 */
export function FigureWalk({ content, route, title, start = 0, onLeave }) {
  const { FIGURES, MAIN, STOPS, CHAPTERS, OPEN, CARDS } = content;
  const LAST = STOPS.length - 1;
  const INDEX_OF = Object.fromEntries(STOPS.map((s, i) => [s.id, i]));
  const FIRST_OF = Object.fromEntries(CHAPTERS.map((c) => [c, STOPS.findIndex((s) => s.chapter === c)]));

  const [index, setIndex] = useState(() => Math.min(Math.max(start, 0), LAST));
  const [zoomed, setZoomed] = useState(null);
  const [boxes, setBoxes] = useState(null);
  const panelRef = useRef(null);
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    document.fonts?.ready.then(() => setFontsReady(true));
  }, []);
  // A link to another stop of this walk (a "Used in" line, say) changes the address: go there.
  useEffect(() => {
    const onHash = () => {
      const m = window.location.hash.match(/^#\/(.+)\/(\d+)$/);
      if (m && `#/${m[1]}` === route) setIndex(Math.min(Math.max(Number(m[2]) - 1, 0), LAST));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [route, LAST]);
  // Arrived from a "Used in" line: mark the place on this stop that names the entry, for a moment.
  const land = useCallback(() => {
    if (!landing.id) return;
    const id = landing.id;
    landing.id = null;
    const at = panelRef.current?.querySelector(`[data-term="${id}"], [data-card="${id}"]`);
    if (!at) return;
    at.classList.remove('landed');
    void at.offsetWidth; // restart the mark if it is already there
    at.classList.add('landed');
    setTimeout(() => at.classList.remove('landed'), 2600);
  }, []);
  useEffect(() => {
    if (boxes) land();
  }, [index, boxes, land]);
  useEffect(() => {
    window.addEventListener('walk-land', land);
    return () => window.removeEventListener('walk-land', land);
  }, [land]);
  const stop = STOPS[index];
  const mainId = stop.main ?? MAIN; // the figure in the main place on this stop
  const detail = stop.detail?.fig ? FIGURES[stop.detail.fig] : null;
  const formulas = stop.detail?.math ?? null;

  // the module last clicked, { fig, id, index }: lit on the stop the click went to, until the walk moves on
  const [picked, setPicked] = useState(null);
  // the steps of this stop, if it has a block { steps }, and the one that is lit: { index, n }, or the whole stop
  const steps = (stop.blocks ?? stop.cols.flat()).map(stepsOf).find(Boolean) ?? null;
  const [stepAt, setStepAt] = useState(null);
  const step = steps && stepAt?.index === index && stepAt.n < steps.length ? stepAt.n : null;
  const pickStep = useCallback((n) => setStepAt((at) => (at?.index === index && at.n === n ? null : { index, n })), [index]);
  const go = useCallback((n) => {
    setPicked(null);
    setStepAt(null);
    setIndex(Math.min(Math.max(n, 0), LAST));
  }, [LAST]);
  const openFrom = (fig) => (target, region) => {
    if (!target || INDEX_OF[target] === undefined) return;
    setPicked({ fig, id: region, index: INDEX_OF[target] });
    setIndex(INDEX_OF[target]);
  };
  const pickedOn = (fig) => (picked && picked.index === index && picked.fig === fig ? picked.id : null);

  // Where the figures go: in the room the panel leaves, which is measured once it is laid out.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    // Shrink the text of the panel until it fits, across and down; in development, say so if it never does.
    const body = panel.querySelector('.p1-body');
    const over = () => Math.max(panel.scrollHeight - panel.clientHeight, panel.scrollWidth - panel.clientWidth);
    let k = 0;
    do body.style.zoom = SHRINK[k];
    while (over() > 1 && ++k < SHRINK.length);
    if (import.meta.env.DEV && over() > 1) console.warn(`${title}, stop ${index + 1}: ${over()}px too big, even at 80%. Shorten it.`);
    const p = { x: panel.offsetLeft, y: panel.offsetTop, w: panel.offsetWidth, h: panel.offsetHeight };
    const aspectOf = (fig) => REGIONS[fig.name].size[0] / REGIONS[fig.name].size[1];
    const main = aspectOf(FIGURES[mainId]);
    const top = BAR + 10;
    let mainBox;
    let detailBox = null;
    if (stop.layout === 'bottom') {
      mainBox = fit({ x: EDGE, y: top, w: WIDTH - 2 * EDGE, h: p.y - GAP - top }, main, true);
    } else if (stop.layout === 'side') {
      const column = { x: EDGE + SIDE + GAP + 6, y: top, w: WIDTH - EDGE - (EDGE + SIDE + GAP + 6), h: HEIGHT - EDGE - top };
      if (detail || formulas) {
        mainBox = fit({ ...column, h: column.h * 0.42 }, main);
        const y = mainBox.y + mainBox.h + GAP;
        const room = { ...column, y, h: HEIGHT - EDGE - y };
        detailBox = detail ? fit(room, aspectOf(detail), true) : room;
      } else {
        mainBox = fit(column, main);
      }
    } else {
      const x = EDGE + SIDE + GAP + 6;
      mainBox = fit({ x, y: top, w: WIDTH - EDGE - x, h: 260 }, main);
      const gapBelowStage = stop.detail?.examples ? 10 : GAP + 4;
      const y = Math.max(mainBox.y + mainBox.h, p.y + p.h) + gapBelowStage;
      const room = { x: EDGE, y, w: WIDTH - 2 * EDGE, h: HEIGHT - EDGE - y };
      if (detail) detailBox = fit(room, aspectOf(detail), true);
      else if (formulas) detailBox = room;
    }
    // a lone figure in the middle of the room it has, not at the top of it
    if (stop.layout === 'side' && !detail) mainBox.y = top + (HEIGHT - EDGE - top - mainBox.h) / 3;
    setBoxes({ main: mainBox, detail: detailBox });
    window.history.replaceState(null, '', `${route}/${index + 1}`);
  }, [index, stop, detail, formulas, FIGURES, mainId, route, title, fontsReady]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' && e.target.closest?.('a[href]')) return;
      if (zoomed) {
        if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          setZoomed(null);
        }
        return;
      }
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Enter':
          e.preventDefault();
          if (steps && (step ?? -1) < steps.length - 1) setStepAt({ index, n: (step ?? -1) + 1 }); // the next step of this stop
          else if (index === LAST) onLeave?.(1);
          else go(index + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          e.preventDefault();
          if (step !== null) setStepAt(step > 0 ? { index, n: step - 1 } : null); // the step before, then the whole stop
          else if (index === 0) onLeave?.(-1);
          else go(index - 1);
          break;
        case 'Home':
          go(0);
          break;
        case 'End':
          go(LAST);
          break;
        case 'f':
          if (document.fullscreenElement) document.exitFullscreen();
          else document.documentElement.requestFullscreen?.();
          break;
        default:
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, zoomed, go, onLeave, LAST, steps, step]);

  // Blur after a click so that the arrow keys keep working.
  const press = (action) => (e) => {
    e.currentTarget.blur();
    action();
  };

  const columns = stop.layout === 'bottom' && stop.cols ? stop.cols : [stop.blocks ?? stop.cols.flat()];

  return (
    <Stage className="fw">
      <CardProvider cards={CARDS} resetKey={index}>
      {boxes && (
        <>
          <Figure key={mainId} fig={FIGURES[mainId]} box={boxes.main} marks={step !== null && steps[step].mark ? marksOf(steps[step].mark, stop.tone) : marksOf(stop.mark, stop.tone)} quiet={step !== null ? steps[step].quiet : undefined} open={OPEN[mainId]} onOpen={openFrom(mainId)} picked={pickedOn(mainId)} />
          {detail && boxes.detail && (
            <Figure
              key={stop.detail.fig}
              fig={detail}
              box={boxes.detail}
              marks={marksOf(stop.detail.mark, stop.detail.tone ?? stop.tone)}
              open={OPEN[stop.detail.fig]}
              onOpen={openFrom(stop.detail.fig)}
              picked={pickedOn(stop.detail.fig)}
            />
          )}
          {formulas && boxes.detail && (
            <div
              key={`math-${stop.id}`}
              className={formulas.length <= 2 ? 'fw-formulas few' : 'fw-formulas'}
              style={{ left: boxes.detail.x, top: boxes.detail.y, width: boxes.detail.w, height: boxes.detail.h }}
            >
              {stop.detail.examples && (
                <div className="fw-stage-examples" role="group" aria-label="Score an example">
                  <span>Score an example</span>
                  <Rich text={stop.detail.examples} />
                </div>
              )}
              {formulas.map((f) => (
                <div key={f.tex} className={f.wide ? 'fw-formula wide' : 'fw-formula'}>
                  {f.label && <h4>{f.label}</h4>}
                  <Formula tex={f.tex} />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="p1-bar">
        <a href="#/">← Presentations</a>
        <b>{title}</b>
        <nav>
          {CHAPTERS.map((chapter) => (
            <button
              key={chapter}
              className={chapter === stop.chapter ? 'on' : undefined}
              onClick={press(() => go(FIRST_OF[chapter]))}
            >
              {chapter}
            </button>
          ))}
        </nav>
        <div className="p1-steps">
          <button disabled={index === 0} onClick={press(() => go(index - 1))} aria-label="Back">
            ‹
          </button>
          <span>
            {index + 1} / {STOPS.length}
          </span>
          <button disabled={index === LAST} onClick={press(() => go(index + 1))} aria-label="Next">
            ›
          </button>
        </div>
      </div>

      <div ref={panelRef} className={`p1-panel fw-panel ${stop.layout}`}>
        <div className="p1-head">
          <b>{stop.title}</b>
        </div>
        <div
          className="p1-body"
          style={stop.layout === 'bottom' && stop.cols ? { display: 'grid', gridTemplateColumns: stop.grid } : undefined}
        >
          <StepContext.Provider value={steps ? { step, pick: pickStep } : null}>
            {columns.map((blocks, c) => (
              <div key={c} className="p1-col">
                {blocks.map((block, i) => (
                  <Block key={i} block={block} onZoom={setZoomed} />
                ))}
              </div>
            ))}
          </StepContext.Provider>
        </div>
        <div className="p1-source">{stop.source && <Rich text={stop.source} />}</div>
      </div>

      {zoomed && (
        <div className="p1-zoom" onClick={() => setZoomed(null)}>
          <img src={zoomed.fig} alt={zoomed.alt} />
        </div>
      )}
      </CardProvider>
    </Stage>
  );
}
