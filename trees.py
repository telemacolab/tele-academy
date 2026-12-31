"""The library trees. A tree makes room for its own books, so nothing here changes when a book is added.

grow(kind, books) draws a small tree for the front page. With `up` and `label` it draws the large
one, where every window is a link to a book. Windows light once a note is read (theme/site.js).
"""
from html import escape

GAP, ROW, BASE = 102, 94, 236  # between windows, between rows, and the height of the lowest row

# canopy in shade, canopy in light, highlight
LEAVES = {
    "oak": ("#2c6350", "#40805a", "#649c5e"),
    "pine": ("#2f6d5c", "#55a083", "#93cdb0"),
    "blossom": ("#a3486a", "#cf7793", "#eba9b8"),
    "citrus": ("#476b2c", "#648a3a", "#8aad53"),
    "ginkgo": ("#9c6414", "#cf9330", "#eabb58"),
}


def rows(n):
    """A pyramid of n windows, widest at the bottom. Rows that would be only partly full lose windows from the top."""
    k = 1
    while k * (k + 1) // 2 < n:
        k += 1
    out, spare = list(range(1, k + 1)), k * (k + 1) // 2 - n
    while spare:
        cut = min(spare, out[0])
        out[0] -= cut
        spare -= cut
        if not out[0]:
            out.pop(0)
    return out


def places(n):
    r = rows(n)
    return [[(320 + (i - (w - 1) / 2) * GAP, BASE - (len(r) - 1 - j) * ROW + (5 if i % 2 else 0)) for i in range(w)] for j, w in enumerate(r)]


def round_canopy(kind, spots):
    shade, light, shine = LEAVES[kind]
    top = spots[0][0][1]
    # Leaves around every window, and shoulders so that a tree with few books still looks grown.
    puffs = [(x, y, 92) for row in spots for x, y in row] + [(320 + s * d, y, r) for s in (-1, 1) for d, y, r in ((152, 206, 92), (96, 128, 88))]
    puffs += [(320, 120, 120), (320, top - 22, 100)]
    disc = lambda c, grow, dx=0, dy=0: "".join(f'<circle cx="{x + dx:g}" cy="{y + dy:g}" r="{r + grow}"/>' for x, y, r in c)
    out = f'<g fill="{shade}">{disc(puffs, 8, 0, 6)}</g><g fill="{light}">{disc(puffs, -10, -6, -6)}</g>'
    arcs = [(x - 6, y - 6, r - 10) for x, y, r in puffs[-1:]] + [(x - 6, y - 6, 82) for x, y in (row[0] for row in spots[1:])]
    out += f'<g fill="{shine}">' + "".join(
        f'<path d="M{x - r * .91:.0f} {y - r * .42:.0f}A{r} {r} 0 0 1 {x + r * .09:.0f} {y - r:.0f}A{r * 1.25:.0f} {r * 1.25:.0f} 0 0 0 {x - r * .91:.0f} {y - r * .42:.0f}z"/>' for x, y, r in arcs) + "</g>"
    # Flowers or fruit in the gaps between windows.
    flat = [p for row in spots for p in row]
    free = [(x, y) for y in range(int(top) - 96, 300, 34) for x in range(150 - 150, 641, 38)
            if any((x - a) ** 2 + (y - b) ** 2 < (r - 26) ** 2 for a, b, r in puffs) and all((x - a) ** 2 + (y - b) ** 2 > 66 ** 2 for a, b in flat)]
    for i, (x, y) in enumerate(free[::3]):
        x, y = x + (i * 7) % 13 - 6, y + (i * 5) % 11 - 5
        if kind == "blossom":
            out += f'<g transform="translate({x} {y}) rotate({i * 25})" fill="#fbdfe0">' + "".join(f'<circle cx="0" cy="-6" r="5" transform="rotate({a})"/>' for a in range(0, 360, 72)) + '<circle r="3.5" fill="#ffcf6b"/></g>'
        elif kind == "ginkgo":  # a fan of a leaf
            out += f'<g transform="translate({x} {y}) rotate({i * 47 % 120 - 60})"><path d="M0 9Q-13 2-14-7-7-13 0-9 7-13 14-7 13 2 0 9z" fill="#ffe08a"/><path d="M0 8v10" stroke="#9c6414" stroke-width="2.5" stroke-linecap="round"/></g>'
        elif kind == "citrus":
            out += f'<circle cx="{x}" cy="{y}" r="11" fill="#d98a3a"/><circle cx="{x - 3}" cy="{y - 4}" r="3" fill="#ffcf6b"/><path d="M{x} {y - 10}q8-10 15-6-4 8-15 6z" fill="#2f4d1c"/>'
    return out


def pine_canopy(spots):
    shade, light, shine = LEAVES["pine"]
    out, top = "", spots[0][0][1]
    tier = lambda y, half, tall, f, dx=0: (f'<path d="M{320 + dx} {y - tall}L{320 - half} {y + 34:g}' + "".join(
        f'q{half / 6:.1f} 24 {half / 3:.1f} 0' for _ in range(6)) + f'z" fill="{f}" stroke="{f}" stroke-width="16" stroke-linejoin="round"/>')
    for row in reversed(spots):  # the lowest tier first, so each one hangs over the one below
        y, half = row[0][1] + 18, len(row) * GAP / 2 + 62
        out += tier(y + 8, half, 190, shade) + tier(y - 4, half - 12, 184, light, -3)
    out += tier(top - 58, 72, 92, shade) + tier(top - 68, 62, 88, light, -3)
    return out + f'<path d="M{312} {top - 146}l-34 56M{300} {top - 60}l-30 40" stroke="{shine}" stroke-width="8" stroke-linecap="round" fill="none"/>'


def trunk():
    spines, colours = "", ["#b32d2a", "#1f5f5e", "#fbeccb", "#d98a3a", "#6b8f4e", "#7a2c3c"]
    for row, base in enumerate((516, 548)):
        x, i = 268, row * 2
        while x < 366:
            w, h = 7 + (i * 5) % 6, 17 + (i * 7) % 8
            spines += f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{colours[i % 6]}"/>'
            x, i = x + w + 1, i + 1
        spines += f'<path d="M262 {base}h116v4h-116z" fill="#5b3320"/>'
    return f"""<path d="M150 610c56-18 82-56 86-124 4-58-8-96-46-126-20-16-44-24-66-28 38-4 72 2 98 20 14 10 26 22 34 36 2-40-6-74-28-104 30 14 48 38 58 68 6-34 14-62 34-84 20 22 28 50 34 84 10-30 28-54 58-68-22 30-30 64-28 104 8-14 20-26 34-36 26-18 60-24 98-20-22 4-46 12-66 28-38 30-50 68-46 126 4 68 30 106 86 124-48 14-96 16-170 16s-122-2-170-16z" fill="#8a5230"/>
<path d="M490 610c-56-18-82-56-86-124-4-58 8-96 46-126 20-16 44-24 66-28-38-4-72 2-98 20-14 10-26 22-34 36-2-40 6-74 28-104-18 12-30 26-40 46 4 70-4 160 0 210 4 40 26 70 58 84 22 0 42-6 60-14z" fill="#6b3d25"/>
<path d="M190 604c40-22 62-60 64-118M276 340c8 30 8 60 4 92M214 370c18 18 28 44 30 70" fill="none" stroke="#a9693f" stroke-width="5" stroke-linecap="round"/>
<path d="M250 622V516a70 62 0 0 1 140 0v106z" fill="#4a2818"/>
<path d="M260 618V518a60 52 0 0 1 120 0v100z" fill="#ffd57c"/>
<path d="M320 466v12" stroke="#4a2818" stroke-width="3"/><path d="M306 488a14 12 0 0 1 28 0z" fill="#b32d2a"/>
{spines}
<path d="M268 618v-6c0-16 8-26 18-26h2v32zM352 618v-32h2c10 0 18 10 18 26v6z" fill="#b32d2a"/>
<path d="M296 592h48v5h-48zM317 597h6v18h-6zM308 614h24v4h-24z" fill="#5b3320"/>
<path d="M312 582h13v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3zM325 584h4v5h-4" fill="#1f5f5e"/>
<path d="M250 622l-26 14h192l-26-14z" fill="#ffd57c" opacity=".55"/>"""


def grow(kind, books, up=None, label=""):
    spots = places(len(books))
    windows = ""
    for b, (x, y) in zip(books, [p for row in spots for p in row]):
        mark, title = b["cover"]["mark"], escape(b["title"])
        size = {1: 34, 2: 34, 3: 24, 4: 20}.get(len(mark), 18)
        data = f'data-shelf="{b["slug"]}" data-total="{len(b["chapters"] or b["notes"])}"'
        pane = (f'<circle class="halo" cx="{x:g}" cy="{y:g}" r="58"/><circle class="frame" cx="{x:g}" cy="{y:g}" r="46"/>'
                f'<circle class="ring" cx="{x:g}" cy="{y:g}" r="42" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 {x:g} {y:g})"/>'
                f'<circle class="pane {b["cover"]["colour"]}" cx="{x:g}" cy="{y:g}" r="37"/>')
        if up is None:
            windows += f"<g {data}>{pane}</g>\n"
        else:
            windows += (f'<a href="{up}books/{b["slug"]}.html" {data} data-label="{title}" aria-label="{title}"><title>{title}</title>{pane}'
                        f'<text x="{x:g}" y="{y + size * .36:g}" text-anchor="middle" font-size="{size}">{escape(mark)}</text></a>\n')
    top = spots[0][0][1] - (176 if kind == "pine" else 138)
    top = min(top, -14)
    side = max(0, len(spots[-1]) * GAP / 2 + 90 - 320)
    canopy = pine_canopy(spots) if kind == "pine" else round_canopy(kind, spots)
    head = 'aria-hidden="true"' if up is None else f'role="group" aria-label="{escape(label)}"'
    return f"""<svg class="tree" viewBox="{-side:g} {top:g} {640 + 2 * side:g} {672 - top:g}" {head}>
<ellipse cx="320" cy="628" rx="300" ry="30" fill="#174a4d"/>
<path d="M36 620c30-32 120-46 284-46s254 14 284 46c-40 18-150 24-284 24S76 638 36 620z" fill="#5f8a4c"/>
<path d="M36 620c40 18 150 24 284 24s244-6 284-24c-14 26-130 42-284 42S50 646 36 620z" fill="#6b3d25"/>
{canopy}
{trunk()}
{windows}</svg>"""
