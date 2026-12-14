#!/usr/bin/env python3
"""Write the computed parts of the landing page into shell/index.html.

Each part sits between two markers, <!-- gen:NAME --> and <!-- /gen:NAME -->,
and this script replaces the text between them. Run it after a change to the
data below; it is safe to run again (the output is the same).

Parts:
  linear-map  the figure of the hero: a linear map acting on the plane grid
  shelf-map   the table of the volumes planned at each level, by shelf
"""

from __future__ import annotations

import re
import sys
from fractions import Fraction as Q
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "shell" / "index.html"

# ---------------------------------------------------------------- linear map

# The matrix of the figure. It is symmetric, with eigenvalues 2 (on the line
# y = x) and 1 (on the line y = -x), so the figure also shows the spectral
# theorem, the milestone of A1.
A = ((Q(3, 2), Q(1, 2)), (Q(1, 2), Q(3, 2)))
UNIT = 36  # pixels of the viewBox for one unit of the plane
HALF = 3.3  # the view shows [-HALF, HALF] in each axis


def apply(m, p):
    (a, b), (c, d) = m
    x, y = p
    return (a * x + b * y, c * x + d * y)


def px(p) -> str:
    """Plane point to SVG coordinates (the y axis of SVG points down)."""
    x, y = p
    return f"{float(x) * UNIT:.2f},{float(-y) * UNIT:.2f}"


def line(p, q, cls: str) -> str:
    (x1, y1), (x2, y2) = px(p).split(","), px(q).split(",")
    return f'<line class="{cls}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'


def arrow(tip, cls: str) -> str:
    """A shaft from the origin to tip with a filled head, all computed."""
    tx, ty = float(tip[0]), float(tip[1])
    n = (tx * tx + ty * ty) ** 0.5
    ux, uy = tx / n, ty / n
    head, wing = 0.30, 0.12
    bx, by = tx - head * ux, ty - head * uy
    left = (bx - wing * uy, by + wing * ux)
    right = (bx + wing * uy, by - wing * ux)
    shaft = line((0, 0), (bx, by), cls)
    pts = " ".join(px(p) for p in ((tx, ty), left, right))
    return shaft + f'<polygon class="{cls} head" points="{pts}"/>'


def label(p, text: str, cls: str, anchor: str = "middle") -> str:
    x, y = px(p).split(",")
    return f'<text class="{cls}" x="{x}" y="{y}" text-anchor="{anchor}">{text}</text>'


def linear_map_svg() -> str:
    h = HALF * UNIT
    out = [
        f'<svg class="fig-map" viewBox="{-h:.0f} {-h:.0f} {2 * h:.0f} {2 * h:.0f}" '
        'role="img" aria-labelledby="fig-map-title fig-map-desc">',
        '<title id="fig-map-title">A linear map acting on the plane</title>',
        '<desc id="fig-map-desc">The square grid of the plane, and its image under the matrix A '
        "with rows (3/2, 1/2) and (1/2, 3/2): a grid of parallelograms. The columns of A are drawn "
        "as a red arrow to (3/2, 1/2) and a blue arrow to (1/2, 3/2). The unit square goes to a "
        "yellow parallelogram of area 2. Two dashed lines through the origin, y = x and y = -x, "
        "are the eigenvector lines, with eigenvalues 2 and 1.</desc>",
        f'<defs><clipPath id="fig-map-clip"><rect x="{-h:.0f}" y="{-h:.0f}" '
        f'width="{2 * h:.0f}" height="{2 * h:.0f}" rx="6"/></clipPath></defs>',
        '<g clip-path="url(#fig-map-clip)">',
        f'<rect class="bg" x="{-h:.0f}" y="{-h:.0f}" width="{2 * h:.0f}" height="{2 * h:.0f}"/>',
    ]
    # The grid before the map.
    for k in range(-3, 4):
        cls = "axis" if k == 0 else "grid0"
        out.append(line((k, -4), (k, 4), cls))
        out.append(line((-4, k), (4, k), cls))
    # The grid after the map: the images of the lines x = k and y = k.
    for k in range(-5, 6):
        out.append(line(apply(A, (k, -6)), apply(A, (k, 6)), "grid1"))
        out.append(line(apply(A, (-6, k)), apply(A, (6, k)), "grid1"))
    # The eigenvector lines.
    out.append(line((-4, -4), (4, 4), "eig"))
    out.append(line((-4, 4), (4, -4), "eig"))
    # The unit square and its image.
    sq = [(0, 0), (1, 0), (1, 1), (0, 1)]
    out.append(f'<polygon class="sq1" points="{" ".join(px(apply(A, p)) for p in sq)}"/>')
    out.append(f'<polygon class="sq0" points="{" ".join(px(p) for p in sq)}"/>')
    # The columns of A, the images of e1 and e2.
    out.append(arrow(apply(A, (1, 0)), "col1"))
    out.append(arrow(apply(A, (0, 1)), "col2"))
    out.append('<circle class="origin" cx="0" cy="0" r="2.2"/>')
    out.append("</g>")
    # Labels, with a halo in the colour of the page so that they stay legible.
    sub = '<tspan class="sub" dy="0.35em">{}</tspan>'
    out.append(label((1.62, 0.18), "<tspan class=\"it\">Ae</tspan>" + sub.format(1), "lab col1", "start"))
    out.append(label((0.30, 1.72), "<tspan class=\"it\">Ae</tspan>" + sub.format(2), "lab col2", "end"))
    out.append(label((2.55, 2.85), "λ = 2", "lab eigl", "middle"))
    out.append(label((2.55, -2.95), "λ = 1", "lab eigl", "middle"))
    out.append("</svg>")
    return "\n".join(out)


# ---------------------------------------------------------------- shelf map

LEVELS = ["elementary", "middle", "high", "undergraduate", "graduate", "research"]

# Shelf letter, name, short subject.
SHELVES = [
    ("S", "School", "From counting to precalculus"),
    ("F", "Foundations", "Proof, logic, sets, categories, type theory"),
    ("A", "Algebra", "Linear algebra, groups, rings, fields, representations"),
    ("N", "Analysis", "Calculus, real and complex analysis, measure, equations"),
    ("G", "Geometry and topology", "Manifolds, algebraic topology, algebraic geometry"),
    ("T", "Number theory", "Elementary, algebraic, analytic, arithmetic"),
    ("D", "Discrete mathematics", "Combinatorics, graphs, algorithms"),
    ("P", "Probability and statistics", "Probability, processes, statistics, information"),
    ("C", "Computation and applications", "Numerics, optimization, data, physics"),
    ("X", "Frontiers", "Research programs that join shelves"),
]

# The number of volumes planned for each level and shelf, from the volume
# list of the roadmap (302 volumes).
COUNTS = {
    "elementary": {"S": 8},
    "middle": {"S": 6},
    "high": {"S": 10, "G": 1},
    "undergraduate": {"F": 7, "A": 9, "N": 10, "G": 7, "T": 3, "D": 7, "P": 4, "C": 7},
    "graduate": {"F": 7, "A": 11, "N": 17, "G": 17, "T": 8, "D": 8, "P": 4, "C": 14},
    "research": {"F": 11, "A": 13, "N": 25, "G": 19, "T": 11, "D": 11, "P": 11, "C": 21, "X": 15},
}


def bucket(n: int) -> int:
    for i, top in enumerate((1, 4, 9, 14), start=1):
        if n <= top:
            return i
    return 5


def shelf_map_table() -> str:
    total = sum(sum(v.values()) for v in COUNTS.values())
    out = [
        '<table class="shelf-map">',
        f"<caption>Volumes planned on each shelf at each level: {total} in all.</caption>",
        "<thead><tr>",
        '<th scope="col" class="corner">Shelf</th>',
    ]
    for lv in LEVELS:
        out.append(f'<th scope="col" class="lv"><span>{lv.capitalize()}</span></th>')
    out.append('<th scope="col" class="tot"><span>Volumes</span></th>')
    out.append("</tr></thead>")
    out.append("<tbody>")
    for code, name, subject in SHELVES:
        row = sum(COUNTS[lv].get(code, 0) for lv in LEVELS)
        out.append(
            f'<tr><th scope="row"><span class="code">{code}</span> '
            f'<span class="name">{name}</span><span class="subj">{subject}</span></th>'
        )
        for lv in LEVELS:
            n = COUNTS[lv].get(code, 0)
            if n:
                out.append(f'<td><span class="dot d{bucket(n)}">{n}</span></td>')
            else:
                out.append('<td class="nil"><span class="vh">0</span></td>')
        out.append(f'<td class="tot">{row}</td></tr>')
    out.append("</tbody>")
    out.append('<tfoot><tr><th scope="row">All shelves</th>')
    for lv in LEVELS:
        out.append(f"<td>{sum(COUNTS[lv].values())}</td>")
    out.append(f'<td class="tot">{total}</td></tr></tfoot>')
    out.append("</table>")
    return "\n".join(out)


# ---------------------------------------------------------------- write


def replace(text: str, name: str, body: str) -> str:
    pat = re.compile(rf"(<!-- gen:{name} -->)(.*?)(<!-- /gen:{name} -->)", re.S)
    if not pat.search(text):
        raise SystemExit(f"marker gen:{name} not found in {INDEX}")
    return pat.sub(lambda m: f"{m.group(1)}\n{body}\n{m.group(3)}", text)


def main() -> int:
    text = INDEX.read_text()
    new = replace(text, "linear-map", linear_map_svg())
    new = replace(new, "shelf-map", shelf_map_table())
    if "--check" in sys.argv:
        if new != text:
            print("shell/index.html is not current: run scripts/gen.py")
            return 1
        print("shell/index.html is current")
        return 0
    INDEX.write_text(new)
    print(f"wrote {INDEX.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
