import { useEffect, useMemo, useRef, useState } from 'react';
import { GitHubLink, HomeLink } from '../site/Links.jsx';
import { CardProvider } from '../components/Card.jsx';
import { Rich } from '../components/Blocks.jsx';
import { TermLink } from '../components/Term.jsx';
import { Icon } from '../components/Icon.jsx';
import { LIBRARY } from '../library/index.js';
import { facet, label, search, table, TALKS } from '../library/table.js';
import '../site/library.css';

// The index of the site, and of everything the talks hold: one table (library/table.js), seen in several ways.
//
//   #/                         the talks, as they are given
//   #/library/<view>?q=&...    papers, topics, organizations, years, or everything, with filters
//
// Search is scoped to the library; a filter (?topic=, ?org=, ?kind=, ?year=, ?talk=) narrows the table of
// everything. Every name opens its window (a click pins it; the window opens the card), and a slide goes to its stop.

const VIEWS = [
  ['papers', 'Papers'],
  ['topics', 'Topics'],
  ['organizations', 'Organizations'],
  ['years', 'Years'],
  ['everything', 'Everything'],
];
const FILTERS = ['kind', 'talk', 'topic', 'org', 'year'];
const COLUMN = { kind: 'kind', talk: 'talks', topic: 'topics', org: 'orgs', year: 'year' };
const FACET_NAME = { kind: 'Kind', talk: 'Talk', topic: 'Topic', org: 'Organization', year: 'Year' };
const ORDER = ['Paper', 'Concept', 'Metric', 'Method', 'Model', 'Dataset', 'Walkthrough', 'Slide', 'Institution', 'Rule', 'Organization', 'Topic', 'Reference'];
const PLURAL = {
  Walkthrough: 'Walkthroughs',
  Paper: 'Papers',
  Concept: 'Concepts',
  Metric: 'Metrics',
  Method: 'Methods',
  Model: 'Models',
  Dataset: 'Datasets',
  Institution: 'Institutions',
  Rule: 'Rules',
  Reference: 'Sources',
  Slide: 'Slides',
  Organization: 'Organizations',
  Topic: 'Topics',
};
const TALK = Object.fromEntries(TALKS.map((t) => [t.id, t]));
// what the talks themselves make (their slides and walkthroughs) and the axes of the table: not the work of an
// organization or of a year, so not listed under one (the table of everything still filters them by both)
const OURS = ['Slide', 'Walkthrough', 'Organization', 'Topic'];
const NONE = Object.fromEntries(FILTERS.map((f) => [f, []]));

function readHash() {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?');
  const [section, view] = path.split('/');
  if (section !== 'library' || view === 'talks') return { view: 'talks' };
  const params = new URLSearchParams(query);
  return {
    view: VIEWS.some(([v]) => v === view) ? view : 'everything',
    q: params.get('q') ?? '',
    filters: Object.fromEntries(FILTERS.map((f) => [f, params.getAll(f)])),
  };
}

function hashOf({ view, q, filters }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  for (const f of FILTERS) for (const v of filters[f] ?? []) params.append(f, v);
  const query = params.toString();
  return `#/library/${view}${query ? `?${query}` : ''}`;
}

export function Home() {
  const [state, setState] = useState(readHash);
  const { view } = state;
  const input = useRef(null);
  const focusOnArrival = useRef(false);

  useEffect(() => {
    const onHash = () => setState(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    if (focusOnArrival.current && input.current) {
      input.current.focus();
      focusOnArrival.current = false;
    }
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.('input, textarea')) {
        if (e.key === 'Escape') e.target.blur();
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        if (view === 'talks') {
          focusOnArrival.current = true;
          window.location.hash = '#/library/everything';
        } else {
          input.current?.focus();
        }
        return;
      }
      if (view !== 'talks' || e.target.closest?.('a[href], button, summary')) return;
      const n = { Enter: 0, ArrowRight: 0, 1: 0, 2: 1, 3: 2 }[e.key];
      if (n !== undefined && TALKS[n]) window.location.hash = TALKS[n].walks[0].route;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view]);

  if (view === 'talks') return <Talks />;
  const go = (next) => {
    const updated = { ...state, ...next };
    window.history.replaceState(null, '', hashOf(updated));
    setState(updated);
  };
  return <Library state={state} go={go} input={input} />;
}

function Library({ state: { view, q, filters }, go, input }) {
  const { rows } = table();
  const found = useMemo(() => search(rows, q), [rows, q]);
  const toggle = (f, value) => {
    const v = String(value);
    const now = filters[f] ?? [];
    go({ view: 'everything', filters: { ...filters, [f]: now.includes(v) ? now.filter((x) => x !== v) : [...now, v] } });
  };
  const clear = () => go({ filters: NONE });
  const everything = () => go({ view: 'everything' });
  const ctx = { rows: found, all: rows, filters, toggle, clear, q, everything };

  return (
    <CardProvider>
      <main className="site site-library">
        <header className="site-heading">
          <HomeLink />
          <h1>
            Research library <GitHubLink />
          </h1>
        </header>
        <div className="lib-bar">
          <a className="site-index-link" href="#/">← All presentations</a>
          <nav className="lib-views" aria-label="Views">
            {VIEWS.map(([v, name]) => (
              <button
                key={v}
                type="button"
                className={v === view ? 'on' : undefined}
                aria-current={v === view ? 'page' : undefined}
                onClick={() => go({ view: v })}
              >
                {name}
              </button>
            ))}
          </nav>
          <label className="lib-search">
            <span className="visually-hidden">Search</span>
            <input ref={input} type="search" value={q} placeholder="Search terms, papers, slides…" onChange={(e) => go({ q: e.target.value })} />
            <kbd aria-hidden="true">/</kbd>
          </label>
        </div>
        {q && (
          <p className="lib-searching">
            Showing {found.length} {found.length === 1 ? 'row' : 'rows'} matching “{q}”
            <button type="button" onClick={() => go({ q: '' })}>
              × Clear search
            </button>
          </p>
        )}
        {view === 'papers' && <Papers {...ctx} />}
        {view === 'topics' && <Topics {...ctx} />}
        {view === 'organizations' && <Organizations {...ctx} />}
        {view === 'years' && <Years {...ctx} />}
        {view === 'everything' && <Everything {...ctx} />}
      </main>
    </CardProvider>
  );
}

// ---------- the pieces of a row ----------

/** A name: its window on hover (a click pins it); a slide goes to its stop. A paper shows its title, or with
 *  `short` its label ("Grill et al. (2020)"): the title is in its window. */
function Name({ row, short }) {
  if (row.kind === 'Slide') {
    return (
      <a className="lib-name" href={row.href}>
        {row.label}
      </a>
    );
  }
  return (
    <TermLink term={row.id} Rich={Rich}>
      <span className="lib-name">{row.kind === 'Paper' && !short ? LIBRARY[row.id].title : row.label}</span>
    </TermLink>
  );
}

const Dot = ({ kind }) => <span className="lib-dot" data-kind={kind} title={kind} aria-hidden="true" />;

/** A value of a column, as a button that filters the table of everything by it. */
function Chip({ f, value, toggle, filters, children }) {
  const on = (filters?.[f] ?? []).includes(String(value));
  return (
    <button type="button" className={`lib-chip${on ? ' on' : ''}`} data-f={f} onClick={() => toggle(f, value)}>
      {children ?? value}
    </button>
  );
}

const TalkChips = ({ row, toggle, filters }) =>
  row.talks.map((t) => (
    <Chip key={t} f="talk" value={t} toggle={toggle} filters={filters}>
      {TALK[t]?.short ?? t}
    </Chip>
  ));

function TopicChips({ row, toggle, filters, max = 3 }) {
  return (
    <>
      {row.topics.slice(0, max).map((t) => (
        <Chip key={t} f="topic" value={t} toggle={toggle} filters={filters}>
          {label(t)}
        </Chip>
      ))}
      {row.topics.length > max && <span className="lib-more">+{row.topics.length - max}</span>}
    </>
  );
}

const orgNames = (row) => row.orgs.map(label).join(', ');

/** Entries as a line of names, each with the dot of its kind. */
const Names = ({ rows }) => (
  <ul className="lib-names">
    {rows.map((r) => (
      <li key={r.id}>
        <Dot kind={r.kind} />
        <Name row={r} short />
      </li>
    ))}
  </ul>
);

const byKind = (rows) => ORDER.map((k) => [k, rows.filter((r) => r.kind === k)]).filter(([, rs]) => rs.length);
/** Nothing in this view. When a search finds rows that this view does not list (a paper with no organization
 *  recorded, say), it says so, and leads to them. */
function Empty({ q, rows, everything }) {
  if (!q || !rows?.length) return <p className="lib-empty">Nothing matches.</p>;
  return (
    <p className="lib-empty">
      Nothing in this view matches “{q}”, but {rows.length} {rows.length === 1 ? 'row does' : 'rows do'} elsewhere.{' '}
      <button type="button" className="lib-go" onClick={everything}>
        See {rows.length === 1 ? 'it' : 'them'} in Everything →
      </button>
    </p>
  );
}

/** Under a view that groups by a column, while searching: the rows found that have no value in that column. */
function Unrecorded({ title, rows }) {
  if (!rows.length) return null;
  return (
    <div className="lib-group">
      <h2 className="lib-h">
        {title} <span className="lib-count">{rows.length}</span>
      </h2>
      <Names rows={rows} />
    </div>
  );
}

/** What a group holds, in three numbers: its papers, its other entries, its slides. */
function counts(rows) {
  const papers = rows.filter((r) => r.kind === 'Paper' || r.kind === 'Reference').length;
  const slides = rows.filter((r) => r.kind === 'Slide').length;
  const entries = rows.length - papers - slides;
  const say = (n, one, many) => n > 0 && `${n} ${n === 1 ? one : many}`;
  return [say(papers, 'paper', 'papers'), say(entries, 'entry', 'entries'), say(slides, 'slide', 'slides')].filter(Boolean).join(' · ');
}

/** A card of a group that shows only its head until opened: the name, how many rows, and a dot of each kind with
 *  what it holds (counts), so that what is inside can be seen without opening it. `aside` stands in the head, after the counts. */
function FoldCard({ title, rows, open: start, aside, children }) {
  const [open, setOpen] = useState(start);
  return (
    <article className={`lib-card lib-fold${open ? ' open' : ''}`}>
      <div className="lib-fold-head">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="disclosure" />
          <span className="lib-fold-title">{title}</span>
          <span className="lib-kindcounts">{counts(rows)}</span>
        </button>
        {aside}
      </div>
      {open && <div className="lib-fold-body">{children}</div>}
    </article>
  );
}

/** Open or close every card of a view at once. While a search is on, they are open: what matches is the point. */
function useFolds(q) {
  const [all, setAll] = useState({ open: false, n: 0 });
  const set = (open) => setAll(({ n }) => ({ open, n: n + 1 }));
  const bar = (
    <p className="lib-foldbar">
      <button type="button" onClick={() => set(true)}>
        Open all
      </button>
      <button type="button" onClick={() => set(false)}>
        Close all
      </button>
    </p>
  );
  return { open: all.open || Boolean(q), key: (id) => `${id}-${all.n}-${q ? 1 : 0}`, bar };
}

// ---------- the views ----------

/** The talks, as they are given: each with its walks, the paper of each, and the question it answers. */
function Talks() {
  return (
    <main className="site">
      <header className="site-heading">
        <HomeLink />
        <h1>Presentations <GitHubLink /></h1>
      </header>
      <ul className="site-talks">
        {TALKS.map((talk, i) => (
          <li key={talk.id}>
            <div>
              <p className="site-date">Presentation {i + 1} · {talk.date}</p>
              <h2><a href={talk.walks[0].route}>{talk.title}</a></h2>
            </div>
            <a className="site-open" href={talk.walks[0].route} aria-label={`Open slides for ${talk.title}`}>Open slides</a>
            <details>
              <summary>{talk.walks.length > 1 ? 'Parts and papers' : 'About this talk'}</summary>
              <p className="site-summary">{talk.summary}</p>
              <ul className="site-papers">
                {talk.walks.map((walk) => {
                  const paper = LIBRARY[walk.paper];
                  return (
                    <li key={walk.route}>
                      {walk.part && <span className="site-part">{walk.part}</span>}
                      <a className="site-walk" href={walk.route}>{paper.title}</a>{' '}
                      <span className="site-year">({paper.year})</span>{' '}
                      <a className="site-arxiv" href={paper.url} target="_blank" rel="noreferrer" aria-label={`${paper.title} on arXiv`}>
                        arXiv ↗
                      </a>
                      <p className="site-question">{walk.question}</p>
                    </li>
                  );
                })}
              </ul>
            </details>
          </li>
        ))}
      </ul>
      <a className="site-index-link" href="#/library/everything">Research library →</a>
    </main>
  );
}

/** Every paper: those the talks walk through, then those they cite; the newest first. */
function Papers({ rows, toggle, filters, q, everything }) {
  const papers = rows.filter((r) => r.kind === 'Paper').sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.label.localeCompare(b.label));
  const groups = [
    ['Walked through in the talks', papers.filter((r) => r.href)],
    ['Cited by the talks', papers.filter((r) => !r.href)],
  ].filter(([, rs]) => rs.length);
  if (!groups.length) return <Empty q={q} rows={rows} everything={everything} />;
  return (
    <section className="lib-view">
      {groups.map(([title, rs]) => (
        <div key={title} className="lib-group">
          <h2 className="lib-h">
            {title} <span className="lib-count">{rs.length}</span>
          </h2>
          <table className="lib-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Paper</th>
                <th>Topics</th>
                <th>Talks</th>
              </tr>
            </thead>
            <tbody>
              {rs.map((r) => (
                <tr key={r.id}>
                  <td className="lib-year">
                    <Chip f="year" value={r.year} toggle={toggle} filters={filters} />
                  </td>
                  <td>
                    <Name row={r} />
                    <span className="lib-sub">
                      {LIBRARY[r.id].label}
                      {r.orgs.length > 0 && ` · ${orgNames(r)}`}
                    </span>
                  </td>
                  <td>
                    <TopicChips row={r} toggle={toggle} filters={filters} />
                  </td>
                  <td className="lib-talks">
                    <TalkChips row={r} toggle={toggle} filters={filters} />
                    {r.href && (
                      <a className="lib-go" href={r.href}>
                        Open the walk →
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}

/** Each topic, with what it gathers, kind by kind; its slides as a count that lists them. */
function Topics({ rows, all, toggle, q, everything }) {
  const folds = useFolds(q);
  const sections = all
    .filter((r) => r.kind === 'Topic')
    .map((t) => [t, rows.filter((r) => r.kind !== 'Topic' && r.topics.includes(t.id))])
    .filter(([t, rs]) => rs.length || rows.includes(t))
    .sort((a, b) => b[1].length - a[1].length);
  if (!sections.length) return <Empty q={q} rows={rows} everything={everything} />;
  return (
    <section className="lib-view">
      {folds.bar}
      <div className="lib-columns">
        {sections.map(([t, rs]) => {
          const slides = rs.filter((r) => r.kind === 'Slide');
          return (
            <FoldCard key={folds.key(t.id)} title={t.label} rows={rs} open={folds.open}>
              <p className="lib-short">{[].concat(LIBRARY[t.id].short)[0]}</p>
              {byKind(rs.filter((r) => r.kind !== 'Slide')).map(([k, ks]) => (
                <div key={k} className="lib-kindrow">
                  <span className="lib-kindname">{PLURAL[k]}</span>
                  <Names rows={ks} />
                </div>
              ))}
              {slides.length > 0 && (
                <button type="button" className="lib-go" onClick={() => toggle('topic', t.id)}>
                  {slides.length} {slides.length === 1 ? 'slide' : 'slides'} →
                </button>
              )}
            </FoldCard>
          );
        })}
      </div>
    </section>
  );
}

/** Each organization, by type: its papers, and what the talks take from them. */
function Organizations({ rows, all, toggle, filters, q, everything }) {
  const folds = useFolds(q);
  const entries = all
    .filter((r) => r.kind === 'Organization')
    .map((o) => [o, rows.filter((r) => !OURS.includes(r.kind) && r.orgs.includes(o.id))])
    .filter(([o, rs]) => rs.length || rows.includes(o));
  const loose = q ? rows.filter((r) => !OURS.includes(r.kind) && !r.orgs.length) : [];
  if (!entries.length && !loose.length) return <Empty q={q} rows={rows} everything={everything} />;
  const isSource = (r) => r.kind === 'Paper' || r.kind === 'Reference';
  return (
    <section className="lib-view">
      {folds.bar}
      {[
        ['University', 'Universities'],
        ['Lab', 'Labs'],
        ['Company', 'Companies'],
        ['Regulator', 'Regulators'],
      ].map(([type, title]) => {
        const mine = entries.filter(([o]) => LIBRARY[o.id].type === type).sort((a, b) => b[1].length - a[1].length);
        if (!mine.length) return null;
        return (
          <div key={type} className="lib-group">
            <h2 className="lib-h">
              {title} <span className="lib-count">{mine.length}</span>
            </h2>
            <div className="lib-columns">
              {mine.map(([o, rs]) => (
                <FoldCard
                  key={folds.key(o.id)}
                  title={o.label}
                  rows={rs}
                  open={folds.open}
                  aside={
                    <span className="lib-fold-aside">
                      <TalkChips row={o} toggle={toggle} filters={filters} />
                    </span>
                  }
                >
                  <p className="lib-short">
                    {[].concat(LIBRARY[o.id].short)[0]}{' '}
                    <a className="lib-go" href={LIBRARY[o.id].url} target="_blank" rel="noreferrer">
                      site ↗
                    </a>
                  </p>
                  <ul className="lib-papers">
                    {rs
                      .filter(isSource)
                      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
                      .map((r) => (
                        <li key={r.id}>
                          <span className="lib-year">{r.year}</span> <Name row={r} />
                        </li>
                      ))}
                  </ul>
                  {rs.some((r) => !isSource(r)) && <Names rows={rs.filter((r) => !isSource(r))} />}
                </FoldCard>
              ))}
            </div>
          </div>
        );
      })}
      <Unrecorded title="No organization recorded" rows={loose} />
    </section>
  );
}

/** A timeline: each year, its papers, and the methods, models and datasets that come from them. */
function Years({ rows, toggle, filters, q, everything }) {
  const dated = rows.filter((r) => r.year && !OURS.includes(r.kind));
  const years = [...new Set(dated.map((r) => r.year))].sort((a, b) => b - a);
  const loose = q ? rows.filter((r) => !r.year && !OURS.includes(r.kind)) : [];
  if (!years.length && !loose.length) return <Empty q={q} rows={rows} everything={everything} />;
  return (
    <section className="lib-view lib-timeline">
      {years.map((y) => {
        const of = dated.filter((r) => r.year === y);
        const rest = of.filter((r) => r.kind !== 'Paper');
        return (
          <div key={y} className="lib-yearrow">
            <h2 className="lib-yearhead">
              <Chip f="year" value={y} toggle={toggle} filters={filters} />
            </h2>
            <div>
              <ul className="lib-papers">
                {of
                  .filter((r) => r.kind === 'Paper')
                  .map((r) => (
                    <li key={r.id}>
                      <Dot kind="Paper" />
                      <Name row={r} />
                      <span className="lib-sub-inline">
                        {LIBRARY[r.id].label}
                        {r.orgs.length > 0 && ` · ${orgNames(r)}`}
                      </span>{' '}
                      <TalkChips row={r} toggle={toggle} filters={filters} />
                    </li>
                  ))}
              </ul>
              {rest.length > 0 && <Names rows={rest} />}
            </div>
          </div>
        );
      })}
      <Unrecorded title="No year recorded" rows={loose} />
    </section>
  );
}

/** Everything, with its facets: kind, talk, topic, organization, year. Values of one facet widen; facets narrow. */
function Everything({ rows, filters, toggle, clear, q, everything }) {
  const [limit, setLimit] = useState(120);
  const kept = rows.filter((r) =>
    FILTERS.every((f) => {
      const want = filters[f] ?? [];
      if (!want.length) return true;
      const have = [].concat(r[COLUMN[f]] ?? []).map(String);
      return want.some((w) => have.includes(w));
    }),
  );
  const sorted = [...kept].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const active = FILTERS.some((f) => filters[f]?.length);
  const facetName = (f, v) => (f === 'talk' ? `${TALK[v]?.short} · ${TALK[v]?.title}` : f === 'topic' || f === 'org' ? label(v) : f === 'kind' ? PLURAL[v] : v);
  return (
    <section className="lib-view lib-everything">
      <aside className="lib-facets" aria-label="Filters">
        {FILTERS.map((f) => {
          let values = facet(kept, COLUMN[f]);
          // a value chosen stays listed, even when nothing else would keep it
          for (const v of filters[f] ?? []) if (!values.some(([x]) => String(x) === v)) values.push([v, 0]);
          if (f === 'year') values = values.sort((a, b) => b[0] - a[0]);
          if (f === 'kind') values = values.sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
          if (!values.length) return null;
          return (
            <div key={f} className="lib-facet">
              <h3>{FACET_NAME[f]}</h3>
              <ul>
                {values.map(([v, n]) => {
                  const on = (filters[f] ?? []).includes(String(v));
                  return (
                    <li key={v}>
                      <button type="button" className={on ? 'on' : undefined} aria-pressed={on} onClick={() => toggle(f, v)}>
                        {f === 'kind' && <Dot kind={v} />}
                        <span className="lib-fname">{facetName(f, v)}</span>
                        <span className="lib-n">{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </aside>
      <div className="lib-results">
        <p className="lib-status">
          {kept.length} {kept.length === 1 ? 'row' : 'rows'}
          {active && (
            <button type="button" className="lib-clear" onClick={clear}>
              Clear the filters
            </button>
          )}
        </p>
        {!kept.length && <Empty q={q} rows={rows} everything={everything} />}
        {kept.length > 0 && (
          <table className="lib-table">
            <thead>
              <tr>
                <th aria-label="Kind" />
                <th>Name</th>
                <th>Year</th>
                <th>Topics</th>
                <th>Talks</th>
              </tr>
            </thead>
            <tbody>
              {sorted.slice(0, limit).map((r) => (
                <tr key={r.id}>
                  <td>
                    <Dot kind={r.kind} />
                  </td>
                  <td>
                    <Name row={r} />
                    <span className="lib-sub">
                      {r.kind === 'Slide' ? `${r.walk} · ${r.chapter}` : r.kind}
                      {r.kind !== 'Slide' && r.orgs.length > 0 && ` · ${orgNames(r)}`}
                    </span>
                  </td>
                  <td className="lib-year">{r.year ?? ''}</td>
                  <td>
                    <TopicChips row={r} toggle={toggle} filters={filters} />
                  </td>
                  <td className="lib-talks">
                    <TalkChips row={r} toggle={toggle} filters={filters} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {sorted.length > limit && (
          <button type="button" className="lib-go" onClick={() => setLimit(limit + 200)}>
            Show {Math.min(200, sorted.length - limit)} more of {sorted.length - limit} →
          </button>
        )}
      </div>
    </section>
  );
}
