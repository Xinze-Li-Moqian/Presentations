import { useContext } from 'react';
import { StepContext } from './steps.js';

/*
 * Pictures and tables that are drawn step by step in a walk through a figure (pages/FigureWalk.jsx): each reads the
 * step lit from StepContext, and outside a walk shows its last step. `Rich` draws text (Blocks.jsx gives its own).
 *
 *   RevealTable  { reveal: { head, rows, numeric, base, steps: [{ show, lit, rows, note, mark }] } }: a table whose
 *                columns appear step by step (`base` from the start), with the columns and rows of the step lit and
 *                its note under it. Its steps are the steps of the stop.
 *   IcPlot       { icplot: { names, s, r } }: the scores and the returns of one day as a scatter, drawn along the
 *                four steps of a { reveal } on the same stop: the scores, the returns, the means, the IC.
 *   GatePlot     { gate: { days, tauIC, tauT, factors: [{ name, ics }], steps: [{ note, mark }] } }: the daily ICs of
 *                a few factors, then their means against tauIC, then their bands of tauT standard errors against 0,
 *                then the verdicts. Its steps are the steps of the stop.
 */

const useAt = (last) => {
  const walk = useContext(StepContext);
  return walk ? (walk.step ?? -1) : last;
};

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function RevealTable({ reveal, Rich }) {
  const { head, rows, numeric, base = [0], steps, intro = '' } = reveal;
  const at = useAt(steps.length - 1);
  const shown = new Set(base);
  steps.slice(0, at + 1).forEach((s) => (s.show ?? []).forEach((c) => shown.add(c)));
  const step = at >= 0 ? steps[at] : null;
  const lit = new Set(step ? (step.lit ?? step.show ?? []) : []);
  const litRows = new Set(step?.rows ?? []);
  const cls = (c) => [!shown.has(c) && 'off', lit.has(c) && 'lit'].filter(Boolean).join(' ') || undefined;
  return (
    <div className="reveal">
      <table className={numeric ? 'numeric' : undefined}>
        <thead>
          <tr>
            {head.map((h, c) => (
              <th key={c} className={cls(c)}>
                <Rich text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, n) => (
            <tr key={n} className={litRows.has(n) ? 'lit' : undefined}>
              {row.map((cell, c) => (
                <td key={c} className={cls(c)}>
                  <Rich text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {(intro || steps.some((s) => s.note)) && (
        <p className="step-note">
          <Rich text={step ? (step.note ?? '') : intro} />
        </p>
      )}
    </div>
  );
}

export function IcPlot({ icplot }) {
  const at = useAt(3);
  const { names, s, r } = icplot;
  const ms = mean(s);
  const mr = mean(r);
  const ds = s.map((v) => v - ms);
  const dr = r.map((v) => v - mr);
  const ic = ds.reduce((a, d, i) => a + d * dr[i], 0) / Math.sqrt(ds.reduce((a, d) => a + d * d, 0) * dr.reduce((a, d) => a + d * d, 0));
  const W = 250;
  const H = 236;
  const [X0, X1, Y0, Y1] = [-1.6, 2.6, -1.7, 2.4];
  const x = (v) => 34 + ((v - X0) / (X1 - X0)) * (W - 44);
  const y = (v) => 16 + ((Y1 - v) / (Y1 - Y0)) * (H - 52);
  const ticks = [-1, 0, 1, 2];
  return (
    <div className="icplot">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The scores and the returns of one day, as a scatter">
        <line className="ic-zero" x1={x(X0)} x2={x(X1)} y1={y(0)} y2={y(0)} />
        <line className="ic-zero" x1={x(0)} x2={x(0)} y1={y(Y1)} y2={y(Y0)} />
        {ticks.map((t) => (
          <g key={t} className="ic-tick">
            <text x={x(t)} y={y(Y0) + 14}>
              {t}%
            </text>
            <text x={x(X0) - 4} y={y(t) + 4} className="left">
              {t}%
            </text>
          </g>
        ))}
        <text className="ic-axis" x={x(X1)} y={H - 4}>
          score today
        </text>
        <text className="ic-axis left" x={4} y={10}>
          return after
        </text>
        {at >= 2 && (
          <g>
            <line className="ic-mean" x1={x(ms)} x2={x(ms)} y1={y(Y1)} y2={y(Y0)} />
            <line className="ic-mean" x1={x(X0)} x2={x(X1)} y1={y(mr)} y2={y(mr)} />
            {s.map((v, i) => (
              <rect
                key={`q${i}`}
                className={ds[i] * dr[i] >= 0 ? 'ic-area agree' : 'ic-area disagree'}
                x={Math.min(x(v), x(ms))}
                y={Math.min(y(r[i]), y(mr))}
                width={Math.abs(x(v) - x(ms))}
                height={Math.abs(y(r[i]) - y(mr))}
              />
            ))}
          </g>
        )}
        {at >= 0 &&
          s.map((v, i) => (
            <g key={names[i]} className="ic-point" style={{ transform: `translate(${x(v)}px, ${at >= 1 ? y(r[i]) : y(0)}px)` }}>
              <circle r={4.5} />
              <text x={7} y={-6}>
                {names[i]}
              </text>
            </g>
          ))}
        {at >= 3 && (
          <text className="ic-result" x={x(X1)} y={y(Y1) + 14}>
            IC = {ic.toFixed(2)}
          </text>
        )}
      </svg>
    </div>
  );
}

export function GatePlot({ gate, Rich }) {
  const { days, tauIC, tauT, factors, steps, intro = '' } = gate;
  const at = useAt(steps.length - 1);
  const stats = factors.map(({ ics }) => {
    const m = mean(ics);
    const sd = Math.sqrt(ics.reduce((a, v) => a + (v - m) ** 2, 0) / (ics.length - 1));
    const se = sd / Math.sqrt(ics.length);
    return { m, se, t: m / se, low: m - tauT * se, high: m + tauT * se };
  });
  // what each factor fails, and from which step it shows: too weak at the step of the means, too noisy at the step
  // of the bands, passes at the last
  const verdict = (k) => {
    const { m, t } = stats[k];
    if (m < tauIC) return at >= 1 ? ['no', 'too weak'] : null;
    if (t < tauT) return at >= 2 ? ['no', 'too noisy'] : null;
    return at >= 3 ? ['yes', 'passes'] : null;
  };
  const [L0, L1] = [-0.02, 0.06];
  const lx = (v) => 16 + ((v - L0) / (L1 - L0)) * 228;
  const ticks = [-0.02, 0, 0.02, 0.04, 0.06];
  return (
    <div className="gateplot">
      <div className="gate-grid">
        <span />
        <span className="gate-head">Daily IC, {days} days</span>
        <span className="gate-head">Mean, and ±{tauT} standard errors</span>
        <span />
        {factors.map((f, k) => {
          const v = verdict(k);
          const { m, low, high } = stats[k];
          return [
            <span key={`n${k}`} className="gate-name">
              <Rich text={f.name} />
            </span>,
            <svg key={`s${k}`} viewBox="0 0 300 50" preserveAspectRatio="none" className={at >= 0 ? 'gate-strip' : 'gate-strip off'}>
              <line x1={0} x2={300} y1={25} y2={25} className="gate-zero" />
              {f.ics.map((ic, i) => (
                <circle key={i} cx={(i / (f.ics.length - 1)) * 300} cy={25 - ic * 24} r={0.9} />
              ))}
            </svg>,
            <svg key={`i${k}`} viewBox="0 0 260 50" className="gate-interval">
              <line x1={lx(0)} x2={lx(0)} y1={4} y2={46} className="gate-zero" />
              {at >= 1 && <line x1={lx(tauIC)} x2={lx(tauIC)} y1={4} y2={46} className="gate-bar" />}
              {at >= 2 && (
                <g className={low > 0 ? 'gate-band clear' : 'gate-band touches'}>
                  <line x1={lx(low)} x2={lx(high)} y1={25} y2={25} />
                  <line x1={lx(low)} x2={lx(low)} y1={19} y2={31} />
                  <line x1={lx(high)} x2={lx(high)} y1={19} y2={31} />
                </g>
              )}
              {at >= 1 && <circle cx={lx(m)} cy={25} r={4.5} className={m < tauIC ? 'gate-mean weak' : 'gate-mean'} />}
            </svg>,
            <span key={`v${k}`} className={v ? `gate-verdict ${v[0]}` : 'gate-verdict'}>
              {v ? v[1] : ''}
            </span>,
          ];
        })}
        <span />
        <span />
        <svg viewBox="0 0 260 22" className="gate-axis">
          {ticks.map((t) => (
            <text key={t} x={lx(t)} y={14}>
              {t === 0 ? '0' : t.toFixed(2)}
            </text>
          ))}
          {at >= 1 && (
            <text x={lx(tauIC)} y={14} className="bar">
              {tauIC.toFixed(2)}
            </text>
          )}
        </svg>
        <span />
      </div>
      <p className="step-note">
        <Rich text={at >= 0 ? steps[at].note : intro} />
      </p>
    </div>
  );
}
