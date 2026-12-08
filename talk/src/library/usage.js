import { LIBRARY } from './index.js';
import { WALKS } from '../talks.js';

// Where each entry of the library is used: computed from the links in the pages of every walk and in the other
// entries, never stored. A link is [words](term:id), [](formula:id) or [words](card:id#n) in any text, or 'card:id' / 'term:id' as
// the target of a module of a figure (a walk's OPEN), or an entry's `refs` and `see`.

const LINK = /\((?:term|card|formula):([\w-]+)/g;
const TARGET = /^(?:term|card):([\w-]+)/;

/** Every string inside a value, however deep. */
export function strings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

/** The ids a value links to. */
export function linksIn(value) {
  const ids = new Set();
  for (const s of strings(value)) {
    for (const m of s.matchAll(LINK)) ids.add(m[1]);
    const t = TARGET.exec(s);
    if (t) ids.add(t[1]);
  }
  return ids;
}

let table = null;

/** id -> [{ name, walk, short, stop, href } (a stop of a walk) | { name, card, term } (another entry)], in the order of
 *  the talks. */
export function usage() {
  if (table) return table;
  table = {};
  const add = (id, where) => {
    const list = (table[id] ??= []);
    if (!list.some((w) => w.name === where.name)) list.push(where);
  };
  for (const walk of WALKS) {
    walk.content.STOPS.forEach((stop, i) => {
      const where = { name: `${walk.name}: ${stop.title}`, walk: walk.name, short: walk.name.split(' · ')[0], stop: stop.title, href: `${walk.route}/${i + 1}` };
      for (const id of linksIn(stop)) add(id, where);
    });
    // a module of a figure that opens an entry: used on the first stop that lights that module
    const marked = (stop) => new Set(strings([stop.mark, stop.detail?.mark]));
    for (const targets of Object.values(walk.content.OPEN ?? {})) {
      for (const [region, target] of Object.entries(targets)) {
        for (const id of linksIn(target)) {
          const i = Math.max(0, walk.content.STOPS.findIndex((stop) => marked(stop).has(region)));
          const stop = walk.content.STOPS[i];
          add(id, { name: `${walk.name}: ${stop.title}`, walk: walk.name, short: walk.name.split(' · ')[0], stop: `${stop.title} (in the figure)`, href: `${walk.route}/${i + 1}` });
        }
      }
    }
  }
  for (const [id, entry] of Object.entries(LIBRARY)) {
    const where = { name: entry.label, card: entry.pages ? id : null, term: id };
    for (const other of new Set([...linksIn(entry), ...(entry.refs ?? []), ...(entry.see ?? []), ...(entry.topics ?? []), ...(entry.org ?? [])])) if (other !== id) add(other, where);
  }
  return table;
}

/** Where an entry is used, in the walks only. */
export const usedInWalks = (id) => (usage()[id] ?? []).filter((w) => w.href);
