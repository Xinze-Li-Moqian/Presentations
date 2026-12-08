// Syntax highlighting for the Python code blocks in the slides, and for the Lean ones.
// MDX renders a fenced block as <pre><code className="language-python">…</code></pre>;
// this component replaces <code> and colours the tokens.

const KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del',
  'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in',
  'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while',
  'with', 'yield',
]);

const CONSTANTS = new Set([
  'None', 'True', 'False', 'str', 'int', 'float', 'bool', 'dict', 'list', 'tuple', 'set',
]);

// comment | string (optional prefix) | number | name | anything else
const TOKEN =
  /(#[^\n]*)|([fFrRbB]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|([\s\S])/g;

const FIELD = /(\{[^{}\n]*\})/;

// `wrap(name, node, key)`, if given, may return something to show in place of a name: a block of code whose
// names explain themselves (Blocks.jsx: `terms`).
function highlightPython(source, wrap) {
  const out = [];
  let key = 0;
  let previousName = '';
  const push = (className, text) => out.push(<span key={key++} className={className}>{text}</span>);

  for (const match of source.matchAll(TOKEN)) {
    const [text, comment, string, number, name] = match;
    if (comment) {
      // a comment that says how a line ended: "#   ✓ ..." it passed (green), "#   ✗ ..." it was refused (red)
      push(/^#\s*✓/.test(text) ? 'tok-pass' : /^#\s*✗/.test(text) ? 'tok-fail' : 'tok-comment', text);
    } else if (string) {
      const isFormatted = /^[rRbB]?[fF]/.test(text);
      if (isFormatted) {
        // Colour the {fields} of an f-string separately from its text.
        text.split(FIELD).forEach((part) => {
          if (part) push(FIELD.test(part) ? 'tok-field' : 'tok-string', part);
        });
      } else {
        push('tok-string', text);
      }
    } else if (number) {
      push('tok-number', text);
    } else if (name) {
      const className = previousName === 'def' || previousName === 'class' ? 'tok-def' : source[match.index + text.length] === '(' ? 'tok-call' : null;
      if (KEYWORDS.has(text)) push('tok-keyword', text);
      else if (CONSTANTS.has(text)) push('tok-number', text);
      else {
        const node = className ? <span key={key++} className={className}>{text}</span> : text;
        out.push(wrap?.(text, node, key++) ?? node);
      }
      previousName = text;
    } else {
      out.push(text);
    }
  }
  return out;
}

// Lean 4, coloured by kind of token as the Lean FRO's own slides do (deck.css): keywords, constants (types,
// constructors, declared names, `.dotted` names), local variables, comments. Literals keep the colour of the text.
// This goes by the shape of a word, not by what Lean knows of it, so it suits short pieces only.
const LEAN_KEYWORDS = new Set([
  'inductive', 'structure', 'class', 'instance', 'def', 'theorem', 'lemma', 'abbrev', 'example', 'axiom',
  'opaque', 'where', 'open', 'namespace', 'section', 'end', 'import', 'variable', 'universe', 'mutual',
  'deriving', 'by', 'fun', 'match', 'with', 'if', 'then', 'else', 'let', 'have', 'show', 'from', 'do', 'at', 'in',
]);

// a name right after one of these is the name being declared
const LEAN_DECLARES = new Set(['inductive', 'structure', 'class', 'def', 'theorem', 'lemma', 'abbrev', 'axiom', 'opaque']);

// block comment | line comment | string | number | .dotted name | name | anything else
const LEAN_TOKEN =
  /(\/-[\s\S]*?-\/)|(--[^\n]*)|("(?:\\.|[^"\\\n])*")|(\b\d+(?:\.\d+)?\b)|(\.[A-Za-z_][A-Za-z0-9_'!?]*)|([A-Za-z_][A-Za-z0-9_'!?]*)|([\s\S])/g;

function highlightLean(source) {
  const out = [];
  let key = 0;
  let previous = ''; // the last word or symbol before this one, spaces apart
  const push = (className, text) => out.push(<span key={key++} className={className}>{text}</span>);

  for (const match of source.matchAll(LEAN_TOKEN)) {
    const [text, block, line, string, number, dotted, name] = match;
    if (block || line) {
      push('lean-comment', text);
    } else if (string || number) {
      out.push(text);
      previous = text;
    } else if (dotted) {
      push('lean-const', text);
      previous = text;
    } else if (name) {
      if (LEAN_KEYWORDS.has(text)) push('lean-keyword', text);
      else if (/^[A-Z]/.test(text) || LEAN_DECLARES.has(previous) || previous === '|') push('lean-const', text);
      else push('lean-var', text);
      previous = text;
    } else {
      out.push(text);
      if (!/\s/.test(text)) previous = text;
    }
  }
  return out;
}

export function Code({ className, children, wrap, ...rest }) {
  if (className === 'language-python' && typeof children === 'string') {
    return <code className={className} {...rest}>{highlightPython(children, wrap)}</code>;
  }
  if (className === 'language-lean' && typeof children === 'string') {
    return <code className={className} {...rest}>{highlightLean(children)}</code>;
  }
  return <code className={className} {...rest}>{children}</code>;
}
