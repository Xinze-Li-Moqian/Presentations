import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CARDS as LIBRARY } from '../library/index.js';
import { usedInWalks } from '../library/usage.js';
import { BLOCKS, Block, Rich } from './Blocks.jsx';
import { CardContext, useCard } from './cardContext.js';
import { CardLink } from './CardLink.jsx';
import { IconButton } from './Icon.jsx';
import { Sources, UsedIn } from './Term.jsx';
import './card.css';

export { CardLink, useCard };

/*
 * Cards: asides that open over a page from a link in its text.
 *
 * A card covers most of the page, which blurs behind it, and has pages of its own. While it is open it takes
 * the keys: Right / Down / Space / Enter turn to the next page, Left / Up / Backspace to the one before, and
 * either one past the end closes it; Escape closes it, and so does a click outside it.
 *
 * Writing a card: give an entry of the library (src/library/, its rules in LIBRARY.md) its pages; the file name is
 * the card's name. As Card.jsx receives it, an entry is
 *
 *   export default {
 *     kicker: 'Background',                         // optional, over the title
 *     title: 'FutureX: testing on the future itself',
 *     slides: [
 *       { title: 'A live benchmark', blocks: [{ p: '...' }, { ul: ['...'] }], source: '...' },
 *       { title: 'Two roads', cols: [[...blocks], [...blocks]], grid: '1.3fr 1fr', source: '...' },
 *     ],
 *   };
 *
 * and link to it from any text: [FutureX](card:futurex), or [the ratio](card:grpo#4) for its fourth page.
 * The blocks are those of Blocks.jsx (text, lists, red remarks, tables, TeX, code, pictures); in text, table
 * cells, slide titles and the source, $...$ is inline TeX and citations link to arXiv.
 *
 * A page does not scroll. One that runs a little long is shrunk to fit (down to 80%); one that still does not
 * fit is marked in red, and named in the console, while developing. In development the console also names
 * links to cards that do not exist and blocks of a kind Blocks.jsx does not know.
 *
 * Use: <CardProvider resetKey={stop}> inside the element the card is to cover (it must be positioned); a walk
 * (pages/FigureWalk.jsx) has one. `cards` adds cards of its own to the library. `resetKey`: a card left open
 * closes when it changes. useCard() gives { open(id, page), close(), has(id) } for opening a card in other ways.
 */
export function CardProvider({ cards, resetKey, children }) {
  const all = useMemo(() => (cards ? { ...LIBRARY, ...cards } : LIBRARY), [cards]);
  const [state, setState] = useState(null); // { id, page }
  const [zoomed, setZoomed] = useState(null);
  const open = useCallback((id, page = 0) => all[id] && setState({ id, page: Math.min(page, all[id].slides.length - 1) }), [all]);
  const close = useCallback(() => {
    setState(null);
    setZoomed(null);
  }, []);
  const value = useMemo(() => ({ open, close, has: (id) => Boolean(all[id]) }), [open, close, all]);

  useEffect(close, [resetKey, close]);
  useEffect(() => {
    if (import.meta.env.DEV) check(all);
  }, [all]);

  // The keys, before the page sees them (capture), while a card is open.
  useEffect(() => {
    if (!state) return undefined;
    const n = all[state.id].slides.length;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Let a focused control handle its native activation inside the dialog.
      if (!zoomed && [' ', 'Enter'].includes(e.key) && e.target.closest?.('.card button, .card a')) return;
      const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key);
      const back = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key);
      if (!next && !back && e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (zoomed) return setZoomed(null);
      if (e.key === 'Escape') return close();
      const page = state.page + (next ? 1 : -1);
      if (page < 0 || page >= n) close();
      else setState({ ...state, page });
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [state, zoomed, all, close]);

  return (
    <CardContext.Provider value={value}>
      {children}
      {state && (
        <Card
          id={state.id}
          card={all[state.id]}
          page={state.page}
          onPage={(page) => setState({ ...state, page })}
          onClose={close}
          onZoom={setZoomed}
        />
      )}
      {zoomed && (
        <div className="card-zoom" onClick={() => setZoomed(null)}>
          <img src={zoomed.fig} alt={zoomed.alt} />
        </div>
      )}
    </CardContext.Provider>
  );
}

const SHRINK = [1, 0.96, 0.92, 0.88, 0.84, 0.8];

/** The card itself: a head with its title and a dot for each page, the page, and a foot to turn pages. */
function Card({ id, card, page, onPage, onClose, onZoom }) {
  const slide = card.slides[page];
  const Content = slide.component;
  const last = card.slides.length - 1;
  const columns = slide.cols ?? [slide.blocks ?? []];
  const dialog = useRef(null);
  const box = useRef(null);
  const fit = useRef(null);
  const [shown, setShown] = useState(null); // the panel open under the head: 'sources' or 'used-in'
  const toggle = (name) => setShown((now) => (now === name ? null : name));
  const used = usedInWalks(id);
  const refs = card.refs ?? [];

  useLayoutEffect(() => {
    const trigger = document.activeElement;
    dialog.current?.focus({ preventScroll: true });
    return () => trigger?.focus({ preventScroll: true });
  }, []);

  const keepDialogKeys = (e) => {
    if (e.key === 'f') return; // fullscreen is available throughout the presentation
    e.stopPropagation(); // the slide underneath also listens for presentation keys
    if (e.key !== 'Tab') return;
    const controls = dialog.current.querySelectorAll('button:not(:disabled), a[href]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (e.shiftKey && [dialog.current, first].includes(e.target)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && e.target === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  // Shrink the page until it fits, down and across, and say so if it never does.
  useLayoutEffect(() => {
    if (!dialog.current.contains(document.activeElement)) dialog.current.focus({ preventScroll: true });
    const fitPage = () => {
      if (!box.current || !fit.current) return;
      const over = () => Math.max(box.current.scrollHeight - box.current.clientHeight, box.current.scrollWidth - box.current.clientWidth);
      let k = 0;
      do fit.current.style.zoom = SHRINK[k];
      while (over() > 1 && ++k < SHRINK.length);
      const overflow = over() > 1;
      box.current.classList.toggle('card-overflow', import.meta.env.DEV && overflow);
      if (import.meta.env.DEV && overflow) console.warn(`Card "${id}", page ${page + 1}: ${over()}px too long, even at 80%. Split it or shorten it.`);
    };
    fitPage();
    const watch = new ResizeObserver(fitPage);
    watch.observe(box.current);
    watch.observe(fit.current); // a fold opened on the page: shrunk again
    document.fonts?.ready.then(fitPage);
    return () => watch.disconnect();
  }, [id, page, Content]);

  return (
    <div className="card-back" onClick={onClose}>
      <div ref={dialog} className="card" data-kind={card.kind} role="dialog" aria-modal="true" aria-label={card.title} tabIndex={-1} onClick={(e) => e.stopPropagation()} onKeyDown={keepDialogKeys}>
        <div className="card-head">
          {card.kicker && <span className="card-kicker">{card.kicker}</span>}
          <b>{card.title}</b>
          {last > 0 && (
            <div className={slide.choice ? 'card-choices' : 'card-dots'}>
              {card.slides.map((s, i) => (
                <button key={i} type="button" className={i === page ? 'on' : undefined} onClick={() => onPage(i)} aria-current={i === page ? 'page' : undefined} aria-label={s.choice ?? `Page ${i + 1}`}>{s.choice}</button>
              ))}
            </div>
          )}
          <span className="card-actions">
            {refs.length > 0 && (
              <IconButton icon="sources" count={refs.length} label={refs.length === 1 ? 'Source' : `Sources (${refs.length})`} expanded={shown === 'sources'} onClick={() => toggle('sources')} />
            )}
            {used.length > 0 && (
              <IconButton icon="used-in" count={used.length} label={`Used in ${used.length} ${used.length === 1 ? 'place' : 'places'}`} expanded={shown === 'used-in'} onClick={() => toggle('used-in')} />
            )}
            <IconButton icon="close" label="Close" className="card-close" onClick={onClose} />
          </span>
        </div>
        {shown === 'sources' && <Sources refs={refs} className="card-panel" />}
        {shown === 'used-in' && <UsedIn id={id} used={used} className="card-panel" />}
        <div ref={box} key={page} className="card-page">
          <div ref={fit}>
            {slide.title && (
              <h3>
                <Rich text={slide.title} />
              </h3>
            )}
            {Content ? (
              <Content {...slide.props} />
            ) : (
              <div className="card-cols" style={slide.cols ? { gridTemplateColumns: slide.grid ?? `repeat(${columns.length}, 1fr)` } : undefined}>
                {columns.map((blocks, c) => (
                  <div key={c}>
                    {blocks.map((block, i) => (
                      <Block key={i} block={block} onZoom={onZoom} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="card-foot">
          <span className="card-source">{slide.source && <Rich text={slide.source} />}</span>
          {last > 0 && (
            <div className="card-steps">
              <button type="button" disabled={page === 0} onClick={() => onPage(page - 1)} aria-label="Back">
                ‹
              </button>
              <span>
                {page + 1} / {last + 1}
              </span>
              <button type="button" onClick={() => (page === last ? onClose() : onPage(page + 1))} aria-label={page === last ? 'Close' : 'Next'}>
                ›
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** In development: say what is wrong with a card, so that it is not found by looking. */
function check(cards) {
  for (const [id, card] of Object.entries(cards)) {
    const say = (what) => console.warn(`Card "${id}": ${what}`);
    if (!card?.title) say('no title');
    if (!Array.isArray(card?.slides) || !card.slides.length) {
      say('no slides');
      continue;
    }
    card.slides.forEach((slide, n) => {
      if (slide.component) return;
      const blocks = slide.cols ? slide.cols.flat() : slide.blocks;
      if (!blocks) return say(`page ${n + 1} has neither blocks nor cols`);
      for (const block of blocks) {
        const kind = Object.keys(block).find((k) => BLOCKS.includes(k));
        if (!kind) say(`page ${n + 1}: a block of no known kind (${Object.keys(block).join(', ')}); the kinds are ${BLOCKS.join(', ')}`);
      }
    });
  }
}
