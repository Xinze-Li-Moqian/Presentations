"""The figures of the papers, on the dark ground of the site.

    python3 scripts/figures.py            # write src/figures/dark/* and src/figures/dark/regions.json
    python3 scripts/figures.py --boxes D  # also write, into D, each figure with its boxes numbered

A figure drawn as a PDF is turned into SVG with pdftocairo (poppler) and stays a vector: every colour in
it is mapped. A figure that only exists as a PNG gets the same mapping pixel by pixel (needs Pillow and NumPy).

The mapping turns light into dark and dark into light and keeps the hue: black text becomes white, the white
(or off-white) page becomes the ground of the site, a pale box becomes a dark box of the same colour, a dark line
a light one. In a figure of KEEP_STRONG, a strong colour of middle lightness (a coloured word, a logo) is kept.
The cream of the SFT boxes is pulled towards yellow, which reads better on dark than the brown it would become.

--boxes lists the closed shapes of each SVG big enough to be a box (the modules of the figure) with their place in the figure's
own units, and draws them numbered over the figure, so that the regions a page lights up can be read off.
"""

import colorsys
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]  # APS1053Talks: the site (talk/) next to the folder of each talk, which holds its papers
PAPERS = ROOT / 'tauric-research' / 'papers'
OUT = HERE.parent / 'src' / 'figures' / 'dark'

R1 = PAPERS / 'Trading-R1_2509.11420v1' / 'source' / 'figures'
TA = PAPERS / 'TradingAgents_2412.20138v7' / 'source' / 'figures'
FH = PAPERS / 'FinanceHarness_2607.27853v2' / 'source' / 'figures'
FW = ROOT / 'financial-world-model' / 'papers' / 'Towards-Financial-World-Modeling_2610.09048v2' / 'source' / 'figures'
HF = ROOT / 'crypto-factor-dsl' / 'papers' / 'From-Hypotheses-to-Factors_2604.26747v1' / 'source' / 'figures'

FIGURES = {
    'trading-r1-fig1-schema': R1 / 'schema.pdf',
    'trading-r1-fig2a-thesis-sampling': R1 / 'thesis_sampling.pdf',
    'trading-r1-fig2b-reasoning-distillation': R1 / 'reasoning_distillation.pdf',
    'trading-r1-fig3-supervised-finetune': R1 / 'supervised_finetune.pdf',
    'trading-r1-fig4-reinforcement-learning': R1 / 'reinforcement_learning.pdf',
    'trading-r1-reward-matrix': R1 / 'reward_matrix.pdf',
    'tradingagents-fig1-schema': TA / 'schema.png',
    'tradingagents-fig2-analyst': TA / 'analyst.pdf',
    'tradingagents-fig3-researcher': TA / 'researcher.pdf',
    'tradingagents-fig4-trader': TA / 'trader.pdf',
    'tradingagents-fig5-risk': TA / 'risk_mgmt.pdf',
    'tradingagents-fig6-aapl-trades': TA / 'AAPL' / 'details.pdf',
    'tradingagents-fig7-aapl-returns': TA / 'AAPL' / 'compare.pdf',
    'tradingagents-fig9-amzn-returns': TA / 'AMZN' / 'compare.pdf',
    'tradingagents-fig11-googl-returns': TA / 'GOOGL' / 'compare.pdf',
    'financeharness-fig1-benchmark-pipeline': FH / 'benchmark-pipeline.pdf',
    'financeharness-fig2-question-types': FH / 'dataset' / 'taxonomy-mix.pdf',
    'financeharness-fig3-expert-review': FH / 'dataset' / 'annotation-quality.pdf',
    'financeharness-fig4-cutoff-dates': FH / 'dataset' / 'temporal-coverage.pdf',
    'financeharness-fig5-cost-and-score': FH / 'frontier-plot.png',
    'financeharness-fig6-model-size-and-score': FH / 'performance-vs-scale.pdf',
    'hypotheses-fig1-agentic-ai': HF / 'agentAI.png',
    'hypotheses-fig2-quintile-backtest': HF / 'signal_backtest_equal.png',
    'hypotheses-fig3-fee-sensitivity': HF / 'fee_comparison_equal.png',
    'worldmodel-fig1-overview': FW / 'hero_figure_no_latent.pdf',
    'worldmodel-fig2-regimes': FW / 'full_data_multihead_highlighted.pdf',
    'worldmodel-fig3-augmentations': FW / 'lejepa_augmentations.pdf',
    'worldmodel-fig4-probe-size': FW / 'probe_fit_breadth.pdf',
    'worldmodel-fig5-variance': FW / 'variance_decomp_boxes_floor.pdf',
    'worldmodel-fig6-scaling': FW / 'supervised_scaling.pdf',
    'worldmodel-fig7-decay': FW / 'forward_eval_v2_decay.pdf',
    'worldmodel-organization-tasks': FW / 'fixed_panel_metric_diagram_clean.pdf',
    'worldmodel-factor-tasks': FW / 'factor_diagram_clean.pdf',
    'worldmodel-fig8-summary': FW / 'task_rank_corr.pdf',
    'worldmodel-fig8b-frontier': FW / 'task_rank_corr_split_org.pdf',
    'worldmodel-efq': FW / 'efq_curve.pdf',
}

# The modules a page can light up, per figure: [x0, y0, x1, y1] read off the figure drawn 2000 units wide.
# Each one is snapped to the box found in the figure that fits it best (see boxes()), when there is one.
REGIONS = {
    'trading-r1-fig1-schema': {
        'teacher': [0, 40, 277, 173], 'planning': [33, 190, 277, 538],
        'stage1': [362, 40, 680, 557], 'sft1': [378, 68, 664, 145], 'ex1': [428, 160, 664, 245], 'rft1': [378, 328, 664, 405], 'out1': [428, 420, 664, 538],
        'stage2': [823, 40, 1141, 557], 'sft2': [838, 68, 1125, 145], 'ex2': [888, 160, 1125, 245], 'rft2': [838, 328, 1125, 405], 'out2': [888, 420, 1125, 538],
        'stage3': [1271, 40, 1590, 557], 'sft3': [1287, 68, 1573, 145], 'ex3': [1337, 160, 1573, 245], 'rft3': [1287, 328, 1573, 405], 'out3': [1337, 420, 1573, 538],
        'mix': [1714, 68, 1998, 145], 'final': [1714, 287, 1998, 405], 'legend': [1614, 450, 1998, 557],
        'distill': [290, 68, 350, 97], 'structured-reward': [370, 265, 540, 296], 'distill-augmentation': [688, 258, 815, 305],
        'claim-reward': [830, 265, 960, 296], 'self-augmentation': [1145, 258, 1268, 305], 'self-augmentation-3': [1280, 265, 1446, 296],
        'enhance': [1748, 180, 1962, 234],
    },
    'trading-r1-fig2a-thesis-sampling': {
        'db': [0, 32, 620, 285], 'sample': [700, 100, 1084, 236], 'llm': [1165, 100, 1452, 236],
        'proposal': [1643, 32, 2000, 285], 'keep': [1672, 58, 1980, 135], 'reject': [1672, 188, 1980, 265], 'if-correct': [1495, 60, 1632, 88],
    },
    'trading-r1-fig2b-reasoning-distillation': {
        'sample': [0, 60, 420, 180], 'recommendation': [0, 260, 420, 345], 'decompose': [600, 135, 828, 252],
        'perspectives': [918, 52, 1262, 392], 'nano': [1355, 135, 1582, 252], 'merge': [1598, 150, 1683, 182], 'out': [1695, 148, 1998, 240],
    },
    'trading-r1-fig3-supervised-finetune': {
        'sample': [0, 40, 420, 158], 'finetune': [487, 0, 1150, 212], 'model': [518, 40, 790, 158], 'lora': [810, 40, 1127, 158],
        'example': [0, 248, 1150, 424], 'response': [1213, 0, 2000, 426], 'thesis': [1230, 56, 1570, 140],
        'distilled': [1615, 56, 1975, 127], 'analysis': [1615, 145, 1975, 301], 'transaction': [1615, 317, 1975, 378],
    },
    'trading-r1-fig4-reinforcement-learning': {
        'db': [0, 32, 846, 333], 'sample': [24, 112, 445, 214], 'model': [526, 122, 790, 241],
        'thesis': [940, 32, 1378, 117], 'proposals': [940, 155, 1378, 241], 'actions': [935, 268, 1380, 317],
        'reward': [1704, 32, 1998, 117], 'penalty': [1704, 155, 1998, 241], 'matrix': [1402, 255, 1848, 333],
        'if-well-structured': [1440, 42, 1668, 70], 'if-correct': [1488, 103, 1625, 130], 'if-wrong': [1488, 170, 1615, 196],
    },
    'tradingagents-fig1-schema': {
        'market': [0, 0, 678, 128], 'social': [0, 142, 678, 268], 'news': [0, 283, 678, 433], 'fundamentals': [0, 450, 678, 603],
        'researchers': [782, 0, 1100, 603], 'bull': [815, 35, 1078, 190], 'discussion': [862, 248, 1030, 284], 'bear': [815, 343, 1078, 497],
        'trader': [1168, 160, 1346, 362], 'risk': [1462, 0, 1736, 246], 'aggressive': [1512, 62, 1736, 112], 'neutral': [1512, 120, 1736, 170],
        'conservative': [1512, 178, 1736, 228], 'manager': [1822, 42, 1998, 242], 'deep-thinking': [1388, 362, 1770, 437],
        'execution': [1590, 480, 2000, 603], 'overview': [1138, 482, 1546, 600],
    },
    'financeharness-fig1-benchmark-pipeline': {
        'infra': [22, 22, 905, 470], 'web-corpus': [65, 113, 406, 195], 'domain-filter': [146, 230, 300, 268],
        'finance-articles': [65, 315, 406, 395], 'key-facts': [141, 412, 368, 450], 'env': [457, 277, 509, 313],
        'sandbox-label': [583, 117, 853, 172], 'sandbox': [556, 206, 881, 443], 'qwen': [577, 228, 858, 315], 'faiss': [577, 337, 858, 423],
        'harness': [968, 22, 1980, 472], 'orchestration': [1002, 113, 1176, 365], 'capability': [1195, 113, 1368, 365],
        'tools': [1387, 113, 1560, 365], 'runtime': [1580, 113, 1753, 365], 'maas': [1772, 113, 1945, 365], 'harness-text': [1002, 392, 1876, 449],
        'gym': [22, 515, 1980, 1450], 'graph': [43, 537, 603, 1362], 'semantic': [65, 558, 409, 663], 'motifs': [65, 705, 580, 1260],
        'entity': [95, 727, 445, 812], 'linkage': [154, 835, 259, 877], 'narrative': [154, 932, 274, 975], 'divergence': [154, 1030, 295, 1072],
        'situations': [95, 1140, 295, 1227],
        'generation': [665, 535, 1265, 1362], 'cutoff': [699, 558, 1230, 663], 'conditional': [720, 727, 1105, 812],
        'questions': [799, 835, 924, 877], 'rubrics': [799, 930, 897, 972], 'thesis': [799, 1030, 886, 1072], 'qpool': [723, 1140, 935, 1227],
        'curation': [1327, 537, 1957, 1362], 'training': [1352, 558, 1933, 965], 'expert': [1366, 1055, 1622, 1130],
        'balancing': [1661, 1055, 1918, 1130], 'chain': [1366, 1162, 1622, 1238], 'quality': [1661, 1162, 1918, 1238],
    },
    'tradingagents-fig2-analyst': {
        'market': [0, 0, 975, 565], 'social': [1025, 0, 2000, 565], 'news': [0, 615, 975, 1180], 'fundamentals': [1025, 615, 2000, 1180],
        'market-summary': [22, 240, 952, 540], 'social-summary': [1048, 240, 1978, 540], 'news-summary': [22, 855, 952, 1155], 'fundamentals-summary': [1048, 855, 1978, 1155],
    },
    'tradingagents-fig3-researcher': {
        'bull': [0, 0, 888, 595], 'bear': [1112, 0, 2000, 595], 'debate': [905, 200, 1095, 395],
        'bull-summary': [22, 238, 865, 572], 'bear-summary': [1135, 238, 1978, 572],
    },
    'tradingagents-fig4-trader': {
        'trader': [50, 55, 230, 235], 'summary': [52, 287, 962, 575], 'decision': [1037, 50, 1950, 582],
    },
    'tradingagents-fig5-risk': {
        'risky': [24, 28, 775, 170], 'neutral': [24, 218, 775, 360], 'safe': [24, 408, 810, 552], 'team': [0, 0, 888, 595],
        'report': [910, 170, 1092, 322], 'manager': [1112, 0, 2000, 595], 'manager-summary': [1135, 238, 1978, 572],
    },
}


def snap(estimate, size, found):
    """The estimate (2000 units wide) in the figure's own units, or the found box that fits it best."""
    k = size[0] / 2000
    x0, y0, x1, y1 = (v * k for v in estimate)
    est = [x0, y0, x1 - x0, y1 - y0]

    def iou(a, b):
        ix = max(0, min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0]))
        iy = max(0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]))
        inter = ix * iy
        return inter / (a[2] * a[3] + b[2] * b[3] - inter)

    best = max(found, key=lambda b: iou(est, b), default=None)
    box = best if best and iou(est, best) > 0.6 else est
    return [round(v, 1) for v in box]


GROUND = (0.0, 0.0, 0.0)  # the ground of the site: black
G_H, G_L, G_S = colorsys.rgb_to_hls(*GROUND)
K = (1 - 0.46 - G_L) / 0.5  # the light half meets the dark half at l = 0.5


# The figures whose strong colours are words and logos, not the fills of boxes: those colours are kept as they
# are, which they read well as on dark. (In the others the same colours fill large boxes, which must darken.)
KEEP_STRONG = {'financeharness-fig6-model-size-and-score'}


def unblue(r, g, b):
    """The site has no blue and no pink: cyan, blue, violet and magenta turn to the grey of the same lightness, so
    that the lines and frames of a figure are white or grey on black. Red, yellow and green are kept."""
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if 0.42 < h < 0.95:
        s = 0.0
    return colorsys.hls_to_rgb(h, l, s)


def dark(r, g, b, keep_strong=False):
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if keep_strong and l > 0.5 and s > 0.35 and l < 0.78:
        return unblue(r, g, b)
    if l > 0.5:
        l2 = G_L + (1 - l) * K
        if (l > 0.96 and s < 0.2) or l > 0.99:  # the white or off-white of the page: the ground itself
            return GROUND
        if s < 0.05 or (l > 0.9 and s < 0.2):  # greys
            h, s = G_H, G_S * (l - 0.5) * 2  # greys and white take the tint of the ground
        else:
            s = min(1.0, s * 1.15 + 0.05)
            if 0.05 < h < 0.15 and s > 0.4:  # the cream of SFT: towards yellow, not brown
                h, s = 0.14, min(s, 0.62)
    else:
        l2 = 1 - l * 0.92
    return unblue(*colorsys.hls_to_rgb(h, min(max(l2, 0.0), 1.0), s))


RGB = re.compile(r'rgb\(\s*([\d.]+)%\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)')


def dark_svg(pdf, out, keep_strong=False):
    svg = subprocess.run(['pdftocairo', '-svg', str(pdf), '-'], check=True, capture_output=True, text=True).stdout

    def sub(m):
        r, g, b = dark(*(float(x) / 100 for x in m.groups()), keep_strong)
        return f'rgb({r * 100:.2f}%, {g * 100:.2f}%, {b * 100:.2f}%)'

    # coordinates to two decimals: pdftocairo writes six, which nobody can see, and the page carries every figure
    svg = re.sub(r'(-?\d+\.\d{3,})', lambda m: f'{float(m.group(1)):.2f}'.rstrip('0').rstrip('.'), RGB.sub(sub, svg))
    out.write_text(svg)


def dark_png(png, out, keep_strong=False):
    import numpy as np
    from PIL import Image

    im = Image.open(png).convert('RGBA')
    white = Image.new('RGBA', im.size, (255, 255, 255, 255))
    rgb = np.asarray(Image.alpha_composite(white, im).convert('RGB')).astype(np.float64) / 255
    # the same mapping as dark(), on every pixel: only the colours that occur are worked out
    flat = (rgb * 255).round().astype(np.int64)
    keys = flat[..., 0] * 65536 + flat[..., 1] * 256 + flat[..., 2]
    uniq, inverse = np.unique(keys.ravel(), return_inverse=True)
    table = np.array([dark(((k >> 16) & 255) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255, keep_strong) for k in uniq])
    mapped = (table[inverse].reshape(rgb.shape) * 255).round().astype(np.uint8)
    Image.fromarray(mapped, 'RGB').save(out, optimize=True)


NUM = re.compile(r'-?\d+(?:\.\d+)?')


def boxes(svg_text):
    """The closed shapes of the figure big enough to be a module: [x, y, w, h] in the figure's units.
    (These figures draw the outline of a box as a filled ring, not as a stroke.)"""
    found = []
    for m in re.finditer(r'<path([^>]*)>', svg_text):
        attrs = m.group(1)
        if 'clip-rule' in attrs:  # a clip path, not a shape
            continue
        d = re.search(r' d="([^"]*)"', attrs)
        if not d or 'Z' not in d.group(1):
            continue
        n = [float(v) for v in NUM.findall(d.group(1))]
        xs, ys = n[0::2], n[1::2]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        if x1 - x0 < 18 or y1 - y0 < 10:
            continue
        box = [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]
        if not any(all(abs(a - b) < 1.5 for a, b in zip(box, f)) for f in found):
            found.append(box)
    return found


def arrows(svg_text):
    """The arrows and connecting lines of a figure: [{'d', 'fill', 'pts', 'box'}].
    These figures draw a line as a thin filled shape: an arrow is one shape with its head, a small triangle,
    as one of its parts; a line without a head (a box hung under another) is an elbow of 5 or 6 parts. A box
    is a ring of 9 parts and a letter or an icon has many points, so neither is taken. `pts` are the corners
    of the shape and `heads` where it points: a page lights an arrow when it points into a module it lights, or
    when its ends touch two of them. Shapes that meet are one arrow (a trunk and its branches)."""
    body = svg_text[svg_text.index('</defs>') :] if '</defs>' in svg_text else svg_text
    found = []
    for m in re.finditer(r'<path([^>]*)>', body):
        attrs = m.group(1)
        if 'clip-rule' in attrs:
            continue
        d = re.search(r' d="([^"]*)"', attrs)
        fill = re.search(r'fill="(rgb[^"]+)"', attrs)
        if not d or not fill:
            continue
        n = [float(v) for v in NUM.findall(d.group(1))]
        parts = [p for p in re.split(r'(?=M)', d.group(1)) if p.strip()]
        head = any(len(NUM.findall(p)) == 6 for p in parts)
        elbow = len(parts) in (5, 6) and len(n) <= 70
        if not (head or elbow) or len(n) > 120:
            continue
        xs, ys = n[0::2], n[1::2]
        if max(max(xs) - min(xs), max(ys) - min(ys)) < 8:
            continue
        pts = sorted({(round(x, 1), round(y, 1)) for x, y in zip(xs, ys)})
        # where it points: the middle of each head (a triangle)
        heads = set()
        for p in parts:
            v = [float(x) for x in NUM.findall(p)]
            if len(v) == 6:
                heads.add((round(sum(v[0::2]) / 3, 1), round(sum(v[1::2]) / 3, 1)))
        found.append({'d': [d.group(1)], 'fill': fill.group(1), 'pts': set(pts), 'heads': heads})
    # a branching arrow is drawn as a trunk and its branches, and lines that join as several: the ones that
    # meet (a corner of one at a corner of another) are one arrow
    groups = []
    for f in found:
        meets = [g for g in groups if any(abs(px - qx) < 1.6 and abs(py - qy) < 1.6 for px, py in f['pts'] for qx, qy in g['pts'])]
        for g in meets:
            groups.remove(g)
            f['d'] += g['d']
            f['pts'] |= g['pts']
            f['heads'] |= g['heads']
        groups.append(f)
    out = []
    for g in groups:
        xs = [p[0] for p in g['pts']]
        ys = [p[1] for p in g['pts']]
        out.append({'d': ' '.join(g['d']), 'fill': g['fill'], 'pts': [list(p) for p in sorted(g['pts'])], 'heads': [list(h) for h in sorted(g['heads'])],
                    'box': [min(xs), min(ys), round(max(xs) - min(xs), 1), round(max(ys) - min(ys), 1)]})
    return out


def numbered(svg_text, found, lines=()):
    marks = ''.join(
        f'<rect x="{a["box"][0]}" y="{a["box"][1]}" width="{a["box"][2]}" height="{a["box"][3]}" fill="none" stroke="#ffd60a" stroke-width="0.6" stroke-dasharray="2 1"/>'
        for a in lines
    ) + ''.join(
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#ff4d6d" stroke-width="0.8"/>'
        f'<text x="{x + 1.5}" y="{y + 7}" font-size="7" font-family="Helvetica" fill="#ff4d6d" font-weight="700">{i}</text>'
        for i, (x, y, w, h) in enumerate(found)
    )
    return svg_text.replace('</svg>', marks + '</svg>')


# Figures 2a and 2b of Trading-R1 are one pipeline cut in two: what 2a ends with (the sampled data, and the
# recommendation kept when it is correct) is what 2b starts from. They are put back together, 2a over 2b,
# with the two links between them drawn in the line colour of the figures. The links cross once; the one on
# top leaves a gap in the ground colour round it, so that the crossing reads as one line passing over another.
JOINED = 'trading-r1-fig2-distillation'
LINE = 'rgb(85.75%, 85.75%, 85.75%)'  # unblue() of the line colour of the figures
MARGIN = 14  # room on the left for the link that goes round to the recommendation
GAP = 40  # between the two figures, for the links


def inner(svg_text, prefix):
    """The content of an SVG, with its ids prefixed so that two can live in one file."""
    body = svg_text[svg_text.index('>', svg_text.index('<svg')) + 1 : svg_text.rindex('</svg>')]
    body = re.sub(r'id="([^"]+)"', rf'id="{prefix}\1"', body)
    body = re.sub(r'url\(#([^)]+)\)', rf'url(#{prefix}\1)', body)
    return re.sub(r'href="#([^"]+)"', rf'href="#{prefix}\1"', body)


def join(a_name, b_name, regions):
    a_text, b_text = ((OUT / f'{n}.svg').read_text() for n in (a_name, b_name))
    (aw, ah), (bw, bh) = regions[a_name]['size'], regions[b_name]['size']
    A, B = regions[a_name]['regions'], regions[b_name]['regions']
    oy = ah + GAP
    W, H = MARGIN + max(aw, bw), oy + bh
    shift = lambda r, dy: [round(r[0] + MARGIN, 1), round(r[1] + dy, 1), r[2], r[3]]

    def arrow(x, y, dx, dy):  # a head at (x, y) pointing along (dx, dy)
        px, py = -dy, dx
        return f'<path d="M {x} {y} L {x - 4 * dx + 2.4 * px} {y - 4 * dy + 2.4 * py} L {x - 4 * dx - 2.4 * px} {y - 4 * dy - 2.4 * py} Z" fill="{LINE}"/>'

    s_, k, bs, br = (shift(A['sample'], 0), shift(A['keep'], 0), shift(B['sample'], oy), shift(B['recommendation'], oy))
    # the sampled data: down from 2a's box, across, and down into 2b's
    sx, sy, ex = s_[0] + s_[2] / 2, s_[1] + s_[3], bs[0] + bs[2] * 0.42  # clear of the title over the box
    y1 = ah + GAP * 0.7
    data = f'M {sx} {sy} V {y1} H {ex} V {bs[1] - 1}'
    # the kept recommendation: out of its right side, round the left edge, and into 2b's from the left
    rx, ry = k[0] + k[2], k[1] + k[3] / 2
    y2 = ah + GAP * 0.3
    ty = br[1] + br[3] / 2
    rec = f'M {rx} {ry} H {W - 4} V {y2} H 5 V {ty} H {br[0] - 1}'
    links = (
        f'<path d="{data}" fill="none" stroke="{LINE}" stroke-width="0.9"/>'
        + arrow(ex, bs[1] - 1, 0, 1)
        + f'<path d="{rec}" fill="none" stroke="rgb({GROUND[0] * 100:.2f}%, {GROUND[1] * 100:.2f}%, {GROUND[2] * 100:.2f}%)" stroke-width="4"/>'
        + f'<path d="{rec}" fill="none" stroke="{LINE}" stroke-width="0.9"/>'
        + arrow(br[0] - 1, ty, 1, 0)
    )
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">'
        f'<svg x="{MARGIN}" y="0" width="{aw}" height="{ah}" viewBox="0 0 {aw} {ah}">{inner(a_text, "a-")}</svg>'
        f'<svg x="{MARGIN}" y="{oy}" width="{bw}" height="{bh}" viewBox="0 0 {bw} {bh}">{inner(b_text, "b-")}</svg>'
        f'{links}</svg>'
    )
    (OUT / f'{JOINED}.svg').write_text(svg)
    # the modules of 2b keep their names, but for the two it shares with 2a, which are 'b-sample' and 'b-recommendation'
    joined = {rid: shift(r, 0) for rid, r in A.items()}
    for rid, r in B.items():
        joined[f'b-{rid}' if rid in ('sample', 'recommendation') else rid] = shift(r, oy)
    moved = [
        {
            **a,
            'box': [round(a['box'][0] + MARGIN, 1), round(a['box'][1] + dy, 1), a['box'][2], a['box'][3]],
            'pts': [[round(x + MARGIN, 1), round(y + dy, 1)] for x, y in a['pts']],
            'heads': [[round(x + MARGIN, 1), round(y + dy, 1)] for x, y in a['heads']],
            'at': [MARGIN, dy],
        }
        for half, dy in ((regions[a_name], 0), (regions[b_name], oy))
        for a in half['arrows']
    ]
    # the two links can be lit as lines, not boxes
    return {'size': [W, H], 'regions': joined, 'arrows': moved, 'paths': {'link-data': data, 'link-recommendation': rec}}


# ---------- Talk 2: the framework of "From Hypotheses to Factors", drawn here ----------
# The paper has no figure of its method, so it is drawn from its Sections 3 and 4 in the manner of the other
# figures on the dark ground: one search round (a loop), what it reads (the data, a fixed configuration), and what
# follows the search (the pools, the ridge combination, the portfolio tests). Its modules and arrows are known
# exactly, so they go to regions.json as they are, with no finding.
FRAMEWORK = 'hypotheses-framework'
# The page shows a figure as an <img>, which does not see the fonts of the page: the faces go into the SVG itself.
FONT_FACES = '<style>' + ''.join(
    f'@font-face{{font-family:"Manuscript CM";font-weight:{w};src:url(data:font/woff;base64,'
    + __import__('base64').b64encode((HERE.parent / 'src' / 'fonts' / f).read_bytes()).decode() + ')}'
    for f, w in (('sfrm1095.woff', 400), ('sfbx1095.woff', 700))) + '</style>'
INK, SUB = '#e8e1dd', '#a3a3a3'
FILL = {'dark': '#111111', 'navy': '#1f1f1f', 'olive': '#3a3313', 'green': '#173a1a', 'teal': '#2a2a2a'}  # navy and teal: wine and mauve
F_BOXES = {
    # id: (x0, y0, x1, y1, title, sub, fill)
    'trace': (30, 55, 190, 125, 'Experiment trace', 'append-only: candidates, metrics, notes', 'navy'),
    'agent': (225, 55, 385, 125, 'LLM agent (GPT-5.4)', 'reads the trace, proposes, interprets', 'olive'),
    'mechanical': (428, 52, 572, 84, 'Mechanical variants', '', 'dark'),
    'hypothesis': (428, 96, 572, 128, 'Hypothesis candidates', '', 'olive'),
    'dsl': (612, 55, 752, 125, 'Factor DSL recipe', 'point-in-time inputs, 4 operator families', 'dark'),
    'engine': (612, 190, 752, 260, 'Evaluation engine', 'IC, t-stat, L-S Sharpe, coverage', 'green'),
    'gate': (418, 190, 582, 260, 'Selection gate', 'train window: IC and its t-stat', 'green'),
    'config': (30, 190, 385, 260, 'Fixed configuration', 'splits, gate thresholds, costs, portfolio settings: read-only for the agent', 'dark'),
    'data': (795, 190, 985, 260, 'CoinMarketCap panel', 'daily, 2020 to 2025, filtered', 'navy'),
    'hold': (30, 360, 230, 430, 'Hold pool', 'every candidate that passed', 'teal'),
    'good': (270, 360, 470, 430, 'Good pool', 'curated: strong, diverse, not redundant', 'teal'),
    'ridge': (510, 360, 730, 430, 'Ridge combination', 'fit on 2020 to 2022 only', 'dark'),
    'portfolio': (770, 360, 970, 430, 'Quintile portfolios', 'validation 2023, pure OOS 2024 on, costs', 'dark'),
}
F_GROUPS = {
    'round': (12, 30, 765, 300, 'One search round'),
    'candidates': (418, 42, 582, 138, ''),
    'after': (12, 330, 988, 455, 'After the search stops'),
}
F_ARROWS = [
    # (points, caption, caption place, dashed)
    ([(190, 90), (225, 90)], '', None, False),
    ([(385, 90), (418, 90)], '', None, False),
    ([(582, 90), (612, 90)], '', None, False),
    ([(682, 125), (682, 190)], '', None, False),
    ([(795, 225), (752, 225)], '', None, False),
    ([(612, 225), (582, 225)], '', None, False),
    ([(500, 190), (500, 160), (110, 160), (110, 125)], 'metrics and pass / fail, failures included', (305, 154), False),
    ([(385, 225), (418, 225)], '', None, True),
    ([(540, 260), (540, 315), (130, 315), (130, 360)], 'pass', (548, 288), False),
    ([(230, 395), (270, 395)], '', None, False),
    ([(470, 395), (510, 395)], '', None, False),
    ([(730, 395), (770, 395)], '', None, False),
]


def framework(name=FRAMEWORK, F_BOXES=F_BOXES, F_GROUPS=F_GROUPS, F_ARROWS=F_ARROWS, W=1000, H=470):
    """A figure we draw from the text of a paper that has none of its method: boxes, groups and arrows."""
    font = 'font-family="Manuscript CM, Times New Roman, serif"'
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">', FONT_FACES]
    for x0, y0, x1, y1, label, *side in F_GROUPS.values():
        out.append(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="10" fill="none" stroke="{LINE}" stroke-opacity="0.55" stroke-dasharray="4 3"/>')
        if label:  # over the top left corner, or (for the lower group, which a link comes into on the left) the right;
            # a sixth value, 'left' or 'right', says which when a link comes in on the other side
            right = side[0] == 'right' if side else y0 > H / 2
            out.append(f'<text x="{x1 - 14 if right else x0 + 14}" y="{y0 - 8}" {font} font-size="13" fill="{SUB}" letter-spacing="0.6" text-anchor="{"end" if right else "start"}">{label}</text>')
    arrows = []
    for pts, caption, at, dashed in F_ARROWS:
        d = 'M ' + ' L '.join(f'{x} {y}' for x, y in pts)
        (xa, ya), (xb, yb) = pts[-2], pts[-1]
        k = ((xb - xa) ** 2 + (yb - ya) ** 2) ** 0.5
        ux, uy = (xb - xa) / k, (yb - ya) / k
        head = f'M {xb} {yb} L {xb - 7 * ux - 3.5 * uy} {yb - 7 * uy + 3.5 * ux} L {xb - 7 * ux + 3.5 * uy} {yb - 7 * uy - 3.5 * ux} Z'
        out.append(f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="1.3"{" stroke-dasharray=\"4 3\"" if dashed else ""}/><path d="{head}" fill="{LINE}"/>')
        if caption:
            out.append(f'<text x="{at[0]}" y="{at[1]}" {font} font-size="10" fill="{SUB}">{caption}</text>')
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        arrows.append({'d': d, 'head': head, 'line': True, 'dashed': dashed, 'pts': [list(p) for p in pts], 'heads': [[xb, yb]],
                       'box': [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]})
    regions = {}
    for rid, (x0, y0, x1, y1, title, sub, fill) in F_BOXES.items():
        h = y1 - y0
        out.append(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{h}" rx="7" fill="{FILL[fill]}" stroke="{LINE}" stroke-width="1.3"/>')
        cx = (x0 + x1) / 2
        if sub:
            out.append(f'<text x="{cx}" y="{y0 + h / 2 - 3}" {font} font-size="13.5" font-weight="600" fill="{INK}" text-anchor="middle">{title}</text>')
            # the subtitle on one or two lines
            words, lines, line = sub.split(), [], ''
            for w in words:
                if len(line) + len(w) > (x1 - x0) / 5.2 and line:
                    lines.append(line)
                    line = w
                else:
                    line = f'{line} {w}'.strip()
            lines.append(line)
            for i, l in enumerate(lines[:2]):
                out.append(f'<text x="{cx}" y="{y0 + h / 2 + 13 + i * 12}" {font} font-size="9.5" fill="{SUB}" text-anchor="middle">{l}</text>')
        else:
            out.append(f'<text x="{cx}" y="{y0 + h / 2 + 4}" {font} font-size="11.5" font-weight="600" fill="{INK}" text-anchor="middle">{title}</text>')
        regions[rid] = [x0, y0, x1 - x0, h]
    for rid, (x0, y0, x1, y1, *_) in F_GROUPS.items():
        regions[rid] = [x0, y0, x1 - x0, y1 - y0]
    out.append('</svg>')
    (OUT / f'{name}.svg').write_text('\n'.join(out))
    return {'size': [W, H], 'regions': regions, 'arrows': arrows}


# Talk 2 again: how a DSL keeps a language model to a list of operators. From Hypotheses to Factors publishes no
# code, so this is drawn from the code of another system, AlphaAgent (github.com/RndmVariableQ/AlphaAgent,
# alphaagent/dsl/: registry.py, catalog.py, core/parser.py, eval.py, read in December 2026): one list of operators
# is printed into the prompt and is what the engine runs a formula with; the text of the agent goes through a
# grammar, then its names are looked up, and only then is it run.
DSLFLOW = 'alphaagent-dsl-flow'
D_BOXES = {
    'registry': (30, 55, 230, 125, 'Operator registry', 'every operator the engine has: TS_MEAN, TS_STD, RANK, ...', 'green'),
    'catalog': (270, 55, 450, 125, 'Catalog', 'the same list, printed into the prompt', 'dark'),
    'agent': (490, 55, 670, 125, 'LLM agent', 'writes a factor with what the catalog lists', 'olive'),
    'text': (710, 55, 970, 125, 'A formula, as text', 'SUBTRACT($adj_close, TS_MEAN($adj_close, 20))', 'olive'),
    'grammar': (760, 330, 970, 400, 'Grammar', 'columns, numbers and calls of operators; anything else does not parse', 'green'),
    'names': (530, 330, 720, 400, 'Names', 'each name is looked up in the registry', 'green'),
    'run': (300, 330, 490, 400, 'Run', 'by the code of the operators, written once in the engine', 'green'),
    'scores': (30, 330, 260, 400, 'Scores', 'one number per stock per day', 'navy'),
    'no-parse': (760, 422, 970, 452, 'Refused: it does not parse', '', 'dark'),
    'no-name': (530, 422, 720, 452, 'Refused: undefined name', '', 'dark'),
}
D_GROUPS = {
    'told': (255, 30, 985, 140, 'What the AI is told, and what it writes'),
    'engine-side': (12, 305, 985, 462, 'What the engine does with the text', 'left'),
}
D_ARROWS = [
    ([(230, 90), (270, 90)], '', None, False),
    ([(450, 90), (490, 90)], '', None, False),
    ([(670, 90), (710, 90)], '', None, False),
    ([(865, 125), (865, 330)], 'the text of the agent', (873, 232), False),
    ([(760, 365), (720, 365)], '', None, False),
    ([(530, 365), (490, 365)], '', None, False),
    ([(300, 365), (260, 365)], '', None, False),
    ([(130, 125), (130, 230), (625, 230), (625, 330)], 'the only names that exist', (150, 224), False),
    ([(395, 230), (395, 330)], '', None, False),
    ([(865, 400), (865, 422)], '', None, False),
    ([(625, 400), (625, 422)], '', None, False),
]

# Talk 3: Towards Financial World Modeling. The paper's Figure 1 is a figure of results, so the pipeline is
# drawn from Sections 3 and 4 and Appendices A and B.
WORLD = 'worldmodel-pipeline'
W_BOXES = {
    'market1t': (30, 55, 190, 125, 'Market-1T', '1 Hz, 11 features, U.S. equities 2008 to 2025', 'navy'),
    'universe': (225, 55, 385, 125, 'Monthly universe', 'from the month before: price, liquidity, activity', 'dark'),
    'view': (420, 55, 580, 125, 'A view', 'one stock, one stretch of a day, as tokens', 'dark'),
    'encoder': (615, 55, 775, 125, 'Encoder', 'a ViT-S, for all but the TSFMs', 'olive'),
    'embedding': (810, 55, 970, 125, 'Embedding', '384 numbers: the state', 'navy'),
    'protocol': (30, 190, 370, 255, 'Protocol', '32 test months over 2008 to 2025, each trained on the six months before it; tuned on five other months', 'dark'),
    'supervised': (415, 190, 545, 255, 'Supervised', '4: return, vol, spread, all three', 'olive'),
    'ssl': (560, 190, 700, 255, 'Self-supervised', '14: LeJEPA with 5 augmentations, 9 others', 'olive'),
    'tsfm': (715, 190, 845, 255, 'Frozen TSFMs', 'Chronos-2, Kronos, TimesFM 3.0', 'dark'),
    'random': (860, 190, 970, 255, 'Random ViT', 'never trained: the floor', 'dark'),
    'probe': (30, 360, 230, 430, 'Ridge probe', 'on the final token: return, vol, spread, 15 min on', 'green'),
    'ic': (270, 360, 470, 430, 'Rank IC', 'per decision time, averaged per month', 'green'),
    'sharpe': (510, 360, 730, 430, 'IC and Sharpe', '2,448 ways to trade one forecast', 'dark'),
    'latent': (770, 360, 970, 430, 'Latent structure', 'mean-pooled: rank, organization, factors', 'teal'),
}
W_GROUPS = {
    'input': (12, 35, 595, 140, 'From the tape to a view'),
    'training': (400, 175, 982, 270, 'How the encoder is trained: one of'),
    'evaluation': (12, 335, 988, 455, 'Evaluation'),
}
W_ARROWS = [
    ([(190, 90), (225, 90)], '', None, False),
    ([(385, 90), (420, 90)], '', None, False),
    ([(580, 90), (615, 90)], '', None, False),
    ([(775, 90), (810, 90)], '', None, False),
    ([(695, 175), (695, 125)], '', None, False),
    ([(370, 222), (400, 222)], '', None, True),
    ([(970, 90), (992, 90), (992, 305), (130, 305), (130, 360)], 'what it can predict', (150, 298), False),
    ([(992, 305), (870, 305), (870, 360)], 'how it is organized', (735, 298), False),
    ([(230, 395), (270, 395)], '', None, False),
    ([(470, 395), (510, 395)], '', None, False),
]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    where = Path(sys.argv[sys.argv.index('--boxes') + 1]) if '--boxes' in sys.argv else None
    listing = {}
    for name, src in FIGURES.items():
        if src.suffix == '.pdf':
            out = OUT / f'{name}.svg'
            dark_svg(src, out, name in KEEP_STRONG)
            text = out.read_text()
            size = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', text).groups()
            listing[name] = {'size': [float(v) for v in size], 'boxes': boxes(text), 'arrows': arrows(text)}
            if where:
                where.mkdir(parents=True, exist_ok=True)
                (where / f'{name}.svg').write_text(numbered(text, listing[name]['boxes'], listing[name]['arrows']))
                subprocess.run(['rsvg-convert', '-w', '2400', '-b', '#0a0a0f', str(where / f'{name}.svg'), '-o', str(where / f'{name}.png')], check=True)
        else:
            out = OUT / f'{name}.png'
            dark_png(src, out, name in KEEP_STRONG)
            from PIL import Image

            listing[name] = {'size': list(Image.open(out).size), 'boxes': [], 'arrows': []}
        print(f'{name}: {out.relative_to(HERE.parent)}  {listing[name]["size"]}  {len(listing[name]["boxes"])} boxes')
    regions = {
        name: {
            'size': info['size'],
            'regions': {rid: snap(r, info['size'], info['boxes']) for rid, r in REGIONS.get(name, {}).items()},
            'arrows': info['arrows'],
        }
        for name, info in listing.items()
    }
    regions[FRAMEWORK] = framework()
    regions[WORLD] = framework(WORLD, W_BOXES, W_GROUPS, W_ARROWS)
    regions[DSLFLOW] = framework(DSLFLOW, D_BOXES, D_GROUPS, D_ARROWS)
    print(f'{DSLFLOW}: src/figures/dark/{DSLFLOW}.svg  drawn from the code of AlphaAgent')
    print(f'{WORLD}: src/figures/dark/{WORLD}.svg  drawn from the text of the paper')
    print(f'{FRAMEWORK}: src/figures/dark/{FRAMEWORK}.svg  drawn from the text of the paper')
    regions[JOINED] = join('trading-r1-fig2a-thesis-sampling', 'trading-r1-fig2b-reasoning-distillation', regions)
    print(f'{JOINED}: src/figures/dark/{JOINED}.svg  {regions[JOINED]["size"]}  (2a over 2b)')
    (OUT / 'regions.json').write_text(json.dumps(regions, indent=1))
    if where:
        (where / 'boxes.json').write_text(json.dumps(listing, indent=1))


if __name__ == '__main__':
    main()
