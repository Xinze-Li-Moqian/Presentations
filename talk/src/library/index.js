// The library: every concept, method, metric, dataset, walkthrough and reference the talks explain, one entry per
// file. The rules are in LIBRARY.md (next to src/); in short:
//
//   export default {
//     kind: 'Metric',                      // what it is (KINDS below)
//     label: 'IC: information coefficient',// its name, as a window or a card shows it
//     short: '...',                        // a sentence or two (or a list of paragraphs): what a hover shows
//     refs: ['levy-2022'],                 // optional: references, entries of kind Reference
//     see: ['rank-ic'],                    // optional: related entries
//     kicker: 'Background',                // optional, over the title of the card
//     pages: [{ title, blocks | cols, grid?, source? }, ...],   // optional: the pages of its card
//     code, lang, source,                  // optional: a piece of code its window shows
//     example,                             // optional: an example its window shows, as plain text (with source)
//   };
//
// The file name is the id, unique across the folders; the folders only group files. No list of entries is kept:
// this file collects them all. Any text links to an entry as [words](term:id), which opens its window on hover, or
// [words](card:id#n), which opens its card at page n. A reference is { kind: 'Reference', label, title, url,
// cite? }; `cite` is a name that, wherever a source line says it, links to the work.

export const KINDS = ['Concept', 'Metric', 'Method', 'Model', 'Dataset', 'Institution', 'Rule', 'Walkthrough', 'Paper', 'Organization', 'Topic', 'Reference'];

const files = import.meta.glob(['./**/*.js', '!./index.js', '!./usage.js', '!./table.js'], { eager: true, import: 'default' });

/** id -> entry, as written. */
export const LIBRARY = {};
/** id -> the file it is in. */
export const FILES = {};
for (const [path, entry] of Object.entries(files)) {
  const id = path.split('/').pop().slice(0, -3);
  if (LIBRARY[id]) throw new Error(`Library: the id "${id}" is used twice, by ${FILES[id]} and ${path}.`);
  LIBRARY[id] = entry;
  FILES[id] = `src/library/${path.slice(2)}`;
}

const paragraphs = (text) => [].concat(text ?? []);

const references = (refs = []) => refs.map((r) => LIBRARY[r]).filter(Boolean);

/** The entries with pages, as a card shows them: { kind, kicker, title, slides, refs }. */
export const CARDS = Object.fromEntries(
  Object.entries(LIBRARY)
    .filter(([, e]) => e.pages)
    .map(([id, e]) => [id, { kind: e.kind, kicker: e.kicker, title: e.label, slides: e.pages, refs: references(e.refs) }]),
);

/** What a window says of a paper, an organization or a topic, which have no `short` of their own to show. */
function textOf(e) {
  if (e.kind === 'Paper') {
    const who = e.authors ? (e.authors.length > 3 ? `${e.authors.slice(0, 3).join(', ')} et al.` : e.authors.join(', ')) : e.label.replace(/ \(\d{4}\)$/, '');
    const orgs = (e.org ?? []).map((o) => LIBRARY[o]?.label).filter(Boolean);
    return [e.title, [who, orgs.join(', '), e.year].filter(Boolean).join(' · '), ...paragraphs(e.short)];
  }
  if (e.kind === 'Organization') return [...paragraphs(e.short), `[${e.url.replace(/^https?:\/\/(www\.)?/, '')}](${e.url})`];
  return paragraphs(e.short);
}

/** Every entry but the references, as a window shows it: { title, kind, text, refs, card, code, lang, source, formula, example }
 *  (`formula`: the entry as a formula, in TeX, which [](formula:id) shows). Its
 *  references come as { label, title, url }; `card` is its id when it has pages. */
export const TERMS = Object.fromEntries(
  Object.entries(LIBRARY)
    .filter(([, e]) => e.kind !== 'Reference')
    .map(([id, e]) => [
      id,
      {
        title: e.label,
        kind: e.kind,
        text: textOf(e),
        refs: references(e.refs),
        card: e.pages ? id : null,
        code: e.code,
        lang: e.lang,
        source: e.source,
        formula: e.formula,
        example: e.example,
      },
    ]),
);

/** Names that source lines cite works by -> the page of the work. */
export const CITED = Object.fromEntries(
  Object.values(LIBRARY)
    .filter((e) => (e.kind === 'Reference' || e.kind === 'Paper') && e.cite)
    .map((e) => [e.cite, e.url]),
);
