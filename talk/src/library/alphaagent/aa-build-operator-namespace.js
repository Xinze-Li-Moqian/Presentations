// Term: a function of the code of AlphaAgent, with its body (linked from the code of Talk 2, the stop on the list
// of operators). The body is simplified: one built-in module, no extension modules, no conflicts.

export default {
  kind: 'Method',
  label: 'build_operator_namespace',
  topics: ['llm-agents', 'factor-investing'],
  short: 'The list of operators of AlphaAgent: a table from the name of each operator to its function. The engine runs a formula with the names of this table.',
  refs: ['alphaagent-code'],
  see: ['aa-operator-catalog-markdown'],
  code: [
    'def build_operator_namespace():',
    '    ns = {}                                          # name -> function',
    '    operators = importlib.import_module(BUILTIN)     # the file of operators of the engine',
    '    for name in dir(operators):',
    '        fn = getattr(operators, name)',
    '        if is_operator_name(name) and callable(fn):  # operators are named in capitals: TS_MEAN, RANK',
    '            ns[name] = fn',
    '    return ns                                        # other modules can add operators, by the same rule',
  ].join('\n'),
  source: 'Simplified from alphaagent/dsl/registry.py, July 2026',
};
