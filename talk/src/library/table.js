import { LIBRARY } from './index.js';
import { linksIn, strings, usage } from './usage.js';
import { TALKS, WALKS } from '../talks.js';

// The library as one table: every entry, and every stop of every walk, as a row with the same columns, so that the
// index (pages/Home.jsx) can group, filter and search them any way. Everything here is computed from the entries
// and the walks; nothing is stored. Only papers store a year and organizations: an entry takes them from the first
// paper it cites (its origin, the first of its `refs`), and an organization or a topic from what names it.
//
//   { id, kind, label, title?, year, orgs: [ids], topics: [ids], talks: ['p1', ...], papers: [ids],
//     href?: a stop or a walk to go to, card?: an id, entry?: an id (for a window), text: what the search reads }

const plain = (s) =>
  String(s ?? '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\$[^$]*\$/g, ' ')
    .replace(/[*`=+]/g, '')
    .replace(/\s+/g, ' ');

const uniq = (xs) => [...new Set(xs.filter(Boolean))];
const label = (id) => LIBRARY[id]?.label ?? id;
const TALK_OF_ROUTE = Object.fromEntries(WALKS.map((w) => [w.route, w.talk]));
const talkOf = (href) => TALK_OF_ROUTE[href?.replace(/\/\d+$/, '')];

let built = null;

/** The rows: { rows, byId }. Built once, on first use. */
export function table() {
  if (built) return built;
  const used = usage();
  // an entry comes from the first paper it cites, its origin; the others are sources, not where it comes from
  const papersOf = (e, id) => (e.kind === 'Paper' ? [id] : (e.refs ?? []).filter((r) => LIBRARY[r]?.kind === 'Paper').slice(0, 1));
  const walkOfPaper = Object.fromEntries(WALKS.map((w) => [w.paper, w]));

  // 1. the entries, with what they take from their papers
  const rows = [];
  for (const [id, e] of Object.entries(LIBRARY)) {
    const papers = papersOf(e, id);
    const years = papers.map((p) => LIBRARY[p].year).filter(Boolean);
    const walk = walkOfPaper[id];
    rows.push({
      id,
      kind: e.kind,
      label: e.label,
      title: e.title,
      year: e.year ?? (years.length ? Math.min(...years) : null),
      orgs: uniq(e.org ?? papers.flatMap((p) => LIBRARY[p].org ?? [])),
      topics: uniq(e.kind === 'Topic' ? [id] : (e.topics ?? papers.flatMap((p) => LIBRARY[p].topics ?? []))),
      papers,
      talks: uniq([...(used[id] ?? []).map((w) => talkOf(w.href)), walk?.talk]),
      href: walk?.route,
      card: e.pages ? id : null,
      entry: id,
      text: plain([e.label, e.title, ...[].concat(e.short ?? []), ...(e.authors ?? [])].join(' ')),
    });
  }
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  // a paper or a source is in the talks of the entries that cite it
  for (const r of rows) {
    if (r.kind !== 'Paper' && r.kind !== 'Reference') continue;
    const citing = rows.filter((x) => x.id !== r.id && (LIBRARY[x.id].refs ?? []).includes(r.id));
    r.talks = uniq([...r.talks, ...citing.flatMap((x) => x.talks)]);
  }

  // 2. an organization: the topics, years and talks of what names it; a topic: the talks of what it tags
  for (const r of rows) {
    if (r.kind === 'Organization') {
      const mine = rows.filter((x) => x.kind !== 'Organization' && x.orgs.includes(r.id));
      r.topics = uniq(mine.flatMap((x) => x.topics));
      r.talks = uniq(mine.flatMap((x) => x.talks));
      const years = mine.map((x) => x.year).filter(Boolean);
      r.year = years.length ? Math.min(...years) : null;
    }
    if (r.kind === 'Topic') r.talks = uniq(rows.filter((x) => x.kind !== 'Topic' && x.topics.includes(r.id)).flatMap((x) => x.talks));
  }
  for (const r of rows) r.text += ` ${r.orgs.map(label).join(' ')} ${r.topics.map(label).join(' ')} ${r.kind} ${r.year ?? ''}`;

  // 3. the stops of the walks: a slide is a row too, with the paper of its walk and the topics of what it links to
  for (const walk of WALKS) {
    const paper = LIBRARY[walk.paper];
    walk.content.STOPS.forEach((stop, i) => {
      const covers = [...linksIn(stop)].filter((x) => LIBRARY[x]);
      const row = {
        id: `${walk.route}/${i + 1}`,
        kind: 'Slide',
        label: stop.title,
        chapter: stop.chapter,
        walk: walk.name,
        year: paper?.year ?? null,
        orgs: paper?.org ?? [],
        topics: uniq([...(paper?.topics ?? []), ...covers.flatMap((x) => byId[x]?.topics ?? [])]),
        papers: [walk.paper],
        talks: [walk.talk],
        covers,
        href: `${walk.route}/${i + 1}`,
        text: plain([stop.title, stop.chapter, walk.name, ...strings([stop.blocks, stop.cols, stop.detail?.math])].join(' ')),
      };
      row.text += ` ${row.topics.map(label).join(' ')} Slide`;
      rows.push(row);
      byId[row.id] = row;
    });
  }
  built = { rows, byId };
  return built;
}

/** The rows that match a search: every word somewhere in the row; the best first (words in the label first). */
export function search(rows, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return rows;
  const scored = [];
  for (const r of rows) {
    const text = r.text.toLowerCase();
    if (!words.every((w) => text.includes(w))) continue;
    const name = `${r.label} ${r.title ?? ''}`.toLowerCase();
    scored.push([words.filter((w) => name.includes(w)).length * 10 + (r.kind === 'Slide' ? 0 : 1), r]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(([, r]) => r);
}

/** How many of the rows have each value of a column: [[value, count], ...], the most first. */
export function facet(rows, column) {
  const counts = new Map();
  for (const r of rows) for (const v of [].concat(r[column] ?? [])) if (v != null) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}

export { TALKS, label };
