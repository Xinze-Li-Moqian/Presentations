// Term: a function of the code of AlphaAgent, with its body (linked from the code of Talk 2, the stop on the list
// of operators). The body is simplified: no handling of a function without a signature.

export default {
  kind: 'Method',
  label: 'operator_catalog_markdown',
  topics: ['llm-agents', 'factor-investing'],
  short: 'The same list of operators, written out as text for the prompt: one line per operator, with its arguments and the first line of its description.',
  refs: ['alphaagent-code'],
  see: ['aa-build-operator-namespace'],
  code: [
    'def operator_catalog_markdown():',
    '    ns = build_operator_namespace()                  # the same table',
    '    lines = []',
    '    for name in sorted(ns):',
    '        arguments = inspect.signature(ns[name])',
    '        summary = (inspect.getdoc(ns[name]) or "").split("\\n")[0]',
    '        lines.append(f"- `{name}{arguments}`: {summary}")',
    '    return "\\n".join(lines)                          # one line per operator, for the prompt',
  ].join('\n'),
  source: 'Simplified from alphaagent/dsl/catalog.py, July 2026',
};
