"""The daily ICs of Talk 2, the stop on the gate (src/talk2/content.js, id 'gate'): three made-up factors over the
1096 days of 2020-2022, each with the mean IC and the standard deviation of the example of that stop.

  - Each series is drawn from a normal distribution, then shifted and scaled so that its mean and its standard
    deviation (with T - 1) are exactly those of the example; the values are rounded to 4 decimals.
  - The seed is the first one, from 0, for which every value lies within [-0.95, 0.95] (an IC lies in [-1, 1]).

Run: python3 scripts/gate.py  (writes src/talk2/gate.js; the standard library only)."""

import json
import random
from pathlib import Path

T = 1096  # the days of 2020, 2021 and 2022
FACTORS = [('size', 0.03, 0.12), ('momentum', 0.02, 0.30), ('volume-shock', 0.004, 0.03)]
OUT = Path(__file__).resolve().parent.parent / 'src' / 'talk2' / 'gate.js'


def series(rng, mean, sd):
    x = [rng.gauss(0, 1) for _ in range(T)]
    m = sum(x) / T
    s = (sum((v - m) ** 2 for v in x) / (T - 1)) ** 0.5
    return [round(mean + sd * (v - m) / s, 4) for v in x]


def main():
    for seed in range(100000):
        rng = random.Random(seed)
        data = {key: series(rng, mean, sd) for key, mean, sd in FACTORS}
        if max(abs(v) for xs in data.values() for v in xs) > 0.95:
            continue
        OUT.write_text(
            '// Made by scripts/gate.py: do not edit. The daily ICs of three made-up factors over 2020-2022.\n\n'
            f'export default {json.dumps({"seed": seed, "days": T, "ics": data})};\n'
        )
        for key, xs in data.items():
            m = sum(xs) / T
            s = (sum((v - m) ** 2 for v in xs) / (T - 1)) ** 0.5
            print(f'{key}: mean {m:.4f}, sd {s:.4f}, t {m / (s / T ** 0.5):.2f}')
        print('seed', seed)
        return
    raise SystemExit('no seed found')


if __name__ == '__main__':
    main()
