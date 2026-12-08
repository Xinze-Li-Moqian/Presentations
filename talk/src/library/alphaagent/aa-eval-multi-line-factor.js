// Term: a function of the code of AlphaAgent, with its body (linked from the code of Talk 2, the stop on the two
// checks). The body is simplified to its two steps: several lines of a factor, intraday data and the details of
// the error are left out.

export default {
  kind: 'Method',
  label: 'eval_multi_line_factor',
  topics: ['llm-agents', 'factor-investing'],
  short: 'What the engine of AlphaAgent does with the text of the agent: it reads the text with the grammar, then runs it with the table of operators as its names. Each step can refuse.',
  refs: ['alphaagent-code'],
  see: ['aa-build-operator-namespace'],
  code: [
    'def eval_multi_line_factor(text, data):',
    '    # check 1, the grammar: a text that is not a formula fails here, in the phase "parse"',
    '    code = compile_multi_line_factor(text, columns=data.columns)',
    '',
    '    # the names that exist: the operators and the columns (and NumPy, pandas, builtins)',
    '    ctx = {**build_operator_namespace(), **columns_of(data)}',
    '',
    '    # check 2, the names: a name outside ctx fails here',
    '    try:',
    '        return eval(code, ctx)',
    '    except NameError as e:',
    '        raise MultiLineFactorEvalError(f"undefined name {e.name!r}", phase="eval")',
  ].join('\n'),
  source: 'Simplified from alphaagent/dsl/eval.py, July 2026',
};
