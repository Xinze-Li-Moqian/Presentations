"""The simulation of Talk 2, the stop on luck (src/talk2/content.js, id 'luck'): 200 useless factors searched
on one sample, with variants of those that pass, and the passed ideas tested again on new data.

  - A useless factor has a t-statistic of its mean IC that is standard normal, the same for every factor and
    independent across factors: its train t and its test t are two independent draws.
  - A variant of a factor ranks the coins almost as its parent does: on the same years its t is
    RHO * t(parent) + sqrt(1 - RHO^2) * noise.
  - The seed is the first one, from 0, for which 5 of the 200 pass the gate, 10 to 12 of the 15 variants pass,
    and none of the 5 passes again on new data; the values are rounded to 2 decimals before they are compared.

Run: python3 scripts/luck.py  (writes src/talk2/luck.js; the standard library only)."""

import json
import math
import random
from pathlib import Path

N, VARIANTS, GATE, RHO = 200, 3, 2.0, 0.95
OUT = Path(__file__).resolve().parent.parent / 'src' / 'talk2' / 'luck.js'


def draw(seed):
    rng = random.Random(seed)
    train = [round(rng.gauss(0, 1), 2) for _ in range(N)]
    passed = [i for i, t in enumerate(train) if t >= GATE]
    variants = [[p, round(RHO * train[p] + math.sqrt(1 - RHO**2) * rng.gauss(0, 1), 2)] for p in passed for _ in range(VARIANTS)]
    test = {p: round(rng.gauss(0, 1), 2) for p in passed}
    return train, passed, variants, test


def main():
    for seed in range(100000):
        train, passed, variants, test = draw(seed)
        if len(passed) != 5 or not 10 <= sum(v >= GATE for _, v in variants) <= 12 or max(test.values()) >= GATE:
            continue
        data = {'seed': seed, 'gate': GATE, 'train': train, 'variants': variants, 'test': {str(k): v for k, v in test.items()}}
        OUT.write_text(
            '// Made by scripts/luck.py: do not edit. 200 useless factors, the variants of those that pass, and the\n'
            '// passed ideas on new data (see that script).\n\n'
            f'export default {json.dumps(data)};\n'
        )
        print(f'seed {seed}: {len(passed)} of {N} pass, {sum(v >= GATE for _, v in variants)} of {len(variants)} variants pass, test {test}')
        return
    raise SystemExit('no seed found')


if __name__ == '__main__':
    main()
