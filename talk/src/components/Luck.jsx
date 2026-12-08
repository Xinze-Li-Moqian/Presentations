import { useContext } from 'react';
import { StepContext } from './steps.js';

/*
 * The picture of the stop on luck (Talk 2): useless factors, each a dot placed by the t-statistic of its mean IC,
 * drawn step by step as the steps of the stop are lit (a { steps } block on the same stop):
 *   0  the factors tried, on the years of the search
 *   1  the gate: those at or above it, lit
 *   2  the variants of those that passed, on the same years, hollow, on the line of their parent
 *   3  the good pool: the passed ideas, ringed
 *   4  the same ideas on new years, in a second row
 * Outside a walk every step is drawn. The data is made by scripts/luck.py (src/talk2/luck.js).
 */

const W = 720;
const H = 206;
const LEFT = 104;
const RIGHT = 16;
const T0 = -3;
const T1 = 3.6;
const ROWS = [58, 146]; // the centres of the two rows: the years of the search, the new years
const SPREAD = 26; // half the height of a row
const x = (t) => LEFT + ((t - T0) / (T1 - T0)) * (W - LEFT - RIGHT);
const y = (row, i) => ROWS[row] + (((i * 0.6180339887) % 1) * 2 - 1) * SPREAD; // a fixed spread, so that dots do not hide each other

export function Luck({ luck }) {
  const walk = useContext(StepContext);
  const at = walk ? (walk.step ?? -1) : 4;
  const { gate, train, variants, test } = luck;
  const passed = train.flatMap((t, i) => (t >= gate ? [i] : []));
  const ticks = [-3, -2, -1, 0, 1, 2, 3];
  const bottom = at >= 4 ? ROWS[1] + SPREAD + 8 : ROWS[0] + SPREAD + 8;
  return (
    <div className="luck">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Useless factors placed by their t-statistic, step by step">
        <text className="luck-row" x={0} y={ROWS[0] - 4}>
          2020–2022
        </text>
        <text className="luck-sub" x={0} y={ROWS[0] + 14}>
          the search
        </text>
        <g className={at >= 4 ? 'luck-on' : 'luck-off'}>
          <text className="luck-row" x={0} y={ROWS[1] - 4}>
            2024–2026
          </text>
          <text className="luck-sub" x={0} y={ROWS[1] + 14}>
            new data
          </text>
        </g>
        <line className="luck-zero" x1={x(0)} x2={x(0)} y1={ROWS[0] - SPREAD - 6} y2={H - 26} />
        <g className="luck-axis">
          <line x1={x(T0)} x2={x(T1)} y1={H - 22} y2={H - 22} />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={H - 22} y2={H - 17} />
              <text x={x(t)} y={H - 4}>
                {t}
              </text>
            </g>
          ))}
        </g>
        {at >= 1 && (
          <g>
            <line className="luck-gate" x1={x(gate)} x2={x(gate)} y1={16} y2={bottom} />
            <text className="luck-gate-label" x={x(gate) + 5} y={22}>
              gate
            </text>
          </g>
        )}
        {at >= 4 &&
          passed.map((i) => (
            <line key={`m${i}`} className="luck-move" x1={x(train[i])} y1={y(0, i)} x2={x(test[i])} y2={y(1, i)} />
          ))}
        {at >= 2 &&
          variants.map(([p, t], k) => <line key={`l${k}`} className="luck-tie" x1={x(train[p])} y1={y(0, p)} x2={x(t)} y2={y(0, p)} />)}
        {at >= 0 &&
          train.map((t, i) => <circle key={i} className={at >= 1 && t >= gate ? 'luck-dot pass' : 'luck-dot'} cx={x(t)} cy={y(0, i)} r={3.3} />)}
        {at >= 2 &&
          variants.map(([p, t], k) => (
            <circle key={`v${k}`} className={t >= gate ? 'luck-variant pass' : 'luck-variant'} cx={x(t)} cy={y(0, p)} r={4.2} />
          ))}
        {at >= 3 && passed.map((i) => <circle key={`r${i}`} className="luck-ring" cx={x(train[i])} cy={y(0, i)} r={7.5} />)}
        {at >= 4 && passed.map((i) => <circle key={`t${i}`} className="luck-test" cx={x(test[i])} cy={y(1, i)} r={4.2} />)}
      </svg>
    </div>
  );
}
