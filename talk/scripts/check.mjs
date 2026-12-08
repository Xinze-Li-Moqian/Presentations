// npm run check: the library and every link of every talk, checked against the rules of LIBRARY.md.
//
// It loads src/library/index.js and src/talks.js through Vite (as the site is built), then says what is wrong,
// one line each, and exits with 1 if anything is. Entries that nothing uses are listed too, as a warning.

import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const errors = [];
const warnings = [];
try {
  const { LIBRARY, FILES, KINDS } = await server.ssrLoadModule('/src/library/index.js');
  const { WALKS } = await server.ssrLoadModule('/src/talks.js');
  const { usage, strings } = await server.ssrLoadModule('/src/library/usage.js');
  const { BLOCKS } = await server.ssrLoadModule('/src/components/Blocks.jsx');
  const { table } = await server.ssrLoadModule('/src/library/table.js');
  const { rows } = table();

  const KEYS = {
    Reference: { required: ['kind', 'label', 'title', 'url'], allowed: ['cite', 'org'] },
    Paper: { required: ['kind', 'label', 'title', 'year', 'url', 'topics'], allowed: ['authors', 'org', 'cite', 'short'] },
    Organization: { required: ['kind', 'label', 'short', 'type', 'url'], allowed: [] },
    Topic: { required: ['kind', 'label', 'short'], allowed: [] },
    other: { required: ['kind', 'label', 'short', 'topics'], allowed: ['refs', 'see', 'kicker', 'pages', 'code', 'lang', 'source', 'formula', 'example'] },
  };
  const TYPES = ['University', 'Lab', 'Company', 'Regulator'];
  const is = (id, kind) => LIBRARY[id]?.kind === kind;
  const at = (id) => `${FILES[id]}`;

  // 1. Each entry: its kind, its keys, its references and related entries, the blocks of its pages.
  for (const [id, e] of Object.entries(LIBRARY)) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) errors.push(`${at(id)}: the id "${id}" is not kebab case`);
    if (!KINDS.includes(e?.kind)) errors.push(`${at(id)}: kind "${e?.kind}" is not one of ${KINDS.join(', ')}`);
    const rule = KEYS[e.kind] ?? KEYS.other;
    for (const k of rule.required) if (e[k] == null || e[k] === '') errors.push(`${at(id)}: no ${k}`);
    for (const k of Object.keys(e)) if (!rule.required.includes(k) && !rule.allowed.includes(k)) errors.push(`${at(id)}: the key "${k}" is not one a ${e.kind === 'Reference' ? 'reference' : 'entry'} has`);
    for (const r of e.refs ?? []) if (!is(r, 'Reference') && !is(r, 'Paper')) errors.push(`${at(id)}: refs names "${r}", which is neither a paper nor a reference`);
    for (const r of e.see ?? []) if (!LIBRARY[r] || ['Reference', 'Paper', 'Organization', 'Topic'].includes(LIBRARY[r].kind)) errors.push(`${at(id)}: see names "${r}", which is not an entry`);
    for (const t of e.topics ?? []) if (!is(t, 'Topic')) errors.push(`${at(id)}: topics names "${t}", which is not a topic`);
    if (e.topics && !e.topics.length) errors.push(`${at(id)}: topics is empty`);
    for (const o of e.org ?? []) if (!is(o, 'Organization')) errors.push(`${at(id)}: org names "${o}", which is not an organization`);
    if (e.kind === 'Paper' && !(Number.isInteger(e.year) && e.year > 1900 && e.year < 2100)) errors.push(`${at(id)}: year "${e.year}" is not a year`);
    if (e.kind === 'Organization' && !TYPES.includes(e.type)) errors.push(`${at(id)}: type "${e.type}" is not one of ${TYPES.join(', ')}`);
    (e.pages ?? []).forEach((page, n) => {
      if (page.component) return;
      const blocks = page.cols ? page.cols.flat() : page.blocks;
      if (!blocks) return errors.push(`${at(id)}: page ${n + 1} has neither blocks nor cols`);
      for (const block of blocks) if (!Object.keys(block).some((k) => BLOCKS.includes(k))) errors.push(`${at(id)}: page ${n + 1} has a block of no known kind (${Object.keys(block).join(', ')})`);
    });
  }

  // 2. Every link, in every walk and every entry, leads somewhere.
  const LINK = /\((term|card|formula):([\w-]+)(?:#(\d+))?\)/g;
  const TARGET = /^(term|card):([\w-]+)(?:#(\d+))?$/;
  const checkLink = (where, kind, id, page) => {
    const e = LIBRARY[id];
    if (!e || e.kind === 'Reference') return errors.push(`${where}: ${kind}:${id} is not an entry of the library`);
    if (kind === 'formula' && !e.formula) return errors.push(`${where}: formula:${id} has no formula (give the entry one, or link it as term:${id})`);
    if (kind === 'card' && !e.pages) return errors.push(`${where}: card:${id} has no pages (link it as term:${id})`);
    if (kind === 'card' && page && Number(page) > e.pages.length) errors.push(`${where}: card:${id}#${page}, but it has ${e.pages.length} pages`);
  };
  const scan = (where, value) => {
    for (const s of strings(value)) {
      for (const m of s.matchAll(LINK)) checkLink(where, m[1], m[2], m[3]);
      const t = TARGET.exec(s);
      if (t) checkLink(where, t[1], t[2], t[3]);
    }
  };
  for (const walk of WALKS) {
    if (!is(walk.paper, 'Paper')) errors.push(`src/talks.js: the walk ${walk.route} names the paper "${walk.paper}", which is not a paper`);
    walk.content.STOPS.forEach((stop, i) => scan(`${walk.route}/${i + 1} (${stop.id})`, stop));
    scan(`${walk.route}: OPEN`, walk.content.OPEN ?? {});
  }
  for (const [id, e] of Object.entries(LIBRARY)) scan(at(id), e);

  // 3. What nothing uses.
  const used = usage();
  const all = strings([WALKS.map((w) => w.content.STOPS), Object.values(LIBRARY).filter((e) => e.kind !== 'Reference')]).join('\n');
  const cited = (e) => e.cite && all.includes(e.cite); // a reference a source line cites by name
  for (const [id, e] of Object.entries(LIBRARY)) if (!used[id]?.length && !cited(e)) warnings.push(`${at(id)}: ${e.kind === 'Reference' ? 'a reference no entry names' : 'used nowhere'}`);

  const n = Object.keys(LIBRARY).length;
  const refs = Object.values(LIBRARY).filter((e) => e.kind === 'Reference').length;
  const count = (k) => Object.values(LIBRARY).filter((e) => e.kind === k).length;
  console.log(`${n} entries (${count('Paper')} papers, ${refs} references, ${count('Organization')} organizations, ${count('Topic')} topics, ${Object.values(LIBRARY).filter((e) => e.pages).length} with pages), ${WALKS.length} walks, ${rows.length} rows in the table.`);
  for (const w of warnings) console.log(`warning  ${w}`);
  for (const e of errors) console.log(`error    ${e}`);
  console.log(errors.length ? `${errors.length} errors.` : 'No errors.');
} finally {
  await server.close();
}
process.exit(errors.length ? 1 : 0);
