"""The home screen of each book: one drawing, with one object per chapter that lights up once its note is read.

A scene is a function that takes the number of chapters and returns (width, height, background, spots, foreground).
A spot is (x, y, hit width, hit height, drawing when unread, drawing when read, number x, number y), centred on x, y.
All artwork is original. Ground lines run far past the edges so they fill the header on wide screens.
"""
RED, TEAL, CREAM, TAN, ORANGE, LAMP = "#b32d2a", "#1f5f5e", "#fbeccb", "#f0d9a8", "#d98a3a", "#ffcf6b"
DARK, WOOD, WOOD2, LEAF, LEAF2, MINT = "#29160f", "#5b3320", "#8a5230", "#40805a", "#7fb56f", "#8fd0b6"


def rect(x, y, w, h, f, r=0, more=""):
    return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{r}" fill="{f}" {more}/>'


def circle(x, y, r, f, more=""):
    return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}" {more}/>'


def path(d, f="none", s=None, w=0):
    line = f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else ""
    return f'<path d="{d}" fill="{f}"{line}/>'


def ground(y, f, edge):
    return rect(-1600, y, 3760, 400, f) + rect(-1600, y, 3760, 7, edge)


def person(x, y, h, coat, skin, up=False):
    """Feet at x, y."""
    u = h / 80
    hands = [(-24, 78), (24, 78)] if up else [(-15, 24), (15, 24)]
    p = lambda a, b: f"{x + a * u:.1f} {y - b * u:.1f}"
    return (path(f"M{p(-5, 24)}L{p(-6, 3)}M{p(5, 24)}L{p(6, 3)}", s="#33150f", w=8 * u)
            + path("".join(f"M{p(s, 46)}L{p(*hd)}" for s, hd in zip((-9, 9), hands)), s=coat, w=7.5 * u)
            + path(f"M{p(-13, 22)}L{p(-13, 44)}Q{p(-13, 54)} {p(0, 54)}Q{p(13, 54)} {p(13, 44)}L{p(13, 22)}z", coat)
            + "".join(circle(x + a * u, y - b * u, 4.6 * u, skin) for a, b in hands)
            + circle(x, y - 65 * u, 11 * u, skin)
            + path(f"M{p(-11, 66)}A{11 * u:.1f} {11 * u:.1f} 0 0 1 {p(11, 66)}Q{p(3, 73)} {p(-11, 66)}z", "#33150f"))


SKIN = ["#d9a066", "#8a5230", "#f2c9a0", "#a9693f", "#e0ae7c", "#6b3f24"]
COAT = [TEAL, ORANGE, RED, LEAF, CREAM, MINT]


def stairs(n):
    """Three flights up to the lid. A follower stands on every step that has been read."""
    spots, back = [], ""
    for i in range(n):
        flight, k = divmod(i, 7)
        x = 77 + (6 - k if flight % 2 else k) * 66
        y = 640 - flight * 200 - k * 22
        off = rect(x - 33, y, 66, 34, "#6d1a1a", 3) + rect(x - 33, y, 66, 7, "#d0514c", 3)
        on = person(x, y + 1, 48, COAT[i % 6], SKIN[i % 6], i % 3 == 0) + rect(x - 33, y, 66, 34, LAMP, 3) + rect(x - 33, y, 66, 7, CREAM, 3)
        spots.append((x, y - 4, 66, 78, off, on, x, y + 27))
    lid = (path("M398 82L470 18 560 82z", LAMP).replace("<path", '<path opacity=".25"')
           + path("M392 66a82 62 0 0 1 164 0z", ORANGE) + rect(384, 62, 180, 13, "#a85f22", 6) + rect(462, -8, 24, 14, "#a85f22", 6)
           + path("M414 48a60 44 0 0 1 34-26", s=CREAM, w=6))
    back = circle(280, 330, 270, "#9c2725") + ground(674, "#4d1212", RED) + lid
    return 560, 720, back, spots, ""


def jars(n):
    """A pantry of data. Reading a chapter fills its jar."""
    spots, back, k = [], circle(280, 300, 270, "#236866"), 0
    rows = [5, 5, 4]
    for r, count in enumerate(rows):
        base = 178 + r * 190
        back += rect(6, base, 548, 14, WOOD2, 3) + rect(6, base + 14, 548, 5, DARK)
        xs = [280 + (c - (count - 1) / 2) * 108 for c in range(count)]
        back += path(f"M{xs[0]:g} {base - 122}V{base - 142}H{xs[-1]:g}V{base - 122}" + "".join(f"M{x:g} {base - 142}V{base - 122}" for x in xs[1:-1]), s=ORANGE, w=7)
        for x in xs:
            if k >= n:
                break
            glass = rect(x - 36, base - 104, 72, 104, "#cfeee0", 9, 'opacity=".22"')
            lid = rect(x - 38, base - 118, 76, 17, ORANGE, 5) + path(f"M{x - 26} {base - 88}V{base - 26}", s="#e9fff6", w=4)
            c = [RED, LAMP, MINT, CREAM, ORANGE]
            fill = "".join(rect(x - 32, base - 22 - j * 22, 64, 22, c[(k + j) % 5]) for j in range(4))
            tag = circle(x, base - 48, 21, CREAM)
            spots.append((x, base - 58, 100, 130, glass + rect(x - 32, base - 12, 64, 8, MINT, 3, 'opacity=".5"') + lid + tag, glass + fill + lid + tag, x, base - 40))
            k += 1
    back += ground(612, DARK, "#123f40")
    return 560, 650, back, spots, ""


def lamp(x, y, lit):
    glass = LAMP if lit else "#5a3212"
    glow = circle(x, y, 47, LAMP, 'opacity=".28"') + circle(x, y, 35, LAMP, 'opacity=".35"') if lit else ""
    return (glow + path(f"M{x - 15} {y - 28}a15 13 0 0 1 30 0", s="#c47a3c", w=4) + path(f"M{x - 25} {y - 20}h50l-9-12h-32z", "#c47a3c")
            + rect(x - 21, y - 20, 42, 45, glass, 5) + rect(x - 26, y + 23, 52, 9, "#c47a3c", 3))


def lanterns(n):
    """The leader within: lanterns inside one large figure."""
    at = [(280, 96)] + [(280 + (c - 1) * 108, 268 + r * 112) for r in range(3) for c in range(3)]
    back = (circle(280, 300, 290, "#a4591f") + ground(596, "#4a240c", ORANGE) + circle(280, 96, 86, "#33180a")
            + path("M88 596V336Q88 196 232 196H328Q472 196 472 336V596z", "#33180a") + path("M216 62a72 72 0 0 1 44-34", s=ORANGE, w=7)
            + person(30, 596, 104, CREAM, SKIN[1]) + person(530, 596, 104, LEAF, SKIN[2]))
    return 560, 640, back, [(x, y, 92, 92, lamp(x, y, 0), lamp(x, y, 1), x, y + 11) for x, y in at[:n]], ""


def road(n):
    """A road with a sign at every stage. Reading a chapter raises its flag."""
    at = [(92, 556), (262, 566), (430, 540), (478, 418), (316, 398), (138, 392), (92, 262), (246, 236), (398, 206)]
    way = "M-40 600C120 610 420 640 500 560 560 480 500 440 400 440 260 440 160 460 80 400 0 330 60 280 180 278 320 276 440 270 478 200 494 160 480 130 476 96"
    back = (circle(430, 120, 96, "#3d6180") + path("M-1600 330Q-200 200 120 210T560 90Q700 60 900 120T2160 80V760H-1600z", "#1c3246")
            + path("M-1600 700V420Q-200 400 200 320T900 280 2160 300V760H-1600z", "#2f5a46") + path(way, s=TAN, w=40) + path(way, s=WOOD2, w=3).replace("<path", '<path stroke-dasharray="9 16"')
            + rect(472, 8, 8, 92, DARK) + path("M480 10h66l-17 20 17 20h-66z", RED) + person(24, 604, 92, ORANGE, SKIN[1]))
    spots = []
    for x, y in at[:n]:
        post = rect(x - 4, y - 62, 8, 62, DARK, 1)
        board = lambda f: path(f"M{x - 34} {y - 88}h62l18 22-18 22h-62z", f)
        spots.append((x, y - 48, 100, 100, post + board("#8fa3b3"), post + path(f"M{x - 4} {y - 88}v-34l30 11-30 11", RED) + board(LAMP), x, y - 57))
    return 560, 640, back, spots, ""


def bubbles(n):
    """One long conversation. A bubble you have read holds something warm."""
    at = [(96, 74), (280, 52), (464, 74), (96, 196), (280, 174), (464, 196), (180, 312), (380, 312)]
    back = (circle(280, 330, 250, "#726d2c") + ground(584, "#38360f", "#a49a4a")
            + person(150, 584, 176, RED, SKIN[1]) + circle(150, 408, 15, "#8c7a6b") + person(410, 584, 158, TEAL, SKIN[1])
            + rect(212, 500, 136, 12, WOOD2, 3) + rect(274, 512, 12, 72, WOOD) + path("M240 482h28v10q0 8-8 8h-12q-8 0-8-8zM300 482h28v10q0 8-8 8h-12q-8 0-8-8z", CREAM))
    spots = []
    for i, (x, y) in enumerate(at[:n]):
        tail = 12 if x < 280 else -12
        shape = lambda f: rect(x - 74, y - 44, 148, 82, f, 24) + path(f"M{x - 13} {y + 34}l{tail} 28 {26 - tail}-28z", f)
        heart = f'<g transform="translate({x + 30} {y - 2}) scale(.62)">' + path("M0 30C-46 0-34-32-14-32-6-32 0-26 0-20 0-26 6-32 14-32 34-32 46 0 0 30z", RED) + "</g>"
        spots.append((x, y, 150, 100, shape("#a8a060"), shape(CREAM) + heart, x - 30, y + 8))
    return 560, 624, back, spots, ""


def pots(n):
    """A greenhouse. Every pot starts bare, and later chapters grow taller."""
    back = (path("M10 640V150L280-6 550 150V640z", "#356b4b") + path("M10 640V150L280-6 550 150V640M10 150H550M280-6V150M145 72V150M415 72V150", s="#8fbf9d", w=5)
            + ground(634, WOOD, WOOD2))
    spots = []
    for i in range(n):
        r, c = divmod(i, 5)
        x, base = 76 + c * 102, 272 + r * 120
        if c == 0 and r < 3:
            back += rect(18, base, 524, 9, WOOD2, 2)
        pot = path(f"M{x - 25} {base - 34}h50l-7 34h-36z", ORANGE) + rect(x - 29, base - 39, 58, 10, "#a85f22", 2)
        top = 22 + i * 1.9
        plant, y, k = path(f"M{x} {base - 38}v-{top:g}", s=LEAF, w=5), base - 50, 0
        while y > base - 38 - top:
            d = -1 if k % 2 else 1
            plant += path(f"M{x} {y}q{d * 6}-15 {d * 25}-12-{4 if d > 0 else -4} 15-{25 if d > 0 else -25} 12z".replace("--", "-"), LEAF2)
            y, k = y - 14, k + 1
        plant += circle(x, base - 40 - top, 8, [RED, LAMP, CREAM, MINT][i % 4]) + circle(x, base - 40 - top, 3, DARK)
        spots.append((x, base - 48, 98, 112, f'<ellipse cx="{x}" cy="{base - 39}" rx="17" ry="4" fill="{WOOD}"/>' + pot, plant + pot, x, base - 10))
    return 560, 676, back, spots, ""


def board(n):
    """A chess board with a square for each law. Squares you have read turn gold."""
    crown = lambda x, y, s: f'<g transform="translate({x} {y}) scale({s})">' + path("M-30 0L-40-48-18-26 0-56 18-26 40-48 30 0z", LAMP) + rect(-32, 3, 64, 9, "#b5791f", 3) + "</g>"
    pawn = lambda x, y, f: path(f"M{x - 20} {y}h40l-6-9h-28zM{x - 12} {y - 11}h24c-5-13-6-23-5-31h-14c1 8 0 18-5 31z", f) + circle(x, y - 50, 12, f)
    back = circle(280, 330, 300, "#5e2d45") + rect(24, 104, 512, 576, "#331521", 8) + crown(280, 78, 1.2) + "".join(pawn(x, 104, CREAM) for x in (84, 146, 414, 476)) + ground(700, "#331521", "#8a4a68")
    spots = []
    for i in range(n):
        r, c = divmod(i, 6)
        x, y = 80 + c * 80, 147 + r * 70
        off = rect(x - 40, y - 35, 80, 70, "#c9a274" if (r + c) % 2 else "#7a4358")
        on = rect(x - 40, y - 35, 80, 70, LAMP if (r + c) % 2 else "#f3b14e") + crown(x + 20, y + 22, .3)
        spots.append((x, y, 80, 70, off, on, x, y + 8, "#29160f" if (r + c) % 2 else "#fff4dc"))
    return 560, 740, back, spots, ""


# name: (drawing, what one object is called, what several are called, what happens to it)
SCENES = {
    "stairs": (stairs, "step", "steps", "someone joins you on its step"),
    "jars": (jars, "jar", "jars", "its jar fills up"),
    "lanterns": (lanterns, "lantern", "lanterns", "its lantern lights up"),
    "road": (road, "sign", "signs", "its sign raises a flag"),
    "bubbles": (bubbles, "speech bubble", "speech bubbles", "its speech bubble gets a heart"),
    "pots": (pots, "pot", "pots", "its pot grows a plant"),
    "board": (board, "square", "squares", "its square turns gold"),
}


def draw(name, chapters, title):
    """chapters: (number, label, href or None) in order."""
    w, h, back, spots, front = SCENES[name][0](len(chapters))
    out = ""
    for (number, label, href, key), s in zip(chapters, spots):
        x, y, hw, hh, off, on, nx, ny = s[:8]
        ink = s[8] if len(s) > 8 else {"stairs": CREAM, "lanterns": CREAM, "pots": DARK}.get(name, DARK)
        inside = (f'<title>{label}</title><g class="off">{off}</g><g class="lit">{on}</g>'
                  f'<text x="{nx:g}" y="{ny:g}" text-anchor="middle" fill="{ink}">{number}</text>'
                  f'<rect class="hit" x="{x - hw / 2:g}" y="{y - hh / 2:g}" width="{hw}" height="{hh}" rx="10"/>')
        out += (f'<a href="{href}" data-note="{key}" data-label="{label}" aria-label="{label}">{inside}</a>\n' if href else f'<g class="wait">{inside}</g>\n')
    return (f'<svg class="home" viewBox="0 -14 {w} {h + 14}" role="group" aria-label="{title}: each of the {SCENES[name][2]} opens a chapter.">'
            f'{back}\n{out}{front}</svg>')
