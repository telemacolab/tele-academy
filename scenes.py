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


def river(n):
    """Teams for fast flow. Every boat waits with a bare mast until its chapter is read."""
    at = [(140, 566), (400, 520), (170, 432), (420, 380), (160, 306), (386, 252), (214, 190), (344, 122)]
    back = (circle(280, 60, 74, LAMP, 'opacity=".9"') + path("M-1600 90Q-300 30 120 66T460 60Q900 10 2160 80V800H-1600z", "#2f5a46")
            + path("M250 66C330 110 70 170 60 260-10 360 20 420-60 700H640C600 520 560 470 540 380 530 260 450 190 420 140 400 110 330 90 300 66z", "#2f7f96")
            + path("M262 74C320 130 110 190 110 270 50 370 70 440 20 690M292 74C380 120 440 200 480 280 500 380 510 480 560 690", s=MINT, w=4).replace("<path", '<path opacity=".5" stroke-dasharray="26 22"')
            + "".join(path(f"M{x} {y}V{y - 26}", s=WOOD, w=6) + path(f"M{x - 22} {y - 18}L{x} {y - 66}L{x + 22} {y - 18}z", LEAF) for x, y in ((36, 178), (8, 300), (508, 160), (548, 268), (86, 122), (470, 108))))
    spots = []
    for i, (x, y) in enumerate(at[:n]):
        c = [RED, ORANGE, CREAM, LAMP][i % 4]
        hull = lambda f: path(f"M{x - 52} {y}H{x + 52}L{x + 36} {y + 30}H{x - 36}z", f) + rect(x - 54, y - 4, 108, 8, WOOD, 3)
        mast = rect(x - 3, y - 66, 6, 64, WOOD, 1)
        crew = "".join(circle(x + d, y - 10, 9, SKIN[(i + k) % 6]) + path(f"M{x + d - 11} {y - 2}q0-6 11-6t11 6z", COAT[(i + k) % 6]) for k, d in enumerate((-36, -20, 24, 40)))
        sail = path(f"M{x + 3} {y - 68}Q{x + 52} {y - 50} {x + 44} {y - 18}H{x + 3}z", c) + path(f"M{x - 3} {y - 62}Q{x - 34} {y - 44} {x - 32} {y - 18}H{x - 3}z", CREAM if c != CREAM else LAMP)
        spots.append((x, y - 18, 116, 104, mast + hull(WOOD2), crew + mast + sail + hull(ORANGE), x, y + 24, CREAM))
    return 560, 640, back, spots, ""


def puzzle(n):
    """One jigsaw that shows a picture. Every chapter read puts its piece in place."""
    W, H, X, Y = 250, 142, 30, 26
    pic = (rect(X, Y, 500, 568, "#e9ac6c") + rect(X, Y, 500, 190, "#2a6967") + rect(X, Y + 190, 500, 90, "#d98a3a") + circle(280, 262, 66, LAMP)
           + path("M30 330Q160 250 280 316T530 290V594H30z", LEAF) + path("M30 430Q200 360 360 440T530 420V594H30z", "#2c5c3f")
           + rect(262, 250, 36, 210, WOOD2) + circle(280, 176, 74, LEAF) + circle(214, 214, 52, "#2c6350") + circle(346, 214, 52, "#2c6350") + circle(280, 124, 46, LEAF2)
           + "".join(circle(x, y, 13, LAMP) for x, y in ((280, 118), (238, 180), (322, 176), (206, 222), (352, 224), (280, 214)))
           + path("M30 520Q180 470 300 520T530 500V594H30z", RED) + person(120, 548, 74, CREAM, SKIN[1]) + person(170, 552, 62, ORANGE, SKIN[2]) + person(478, 546, 74, TEAL, SKIN[4], True))
    tab = lambda a, b, d: f"H{a}q-10 {-22 * d} 16 {-22 * d}t16 {22 * d}H{b}"        # along x, left to right
    bat = lambda a, b, d: f"H{a}q10 {-22 * d}-16 {-22 * d}t-16 {22 * d}H{b}"        # right to left
    clips, spots = "", []
    for i in range(n):
        r, c = divmod(i, 2)
        wide = i == 6
        x, y = X + c * W, Y + r * H
        x2, y2, m = (X + 2 * W if wide else x + W), y + H, y + 71
        d = f"M{x} {y}" + ("" if r else f"H{x2}")
        if r:
            d += tab(155 - 16, 280, 1) + tab(405 - 16, x2, -1) if wide else tab(x + 109, x2, -1 if c else 1)
        if c == 0 and not wide:
            d += f"V{m - 16}q-22-10-22 16t22 16V{y2}" if r % 2 else f"V{m - 16}q22-10 22 16t-22 16V{y2}"
        else:
            d += f"V{y2}"
        d += f"H{x}" if wide else bat(x + 141, x, -1 if c else 1)
        if c == 1:
            d += f"V{m + 16}q-22 10-22-16t22-16" if r % 2 else f"V{m + 16}q22 10 22-16t-22-16"
        d += "z"
        clips += f'<clipPath id="piece{i}"><path d="{d}"/></clipPath>'
        nx, ny = x + (38 if c == 0 else W - 38), y + 42
        off = path(d, "#33404a", "#74889a", 4)
        on = f'<g clip-path="url(#piece{i})"><use href="#whole"/></g>' + path(d, s=CREAM, w=4) + circle(nx, ny - 8, 21, CREAM)
        spots.append(((x + x2) / 2, y + H / 2, x2 - x, H, off, on, nx, ny))
    back = f'<defs><g id="whole">{pic}</g>{clips}</defs>' + ground(618, "#2e3942", "#74889a") + rect(12, 8, 536, 604, WOOD, 10) + rect(24, 20, 512, 580, "#26303a", 4)
    return 560, 660, back, spots, ""


def band(n):
    """More bands, fewer rockstars. A musician joins at each instrument once its chapter is read."""
    at = [(280, 256), (140, 256), (420, 256), (90, 420), (217, 420), (343, 420), (470, 420)]
    if n != 7:
        raise SystemExit("the band scene seats seven")
    lights = "".join(path(f"M{x} 26L{x - 74} 420H{x + 74}z", LAMP).replace("<path", '<path opacity=".12"') + rect(x - 14, 8, 28, 24, DARK, 5) for x in (110, 280, 450))
    back = (rect(0, 0, 560, 470, "#5a1c38") + lights + "".join(path(f"M{x} 0h40v{h}q-20 16-40 0z", c) for x, h, c in ((0, 440, RED), (36, 380, "#8a2020"), (484, 380, "#8a2020"), (520, 440, RED))) + rect(-6, -8, 572, 20, ORANGE, 5)
            + rect(70, 256, 420, 26, WOOD2, 4) + rect(70, 256, 420, 6, ORANGE, 3) + rect(20, 420, 520, 30, WOOD2, 4) + rect(20, 420, 520, 7, ORANGE, 3) + ground(520, "#3f1226", "#bb6388")
            + "".join(circle(x, 540, 20, "#2a0b19") + rect(x - 27, 556, 54, 60, "#2a0b19", 20) for x in range(36, 560, 81)))
    def drum(x, y): return circle(x, y - 30, 29, RED) + circle(x, y - 30, 22, CREAM) + rect(x - 50, y - 58, 30, 5, LAMP, 2) + rect(x + 20, y - 58, 30, 5, LAMP, 2) + path(f"M{x - 35} {y - 55}V{y}M{x + 35} {y - 55}V{y}", s=DARK, w=3)
    def guitar(x, y): return path(f"M{x - 16} {y - 30}L{x + 36} {y - 64}", s=DARK, w=7) + circle(x - 14, y - 30, 17, ORANGE) + circle(x + 1, y - 39, 12, ORANGE) + circle(x - 9, y - 33, 6, DARK)
    def keys(x, y): return rect(x - 42, y - 44, 84, 16, CREAM, 3) + "".join(rect(x - 34 + k * 14, y - 44, 6, 9, DARK) for k in range(6)) + path(f"M{x - 28} {y - 28}L{x + 28} {y}M{x + 28} {y - 28}L{x - 28} {y}", s=DARK, w=5)
    def horn(x, y): return path(f"M{x - 4} {y - 54}H{x + 30}", s=LAMP, w=7) + path(f"M{x + 26} {y - 57}L{x + 48} {y - 72}V{y - 36}L{x + 26} {y - 51}z", LAMP) + rect(x + 4, y - 52, 18, 13, "#b5791f", 5)
    def cello(x, y): return path(f"M{x} {y}V{y - 92}", s=DARK, w=5) + circle(x, y - 24, 20, WOOD2) + circle(x, y - 48, 14, WOOD2) + path(f"M{x} {y - 58}V{y - 14}", s=CREAM, w=2)
    def mic(x, y): return path(f"M{x - 14} {y}H{x + 14}M{x} {y}V{y - 66}", s=DARK, w=5) + circle(x, y - 70, 9, "#9fb0bd")
    def shaker(x, y): return path(f"M{x - 26} {y - 40}V{y - 62}M{x + 26} {y - 40}V{y - 62}", s=DARK, w=5) + circle(x - 26, y - 70, 12, MINT) + circle(x + 26, y - 70, 12, MINT)
    kit = [(drum, 0, -14, 0), (keys, 0, 0, 0), (horn, 8, 0, 0), (guitar, 6, 0, 0), (mic, 34, 0, 0), (cello, 34, 0, 0), (shaker, 0, 0, 1)]
    spots = []
    for i, (x, y) in enumerate(at):
        f, dx, dy, up = kit[i]
        behind = person(x, y + (dy if i == 0 else 0), 104, COAT[(i + 1) % 6], SKIN[(i * 5 + 1) % 6], bool(up) or i == 0)
        note = path(f"M{x - 42} {y - 100}V{y - 122}l14-5V{y - 105}", s=LAMP, w=3) + circle(x - 45, y - 100, 5, LAMP) + circle(x - 31, y - 104, 5, LAMP)
        plate = rect(x - 21, y + 3, 42, 26, CREAM, 6)
        low = f(x + dx, y)
        spots.append((x, y - 48, 122, 156, '<g opacity=".55">' + low + "</g>" + rect(x - 21, y + 3, 42, 26, "#c98aa6", 6), behind + low + note + plate, x, y + 24))
    return 560, 610, back, spots, ""


def market(n):
    """A street of shops. Each stall opens its shutter, and the shopkeeper listens."""
    spots, back = [], circle(280, 300, 280, "#3a72b4")
    for i in range(n):
        r, c = divmod(i, 2)
        x, y = 146 + c * 268, 158 + r * 160
        if c == 0:
            back += rect(10, y, 540, 12, "#1b4273", 5) + rect(10, y, 540, 4, "#6b9bd0", 2)
        a, b = [(RED, CREAM), (TEAL, TAN), (ORANGE, CREAM), (LEAF, TAN)][i % 4]
        def awning(p, q):
            return "".join(path(f"M{x - 110 + k * 27.5:g} {y - 128}h27.5v30a13.75 12 0 0 1-27.5 0z", p if k % 2 else q) for k in range(8))
        posts = rect(x - 106, y - 112, 8, 112, WOOD) + rect(x + 98, y - 112, 8, 112, WOOD)
        counter = rect(x - 104, y - 34, 208, 34, WOOD2, 3) + rect(x - 110, y - 40, 220, 9, ORANGE, 3)
        shut = rect(x - 98, y - 104, 196, 104, "#1f4a7d") + path("".join(f"M{x - 98} {y - 90 + k * 14}h196" for k in range(7)), s="#17395f", w=3)
        goods = "".join(circle(x + d, y - 50, 10, [RED, LAMP, LEAF2, ORANGE][(i + k) % 4]) for k, d in enumerate((-86, -66, -46, 50, 70, 90))) + "".join(circle(x + d, y - 66, 10, [LAMP, RED, ORANGE, MINT][(i + k) % 4]) for k, d in enumerate((-76, -56, 60, 80)))
        on = rect(x - 98, y - 104, 196, 104, "#f3c97a") + posts + person(x, y - 4, 82, COAT[(i + 1) % 6], SKIN[(i * 5) % 6]) + counter + goods + awning(a, b) + rect(x - 21, y - 31, 42, 27, CREAM, 6)
        off = shut + posts + awning("#3a72b4", "#1b4273") + rect(x - 21, y - 58, 42, 30, "#1b4273", 6)
        spots.append((x, y - 62, 232, 138, off, on, x, y - 10, CREAM))
    return 560, 60 + 160 * ((n + 1) // 2), back, spots, ""


def train(n):
    """A second track, beside the management one. Each carriage lights up and takes its passengers."""
    spots, back, k, r = [], circle(280, 330, 280, "#7650a2"), 0, 0
    while k < n:
        y = 100 + r * 112
        back += rect(4, y + 8, 552, 6, "#b79ad6", 3) + path("".join(f"M{x} {y + 14}l-6 12" for x in range(20, 556, 30)), s="#452a64", w=7)
        for c in range(4):
            x = 76 + c * 136
            wheels = "".join(circle(x + d, y, 10, DARK) + circle(x + d, y, 4, TAN) for d in (-38, 38))
            if r == 0 and c == 0:
                back += (wheels + rect(x - 56, y - 44, 92, 38, RED, 6) + rect(x + 6, y - 78, 50, 72, "#8a2020", 5) + rect(x + 16, y - 68, 30, 26, LAMP, 3) + path(f"M{x - 46} {y - 44}l-6-28h26l-6 28z", DARK)
                         + circle(x - 40, y - 88, 11, CREAM, 'opacity=".8"') + circle(x - 22, y - 100, 14, CREAM, 'opacity=".6"') + circle(x + 4, y - 106, 10, CREAM, 'opacity=".4"') + circle(x - 58, y - 28, 7, LAMP) + rect(x + 56, y - 14, 24, 5, DARK))
                continue
            if k >= n:
                if k == n:
                    back += rect(x - 30, y - 74, 8, 82, WOOD) + rect(x - 48, y - 88, 44, 26, RED, 4) + rect(x - 42, y - 78, 32, 6, CREAM)
                    k += 1
                continue
            hook = rect(x + 58, y - 14, 20, 5, DARK) if c < 3 and k + 1 < n else ""
            box = lambda f, top: rect(x - 58, y - 70, 116, 64, f, 7) + rect(x - 62, y - 76, 124, 9, top, 4)
            panes = lambda f: "".join(rect(x + d, y - 60, 28, 24, f, 4) for d in (-49, -14, 21))
            col = [TEAL, ORANGE, LEAF, RED][k % 4]
            faces = "".join(circle(x + d, y - 46, 8, SKIN[(k + m) % 6]) + path(f"M{x + d - 11} {y - 36}q0-6 11-6t11 6z", COAT[(k + m) % 6]) for m, d in enumerate((-35, 35)) if (k + m) % 3)
            off = box("#50327a", "#452a64") + panes("#3a2458") + hook + wheels
            on = box(col, CREAM) + panes(LAMP) + faces + hook + wheels + rect(x - 20, y - 33, 40, 24, CREAM, 5)
            spots.append((x, y - 34, 130, 96, off, on, x, y - 12, CREAM))
            k += 1
        r += 1
    return 560, 100 + (r - 1) * 112 + 50, back, spots, ""


def balloons(n):
    """Growth lifts you. Each balloon fills and takes someone up."""
    spots = []
    back = (circle(280, 300, 280, "#587f3a") + "".join(path(f"M{x} {y}q14-20 34-10 14-22 38-6 26-4 26 16z", "#6f9650") for x, y in ((-30, 90), (430, 96), (210, 330), (490, 420), (-20, 560)))
            + path("M-1600 700Q-300 610 120 672T700 650 2160 690V1000H-1600z", "#2e481a"))
    for i in range(n):
        r, c = divmod(i, 4)
        x, y = 74 + c * 137 + (68 if r == n // 4 else 0), 74 + r * 162 + (24 if c % 2 else 0)
        a, b = [(RED, CREAM), (TEAL, LAMP), (ORANGE, CREAM), (CREAM, RED), (MINT, TEAL)][i % 5]
        env = f"M{x - 14} {y + 52}Q{x - 50} {y + 24} {x - 50} {y - 6}A50 50 0 0 1 {x + 50} {y - 6}Q{x + 50} {y + 24} {x + 14} {y + 52}z"
        gore = f"M{x - 6} {y + 52}Q{x - 24} {y + 20} {x - 24} {y - 6}Q{x - 24} {y - 46} {x} {y - 56}Q{x + 24} {y - 46} {x + 24} {y - 6}Q{x + 24} {y + 20} {x + 6} {y + 52}z"
        rope = path(f"M{x - 13} {y + 52}L{x - 12} {y + 70}M{x + 13} {y + 52}L{x + 12} {y + 70}", s=DARK, w=2)
        basket = lambda f: rect(x - 16, y + 70, 32, 20, f, 4)
        on = path(env, a) + path(gore, b) + rope + circle(x, y + 63, 7, SKIN[i % 6]) + basket(WOOD2) + rect(x - 19, y + 68, 38, 5, ORANGE, 2) + circle(x, y - 6, 21, CREAM)
        off = path(env, "#3a5a22", "#7ba058", 3) + rope + basket("#2e481a")
        spots.append((x, y + 16, 112, 150, off, on, x, y + 2, CREAM))
    return 560, 740, back, spots, ""


def hammocks(n):
    """Rest is part of the work. Someone lies down in each hammock."""
    if n != 7:
        raise SystemExit("the hammock scene has seven")
    trunk = lambda x: rect(x - 13, -400, 26, 1100, "#3f2415") + path(f"M{x - 4} 40V600", s="#5b3320", w=4)
    back = (circle(280, 210, 270, "#2f3868") + circle(404, 70, 40, LAMP) + circle(388, 60, 36, "#2f3868")
            + "".join(circle(x, y, 2.5, CREAM) for x, y in ((90, 60), (190, 30), (240, 100), (470, 30), (510, 130), (80, 210), (350, 200), (200, 250), (470, 300), (-120, 90), (-300, 200), (-220, 330), (700, 60), (820, 210), (760, 340), (960, 120), (-480, 80)))
            + ground(616, "#151a36", "#40805a") + trunk(24) + trunk(280) + trunk(536)
            + "".join(circle(x, y, r, c) for x, y, r, c in ((24, -26, 74, "#2c6350"), (536, -30, 78, "#2c6350"), (280, -34, 70, "#2c6350"), (0, 0, 40, LEAF), (556, 6, 42, LEAF), (268, -10, 32, LEAF)))
            + path("M90 612L152 520 214 612z", RED) + path("M152 520L214 612H176z", "#8a2020") + path("M136 612L152 566 168 612z", LAMP))
    spots = []
    for i, (x, y) in enumerate([(152, 100), (408, 130), (152, 236), (408, 266), (152, 372), (408, 402), (408, 530)]):
        c = [RED, ORANGE, TEAL, CREAM, LEAF, MINT, RED][i]
        cloth = lambda f, d: path(f"M{x - 84} {y}Q{x} {y + d} {x + 84} {y}Q{x} {y + d + 40} {x - 84} {y}z", f)
        ropes = path(f"M{x - 115} {y - 14}L{x - 84} {y}M{x + 115} {y - 14}L{x + 84} {y}", s=TAN, w=3)
        sleeper = (path(f"M{x - 44} {y + 22}Q{x} {y + 6} {x + 58} {y + 14}Q{x + 20} {y + 48} {x - 40} {y + 40}z", COAT[(i + 1) % 6]) + circle(x - 54, y + 14, 15, SKIN[(i * 5) % 6])
                   + path(f"M{x - 69} {y + 14}A15 15 0 0 1 {x - 46} {y + 1}Q{x - 60} {y + 4} {x - 69} {y + 14}z", "#33150f") + path(f"M{x - 57} {y + 15}q4 3 8 0", s=DARK, w=2)
                   + path(f"M{x - 34} {y - 8}h9l-9 10h9M{x - 16} {y - 28}h12l-12 13h12", s=LAMP, w=3))
        off = ropes + cloth("#3c477f", 50)
        on = ropes + sleeper + cloth(c, 56) + rect(x - 21, y + 34, 42, 27, CREAM, 6)
        spots.append((x, y + 16, 216, 110, off, on, x, y + 54, CREAM))
    return 560, 650, back, spots, ""


def meeting(n):
    """Everyone has a chair. Someone speaks up at each place whose chapter is read."""
    back = circle(280, 300, 280, "#1f8069") + ground(570, "#0c4a3b", "#4aa58c")
    back += "".join(rect(x, 24, 110, 74, LAMP, 4) + rect(x + 6, 30, 98, 62, "#2a6967") + circle(x + 74, 52, 12, LAMP) + path(f"M{x + 6} 92l30-32 24 24 14-12 30 20z", LEAF) for x in (60, 390)) + circle(280, 60, 34, CREAM) + path("M280 40V60L294 68", s=DARK, w=5)
    rows = (n + 1) // 2, n // 2
    spots, k = [], 0
    for r, count in enumerate(rows):
        y = 300 + r * 236
        back += rect(60, y + 6, 18, 56, WOOD) + rect(482, y + 6, 18, 56, WOOD)
        for c in range(count):
            x = 280 + (c - (count - 1) / 2) * 128
            chair = lambda f: rect(x - 27, y - 74, 54, 74, f, 10)
            table = rect(x - 66, y - 12, 132, 40, WOOD2) + rect(x - 66, y - 12, 132, 8, ORANGE)
            u = COAT[(k * 5 + 1) % 6]
            arm = path(f"M{x + 12} {y - 50}L{x + 30} {y - 104}", s=u, w=11) + circle(x + 31, y - 108, 7, SKIN[k % 6])
            say = rect(x - 56, y - 148, 60, 34, [CREAM, LAMP, MINT][k % 3], 12) + path(f"M{x - 30} {y - 118}l8 16 8-16z", [CREAM, LAMP, MINT][k % 3]) + path(f"M{x - 44} {y - 136}h36M{x - 44} {y - 126}h22", s=WOOD, w=4)
            off = chair("#0c4a3b") + table + rect(x - 21, y - 1, 42, 27, WOOD, 6)
            on = chair(WOOD) + person(x, y + 25, 112, u, SKIN[k % 6]) + arm + say + table + rect(x - 21, y - 1, 42, 27, CREAM, 6)
            spots.append((x, y - 60, 124, 184, off, on, x, y + 20, CREAM))
            k += 1
    return 560, 640, back, spots, ""


def screens(n):
    """A control room, seen from the chair. Each screen shows what the operator could see."""
    if n != 8:
        raise SystemExit("the control room has eight screens")
    back = (circle(280, 290, 280, "#94711f") + rect(6, 18, 548, 494, "#3b2a08", 14) + ground(600, "#3b2a08", "#b48f3a")
            + path("M20 604L60 520H500L540 604z", WOOD2) + rect(52, 512, 456, 14, ORANGE, 4)
            + "".join(circle(x, 556, 9, c) for x, c in ((110, RED), (140, LAMP), (170, MINT), (392, MINT), (422, LAMP), (452, RED))) + "".join(rect(x, 572, 70, 10, DARK, 4) for x in (100, 390))
            + rect(236, 470, 88, 134, DARK, 22) + rect(266, 600, 28, 36, DARK) + circle(280, 352, 34, "#33150f") + path("M212 480Q212 404 280 404T348 480z", TEAL)
            + path("M244 352a36 36 0 0 1 72 0", s=LAMP, w=7) + rect(236, 346, 14, 26, LAMP, 5) + rect(310, 346, 14, 26, LAMP, 5) + rect(236, 470, 88, 40, DARK, 12))
    show = [lambda x, y: path(f"M{x - 60} {y + 30}l24-22 22 12 26-40 24 18 22-28", s=TEAL, w=6),
            lambda x, y: path(f"M{x - 44} {y + 28}A46 46 0 0 1 {x + 44} {y + 28}", s=RED, w=11) + path(f"M{x} {y + 28}L{x + 24} {y - 6}", s=DARK, w=6),
            lambda x, y: circle(x, y, 38, "#40805a") + circle(x, y, 24, "#5b9c74") + path(f"M{x} {y}L{x + 28} {y - 24}", s=LAMP, w=5) + circle(x - 14, y + 14, 5, RED),
            lambda x, y: path(f"M{x - 70} {y + 44}V{y + 6}Q{x - 30} {y - 34} {x} {y + 2}T{x + 70} {y - 10}V{y + 44}z", LEAF2) + circle(x + 36, y - 26, 12, ORANGE),
            lambda x, y: path(f"M{x - 44} {y + 44}L{x - 8} {y - 40}H{x + 8}L{x + 44} {y + 44}z", "#45535f") + path(f"M{x} {y + 36}V{y + 18}M{x} {y + 4}V{y - 10}M{x} {y - 20}V{y - 28}", s=CREAM, w=5),
            lambda x, y: "".join(rect(x - 54 + k * 30, y + 38 - h, 20, h, c) for k, (h, c) in enumerate(((30, TEAL), (52, ORANGE), (40, TEAL), (72, RED)))),
            lambda x, y: person(x - 22, y + 44, 74, ORANGE, SKIN[1]) + person(x + 26, y + 44, 74, TEAL, SKIN[2], True),
            lambda x, y: path(f"M{x} {y - 38}L{x + 46} {y + 38}H{x - 46}z", LAMP) + path(f"M{x} {y - 12}V{y + 10}M{x} {y + 24}v1", s=DARK, w=8)]
    spots = []
    for i, (x, y) in enumerate([(100, 98), (280, 98), (460, 98), (100, 260), (280, 240), (460, 260), (100, 422), (460, 422)]):
        frame = lambda f: rect(x - 82, y - 62, 164, 124, "#1a1204", 9) + rect(x - 74, y - 54, 148, 108, f, 5)
        off = frame("#2c2f33") + circle(x + 60, y + 40, 4, "#8a3a2a")
        on = frame("#dff0e4") + show[i](x, y) + rect(x - 72, y - 52, 34, 26, CREAM, 5) + rect(x - 82, y - 62, 164, 124, "none", 9, f'stroke="{LAMP}" stroke-width="5"')
        spots.append((x, y, 166, 126, off, on, x - 55, y - 31, CREAM))
    return 560, 650, back, spots, ""


def rockets(n):
    """Accelerate. Each rocket leaves its pad."""
    spots = []
    back = (circle(280, 330, 280, "#1f6c8e") + "".join(circle(x, y, 2.5, CREAM) for x, y in ((30, 40), (150, 16), (290, 30), (420, 14), (540, 60), (8, 240), (552, 300), (142, 330), (420, 340)))
            + ground(60 + 172 * ((n + 3) // 4), "#0d3f55", "#5aa7c7"))
    for i in range(n):
        r, c = divmod(i, 4)
        x, y = 76 + c * 136, 88 + r * 172
        def ship(y, body, trim, eye):
            return (path(f"M{x - 24} {y + 34}L{x - 42} {y + 56}V{y + 18}L{x - 24} {y - 2}zM{x + 24} {y + 34}L{x + 42} {y + 56}V{y + 18}L{x + 24} {y - 2}z", trim)
                    + path(f"M{x} {y - 74}Q{x + 36} {y - 34} {x + 25} {y + 40}H{x - 25}Q{x - 36} {y - 34} {x} {y - 74}z", body)
                    + path(f"M{x} {y - 74}Q{x + 20} {y - 54} {x + 26} {y - 28}H{x - 26}Q{x - 20} {y - 54} {x} {y - 74}z", trim) + circle(x, y - 10, 9, eye))
        pad = rect(x - 46, y + 62, 92, 9, "#0d3f55", 4)
        a = [RED, TEAL, ORANGE, "#8a2f6a"][(i + r) % 4]
        fire = path(f"M{x - 17} {y + 26}Q{x} {y + 92} {x + 17} {y + 26}z", ORANGE) + path(f"M{x - 9} {y + 26}Q{x} {y + 70} {x + 9} {y + 26}z", LAMP)
        smoke = "".join(circle(x + d, y + 60, q, CREAM, 'opacity=".85"') for d, q in ((-36, 11), (-18, 8), (18, 8), (36, 11)))
        off = ship(y, "#2a7698", "#155069", "#155069") + pad
        on = fire + smoke + ship(y - 14, CREAM, a, MINT) + pad
        spots.append((x, y, 112, 150, off, on, x, y + 24, CREAM))
    return 560, 90 + 172 * ((n + 3) // 4), back, spots, ""


def toolwall(n):
    """A workshop wall. Each tool comes back to its hook."""
    if n != 9:
        raise SystemExit("the workshop has nine tools")
    back = (circle(280, 290, 280, "#94563a") + rect(10, 6, 540, 556, WOOD, 14) + rect(22, 18, 516, 532, WOOD2, 8)
            + "".join(circle(44 + i * 43, 38 + j * 45, 3, WOOD) for i in range(12) for j in range(12)) + ground(596, "#4c2713", "#c08055"))
    steel, d = "#c9d2da", "#6b3d25"
    g = lambda x, y, a, inner: f'<g transform="translate({x} {y}) rotate({a})">{inner}</g>'
    tools = [
        lambda x, y, k: g(x, y, 28, rect(-6, -20, 12, 84, k(TAN), 5) + rect(-34, -44, 68, 26, k("#5b6670"), 5)),
        lambda x, y, k: g(x, y, 0, path("M-34 -16L62 -4V12L-34 26z", k(steel)) + rect(-66, -22, 38, 52, k(ORANGE), 10) + rect(-56, -8, 16, 24, k(WOOD), 6)),
        lambda x, y, k: g(x, y, -20, rect(-4, 0, 8, 56, k(steel), 2) + rect(-12, -50, 24, 54, k(RED), 9)),
        lambda x, y, k: g(x, y, 32, rect(-8, -24, 16, 80, k(steel), 6) + path("M-26 -52L-10 -36H10L26 -52Q32 -20 8 -14H-8Q-32 -20 -26 -52z", k(steel))),
        lambda x, y, k: g(x, y, -8, rect(-68, -14, 136, 32, k(LAMP), 3) + path("".join(f"M{-56 + i * 16} -14v{14 if i % 2 else 9}" for i in range(8)), s=k(DARK), w=3)),
        lambda x, y, k: g(x, y, 0, path("M-6 -8L-20 54M6 -8L20 54", s=k(TEAL), w=13) + path("M-15 -50L-3 -48V-8L-15 -14zM15 -50L3 -48V-8L15 -14z", k(steel)) + circle(0, -8, 9, k("#5b6670"))),
        lambda x, y, k: g(x, y, 16, rect(-7, -56, 14, 52, k(ORANGE), 6) + rect(-24, -8, 48, 18, k(steel), 2) + rect(-24, 10, 48, 40, k(TAN), 3)),
        lambda x, y, k: g(x, y, 0, rect(-36, -34, 72, 32, k("#40805a"), 8) + rect(36, -28, 14, 20, k("#5b6670"), 3) + rect(50, -21, 26, 6, k(steel), 2) + path("M-30 -6H-4L-10 44H-34z", k("#40805a")) + rect(-42, 40, 40, 14, k("#5b6670"), 4)),
        lambda x, y, k: g(x, y, 0, circle(0, 0, 44, k(LAMP)) + circle(0, 0, 36, k(CREAM)) + rect(-26, -4, 52, 8, k(TEAL), 3) + circle(0, 0, 6, k(RED)))]
    spots = []
    for i in range(9):
        x, y = 104 + (i % 3) * 176, 88 + (i // 3) * 178
        tag = lambda f: rect(x - 24, y + 64, 48, 30, f, 5)
        off = tools[i](x, y, lambda c: d) + tag(WOOD)
        on = tools[i](x, y, lambda c: c) + tag(CREAM)
        spots.append((x, y + 16, 160, 168, off, on, x, y + 88, CREAM))
    return 560, 650, back, spots, ""


def feathers(n):
    """The phoenix gets its feathers back, one idea at a time."""
    if n != 10:
        raise SystemExit("the phoenix has ten feathers")
    from math import cos, pi, sin
    cx, cy = 280, 372
    back = circle(280, 300, 280, "#b34a22") + ground(560, "#5f1d08", "#e0743f")
    spots = []
    for i in range(10):
        outer = i < 6
        a = -70 + i * 28 if outer else -48 + (i - 6) * 32
        base, tip, w, at = (140, 298, 46, 236) if outer else (30, 196, 42, 140)
        turn = lambda inner: f'<g transform="translate({cx} {cy}) rotate({a})">{inner}</g>'
        shape = f"M0 {-base}Q{-w} {-(base + tip) / 2 - 20:g} 0 {-tip}Q{w} {-(base + tip) / 2 - 20:g} 0 {-base}z"
        stem = path(f"M0 -20V{-tip + 40}", s="#5f1d08", w=5)
        c = [RED, ORANGE, LAMP][i % 3] if outer else [ORANGE, LAMP, RED, ORANGE][i - 6]
        x, y = cx + at * sin(a * pi / 180), cy - at * cos(a * pi / 180)
        off = turn(stem + path(shape, "#742509", "#d9683a", 3))
        on = turn(stem + path(shape, c)) + circle(x, y, 21, CREAM)
        s = 104 if outer else 72
        spots.append((round(x, 1), round(y, 1), s, s, off, on, round(x, 1), round(y + 9, 1), CREAM))
    front = (path("M214 520Q196 440 236 404 232 344 278 338 322 338 326 384L356 396 324 410Q346 470 318 520z", ORANGE) + path("M232 520Q226 452 262 432 300 452 298 520z", LAMP)
             + path("M322 376L360 396 324 408z", CREAM) + circle(300, 380, 7, DARK) + path("M262 342Q246 312 262 292M278 338Q272 304 292 286M292 340Q298 316 318 308", s=RED, w=8)
             + "".join(path(f"M{x} 562q{-s} {-s * .3} {-s * .5} {-s * 1.3} {s * .3} {s * .3} {s * .5} {-s * .7} {s} {s * .8} {s * .5} {s * 1.6} {-s * .2} {s * .4} {-s * .5} {s * .4}z", f) for x, s, f in ((196, 44, RED), (250, 50, LAMP), (300, 58, ORANGE), (356, 44, LAMP), (400, 34, RED))))
    return 560, 600, back, spots, front


def carousel(n):
    """Work can be a joy. Each unicorn on the carousel gets its colours."""
    if n != 8:
        raise SystemExit("the carousel has eight unicorns")
    top = "".join(path(f"M280 -4L{20 + i * 65} 96H{85 + i * 65}z", CREAM if i % 2 else RED) for i in range(8)) + "".join(path(f"M{20 + i * 65} 94h65v14a32 22 0 0 1-65 0z", RED if i % 2 else CREAM) for i in range(8))
    back = (circle(280, 320, 280, "#984090") + rect(270, 96, 20, 520, ORANGE) + top + circle(280, -2, 12, LAMP) + rect(20, 354, 520, 14, ORANGE, 5) + rect(20, 592, 520, 16, ORANGE, 6) + rect(44, 608, 472, 20, WOOD2, 4)
            + ground(626, "#511b4e", "#c47abb") + "".join(circle(52 + i * 65, 112, 5, LAMP) for i in range(8)))
    spots = []
    for i in range(8):
        r, c = divmod(i, 4)
        x, y = 82 + c * 132, 262 + r * 236 + (22 if (c + r) % 2 else -14)
        lo, hi = (128, 356) if r == 0 else (368, 594)
        def horse(body, mane, horn, eye):
            return (path(f"M{x - 36} {y}Q{x - 44} {y - 28} {x - 16} {y - 30}H{x + 12}Q{x + 18} {y - 52} {x + 30} {y - 62}L{x + 42} {y - 60} {x + 58} {y - 44} {x + 52} {y - 36} {x + 38} {y - 40}Q{x + 34} {y - 8} {x + 24} {y}z", body)
                    + path(f"M{x - 28} {y - 4}L{x - 38} {y + 22}M{x - 14} {y - 4}V{y + 28}M{x + 10} {y - 4}L{x + 4} {y + 28}M{x + 20} {y - 6}L{x + 38} {y + 12} {x + 34} {y + 28}", s=body, w=9)
                    + path(f"M{x + 34} {y - 60}L{x + 46} {y - 94} {x + 46} {y - 59}z", horn) + path(f"M{x + 28} {y - 62}Q{x + 12} {y - 54} {x + 8} {y - 30}M{x - 38} {y - 16}Q{x - 56} {y - 6} {x - 50} {y + 18}", s=mane, w=10) + circle(x + 42, y - 51, 3, eye))
        pole = lambda f: rect(x - 4, lo, 8, hi - lo, f)
        a, m = [(CREAM, "#e59ab8"), ("#f6d7e4", TEAL), (CREAM, ORANGE), (TAN, "#64408c")][i % 4]
        saddle = path(f"M{x - 20} {y - 32}H{x + 8}L{x + 4} {y - 4}H{x - 16}z", [RED, LAMP, TEAL, ORANGE][i % 4])
        off = pole("#6a2866") + horse("#6a2866", "#511b4e", "#511b4e", "#c47abb") + rect(x - 22, y + 34, 44, 28, "#511b4e", 6)
        on = pole(LAMP) + horse(a, m, LAMP, DARK) + saddle + rect(x - 22, y + 34, 44, 28, CREAM, 6)
        spots.append((x, y - 14, 126, 166, off, on, x, y + 57, CREAM))
    return 560, 680, back, spots, ""


def tower(n):
    """From the engine room to the penthouse. Each window lights up, and the elevator joins the floors."""
    if n != 41:
        raise SystemExit("the tower has forty-one windows")
    pitch, base = 84, 990
    back = (circle(280, 520, 280, "#48608f") + rect(20, base - 10 * pitch, 520, 10 * pitch + 30, "#8fa0c6", 6) + rect(150, base - 10 * pitch - 128, 260, 130, "#a9b7d6", 6) + rect(134, base - 10 * pitch - 140, 292, 16, "#25334f", 4)
            + rect(276, base - 10 * pitch - 206, 6, 68, "#25334f") + path(f"M282 {base - 10 * pitch - 206}h40l-9 12 9 12h-40z", RED) + ground(base + 28, "#25334f", "#8296c4")
            + rect(244, base - 10 * pitch, 72, 10 * pitch + 28, "#25334f") + path(f"M280 {base - 10 * pitch}V{base - 440}", s="#8b98a3", w=4)
            + "".join(rect(20, base - k * pitch - 5, 224, 5, "#7384ad") + rect(316, base - k * pitch - 5, 224, 5, "#7384ad") for k in range(1, 10))
            + rect(250, base - 440, 60, 84, LAMP, 4) + person(280, base - 358, 70, TEAL, SKIN[0], True) + rect(250, base - 440, 60, 8, ORANGE, 3))
    spots = []
    for i in range(41):
        r, c = divmod(i, 4)
        x, y = (280, base - 10 * pitch - 62) if i == 40 else ([80, 184, 376, 480][c], base - r * pitch - 40)
        w = 200 if i == 40 else 88
        h = 84 if i == 40 else 60
        glass = lambda f: rect(x - w / 2, y - h / 2, w, h, "#25334f", 5) + rect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, f, 2)
        k = (i * 5 + r) % 6
        if i == 40:
            inside = person(x - 52, y + 37, 66, RED, SKIN[1], True) + person(x + 52, y + 37, 66, TEAL, SKIN[2], True)
        elif r == 0:
            inside = "".join(f'<g transform="translate({x + 22} {y + 6}) rotate({a})">{rect(-3, -20, 6, 40, ORANGE, 2)}</g>' for a in (0, 60, 120)) + circle(x + 22, y + 6, 13, ORANGE) + circle(x + 22, y + 6, 5, DARK)
        elif i % 3 == 2:
            inside = rect(x + 8, y - 14, 28, 20, DARK, 2) + rect(x + 11, y - 11, 22, 14, MINT, 1) + rect(x + 4, y + 12, 36, 5, WOOD) + rect(x + 19, y + 5, 6, 8, DARK)
        else:
            inside = person(x + 22, y + 25, 46, COAT[k], SKIN[(i * 5) % 6], i % 4 == 1)
        off = glass("#344569")
        on = glass(LAMP) + inside
        spots.append((x, y, w + 14, pitch - 4 if i < 40 else 100, off, on, x if i == 40 else x - 18, y + 9, CREAM))
    return 560, base + 70, back, spots, ""


def chart(n):
    """One bar in a strong colour, the rest in grey: each chapter earns its colour."""
    if n != 10:
        raise SystemExit("the charts have ten bars")
    heights = (70, 104, 88, 138, 120, 82, 112, 96, 146, 178)
    back = circle(280, 300, 280, "#4a535d")
    spots = []
    for i, h in enumerate(heights):
        r, c = divmod(i, 5)
        x, y = 76 + c * 104, 270 + r * 294
        if c == 0:
            back += rect(14, y, 534, 6, CREAM, 3) + rect(14, y - 216, 6, 220, CREAM, 3) + rect(36, y - 222, 130, 10, CREAM, 4) + rect(36, y - 204, 80, 7, "#8b98a3", 3)
        bar = lambda f: rect(x - 34, y - h, 68, h, f, 4)
        fan = person(x, y - h, 62, COAT[(i * 2 + 1) % 6], SKIN[(i * 5) % 6], i % 2 == 1)
        spots.append((x, y - 100, 98, 204, bar("#6f7a86"), bar(ORANGE) + fan, x, y - 18, CREAM))
    return 560, 600, back, spots, ""


def kites(n):
    """Attitude decides how high it flies. A kite you have read catches the wind."""
    if n != 8:
        raise SystemExit("the sky has eight kites")
    at = [(84, 104), (222, 62), (360, 92), (488, 58), (92, 262), (232, 226), (372, 256), (490, 222)]
    cloud = lambda x, y, s: f'<g opacity=".3" transform="translate({x} {y}) scale({s})">' + circle(-26, 0, 18, CREAM) + circle(0, -12, 25, CREAM) + circle(28, 0, 18, CREAM) + rect(-40, 0, 82, 18, CREAM, 9) + "</g>"
    back = circle(280, 300, 280, "#9c5a48") + cloud(150, 150, 1.1) + cloud(420, 170, 1.4) + cloud(300, 350, 1) + path("M-1600 640V560Q-200 470 180 540T620 520 2160 540V700H-1600z", "#5f3226") + ground(612, "#4a241b", "#c08470")
    flyers = [52, 124, 196, 268, 334, 400, 462, 520]
    spots = []
    for i, (x, y) in enumerate(at):
        c = [RED, LAMP, TEAL, ORANGE, MINT, CREAM, LEAF, LAMP][i]
        body = lambda f, tint: path(f"M{x} {y - 56}L{x + 42} {y}L{x} {y + 66}L{x - 42} {y}z", f) + path(f"M{x} {y - 56}L{x + 42} {y}H{x}zM{x - 42} {y}H{x}V{y + 66}z", tint).replace("<path", '<path opacity=".2"')
        fx = flyers[i]
        line = path(f"M{x} {y + 64}Q{(x + fx) / 2 + 24:g} {y + 190} {fx + 9} 550", s=CREAM, w=2)
        bows = "".join(path(f"M{x + d} {y + 82 + k * 16}l-9-6v12zM{x + d} {y + 82 + k * 16}l9-6v12z", c) for k, d in enumerate((3, 7)))
        spots.append((x, y, 104, 136, body("#a98c80", DARK) + circle(x, y, 19, CREAM), line + bows + body(c, DARK) + circle(x, y, 19, CREAM) + person(fx, 612, 66, COAT[i % 6], SKIN[(i * 5) % 6], True), x, y + 9))
    return 560, 650, back, spots, ""


def tents(n):
    """A climb with a camp at every stage. Reading a chapter lights its tent."""
    at = [(96, 588), (296, 596), (462, 560), (330, 468), (168, 430), (292, 346), (396, 262), (268, 196)]
    way = "M96 590Q220 640 296 598T462 562Q440 480 330 470T168 432Q200 350 292 348T396 264Q380 200 268 198 250 130 282 92"
    back = (circle(430, 96, 58, LAMP) + path("M-1600 660V560Q-400 420 -80 520L282 62 470 300 560 240 800 560 2160 520V700H-1600z", "#5f7440") + path("M282 62L350 148 312 140 284 166 252 138 216 146z", CREAM)
            + path(way, s=TAN, w=5).replace("<path", '<path stroke-dasharray="2 13"') + rect(280, 10, 5, 56, DARK) + path("M284 12h40l-11 12 11 12h-40z", RED)
            + "".join(path(f"M{x} {y}V{y - 24}", s=WOOD, w=6) + path(f"M{x - 20} {y - 16}L{x} {y - 62}L{x + 20} {y - 16}z", LEAF) for x, y in ((28, 560), (212, 540), (540, 500), (70, 470), (450, 420))) + ground(640, "#28331a", "#8a9c6c"))
    spots = []
    for i, (x, y) in enumerate(at[:n]):
        tent = lambda f, door: path(f"M{x - 50} {y}L{x} {y - 74}L{x + 50} {y}z", f) + path(f"M{x - 24} {y}L{x} {y - 50}L{x + 24} {y}z", door) + path(f"M{x} {y - 74}l-6-10M{x} {y - 74}l6-10", s=WOOD, w=4)
        glow = circle(x, y - 28, 62, LAMP, 'opacity=".25"')
        spots.append((x, y - 34, 112, 100, tent("#7f8a6c", "#28331a"), glow + tent([ORANGE, RED, TEAL][i % 3], LAMP) + person(x + 58, y + 3, 44, COAT[(i + 1) % 6], SKIN[i % 6]), x, y - 10, CREAM))
    return 560, 676, back, spots, ""


def lighthouses(n):
    """The higher the light, the further it reaches. A lighthouse you have read shines."""
    if n != 10:
        raise SystemExit("the coast has ten lighthouses")
    back = circle(280, 300, 280, "#3a61a8") + "".join(rect(-1600, 214 + r * 200, 3760, 210, c) for r, c in enumerate(("#1f6f92", "#1a5f80", "#154f6c")))
    back += "".join(path(f"M{x} {y}q12-8 24 0t24 0", s=MINT, w=3) for x, y in ((20, 244), (300, 250), (470, 238), (130, 448), (400, 452), (30, 640), (300, 634), (500, 644)))
    spots = []
    for i in range(n):
        r, c = (0, i) if i < 3 else (1, i - 3) if i < 6 else (2, i - 6)
        count = (3, 3, 4)[r]
        x, y = 280 + (c - (count - 1) / 2) * (132 if count == 4 else 176), 214 + r * 200
        h = 118 + (i * 7) % 22
        rock = path(f"M{x - 52} {y + 16}Q{x - 40} {y - 12} {x} {y - 10}T{x + 52} {y + 16}z", "#5c6a78")
        house = lambda wall, band, glass: (path(f"M{x - 27} {y - 6}L{x - 17} {y - h}H{x + 17}L{x + 27} {y - 6}z", wall) + path(f"M{x - 21} {y - h * .62:g}L{x - 18} {y - h * .9:g}H{x + 18}L{x + 21} {y - h * .62:g}z", band)
                                           + rect(x - 18, y - h - 22, 36, 22, glass, 2) + path(f"M{x - 24} {y - h - 21}L{x} {y - h - 42}L{x + 24} {y - h - 21}z", band))
        beam = path(f"M{x} {y - h - 11}L{x - 82} {y - h - 40}V{y - h + 18}zM{x} {y - h - 11}L{x + 82} {y - h - 40}V{y - h + 18}z", LAMP).replace("<path", '<path opacity=".55"')
        spots.append((x, y - 76, 112, 176, house("#93a5bd", "#5f7391", "#2b3f63") + rock, beam + house(CREAM, [RED, ORANGE][i % 2], LAMP) + rock, x, y - 22))
    return 560, 660, back, spots, ""


def tables(n):
    """A small coffee house. Two people sit down at every table you have read about."""
    if n != 8:
        raise SystemExit("the coffee house has eight tables")
    back = (rect(-1600, 92, 3760, 700, "#57182a") + rect(-1600, 88, 3760, 8, "#a85a70") + "".join(path(f"M{x} -14V26", s=DARK, w=4) + path(f"M{x - 34} 52Q{x - 28} 24 {x} 24T{x + 34} 52z", LAMP) for x in (100, 280, 460))
            + "".join(circle(x, 62, 40, LAMP, 'opacity=".16"') for x in (100, 280, 460)))
    spots = []
    for i in range(n):
        r, c = divmod(i, 2)
        x, y = 146 + c * 268, 196 + r * 146
        chair = lambda s: rect(x + s * 84 - 18, y + 14, 36, 8, "#8a5230", 3) + rect(x + s * 100 - 4, y - 32, 8, 50, "#8a5230", 3) + path(f"M{x + s * 72} {y + 22}V{y + 48}M{x + s * 98} {y + 22}V{y + 48}", s="#8a5230", w=5)
        top = lambda f: rect(x - 5, y + 4, 10, 40, WOOD) + rect(x - 24, y + 42, 48, 7, WOOD, 3) + f'<ellipse cx="{x}" cy="{y}" rx="52" ry="15" fill="{f}"/>'
        a, b = COAT[i % 6], COAT[(i + 3) % 6]
        cups = "".join(rect(x + d - 8, y - 22, 16, 14, f, 4) for d, f in ((-36, CREAM), (36, LAMP)))
        spots.append((x, y - 4, 240, 126, chair(-1) + chair(1) + top("#9a7f86"), chair(-1) + chair(1) + person(x - 82, y + 48, 96, a, SKIN[i % 6]) + person(x + 82, y + 48, 96, b, SKIN[(i + 2) % 6]) + top(CREAM) + cups, x, y + 9))
    return 560, 700, back + ground(690, "#3a0f1b", "#a85a70"), spots, ""


def postcards(n):
    """A journey with twelve stops. Reading a chapter brings a postcard home."""
    if n != 12:
        raise SystemExit("the wall has twelve postcards")
    back = rect(6, 8, 548, 640, WOOD2, 8) + rect(20, 22, 520, 612, "#c9a274", 4) + path("M104 104Q200 40 280 100T456 110Q540 200 440 260T280 250 104 270Q40 360 130 410T280 400 456 420Q520 500 440 560T280 550 104 566", s=RED, w=4).replace("<path", '<path stroke-dasharray="3 11"')
    hills = lambda x, y, sky, land, sun: rect(x - 54, y - 50, 108, 62, sky, 2) + circle(x + 26, y - 26, 11, sun) + path(f"M{x - 54} {y + 12}V{y - 12}Q{x - 24} {y - 38} {x + 4} {y - 14}T{x + 54} {y - 16}V{y + 12}z", land)
    extra = [lambda x, y: path(f"M{x - 22} {y - 4}V{y - 24}", s=WOOD, w=5) + circle(x - 22, y - 28, 12, LEAF), lambda x, y: rect(x - 34, y - 26, 20, 22, CREAM) + path(f"M{x - 38} {y - 25}l14-13 14 13z", RED),
             lambda x, y: path(f"M{x - 36} {y + 2}h36l-7 9h-22z", RED) + path(f"M{x - 18} {y}V{y - 26}l16 20h-16z", CREAM), lambda x, y: path(f"M{x - 46} {y - 2}L{x - 22} {y - 40}L{x + 2} {y - 2}z", "#8b98a3") + path(f"M{x - 31} {y - 26}L{x - 22} {y - 40}L{x - 13} {y - 26}z", CREAM)]
    spots = []
    for i in range(n):
        r, c = divmod(i, 3)
        x, y = 104 + c * 176, 106 + r * 150
        turn = (-4, 3, -2, 4, -3, 2, 3, -4, 2, -2, 4, -3)[i]
        card = lambda f, art: f'<g transform="rotate({turn} {x} {y})">' + rect(x - 62, y - 58, 124, 112, f, 3) + art + circle(x, y - 60, 6, RED) + "</g>"
        blank = "".join(rect(x - 46, y - 34 + k * 14, 92 - k * 16, 4, "#a08f78", 2) for k in range(3))
        sky, land = (("#8fc7d9", LEAF), (ORANGE, "#5b3320"), ("#f3c98a", TEAL), ("#5a70a3", "#2c5c3f"))[(i * 3 + r) % 4]
        spots.append((x, y, 132, 126, card("#ddd0b4", blank), card(CREAM, hills(x, y, sky, land, LAMP) + extra[i % 4](x, y)), x, y + 44))
    return 560, 660, back, spots, ""


def rowers(n):
    """Two long boats. A seat you have read about gets its rower, and the oar goes in."""
    if n != 10:
        raise SystemExit("the two boats have ten seats")
    back = circle(280, 40, 66, LAMP, 'opacity=".9"') + path("M-1600 120Q-300 50 120 96T460 90Q900 40 2160 110V260H-1600z", "#2f5a46") + rect(-1600, 150, 3760, 600, "#1b7378") + rect(-1600, 400, 3760, 400, "#156267")
    back += "".join(path(f"M{x} {y}q14-9 28 0t28 0", s=MINT, w=4) for x, y in ((20, 190), (240, 176), (470, 196), (60, 420), (300, 432), (480, 416), (20, 640), (230, 652), (450, 638)))
    spots = []
    for i in range(n):
        r, c = divmod(i, 5)
        x, y = 84 + c * 98, 300 + r * 236
        if c == 0:
            back += path(f"M-6 {y}H566L522 {y + 62}H38z", [RED, ORANGE][r]) + rect(-10, y - 8, 580, 12, WOOD, 4)
        tag = circle(x, y + 30, 21, CREAM)
        seat = rect(x - 26, y - 22, 52, 14, WOOD2, 3)
        coat, skin = COAT[(i * 2 + r) % 6], SKIN[(i * 5 + r) % 6]
        oar = path(f"M{x + 26} {y - 40}L{x - 30} {y + 84}", s=TAN, w=7) + path(f"M{x - 24} {y + 72}L{x - 40} {y + 106}", s=TAN, w=15)
        rower = (path(f"M{x - 22} {y - 8}V{y - 44}Q{x - 22} {y - 62} {x} {y - 62}T{x + 22} {y - 44}V{y - 8}z", coat) + circle(x, y - 80, 17, skin) + path(f"M{x - 17} {y - 79}a17 17 0 0 1 34 0q-12 -9 -34 0z", "#33150f")
                 + path(f"M{x + 12} {y - 48}L{x + 24} {y - 36}", s=coat, w=11) + circle(x + 24, y - 36, 7, skin))
        rest = path(f"M{x + 30} {y - 12}L{x - 4} {y - 116}", s="#7fa09c", w=6) + path(f"M{x - 2} {y - 104}l-9-28", s="#7fa09c", w=13)
        spots.append((x, y - 20, 98, 196, seat + rest + tag, seat + rower + oar + tag, x, y + 39))
    return 560, 660, back, spots, ""


def backpacks(n):
    """Seven pegs before a long walk. A backpack you have read about is packed and ready."""
    if n != 7:
        raise SystemExit("the wall has seven pegs")
    back = circle(280, 300, 280, "#7d5880") + "".join(rect(14, 62 + r * 196, 532, 16, WOOD2, 4) + rect(14, 78 + r * 196, 532, 5, WOOD) for r in range(3))
    back += ground(640, "#3d2740", "#a683aa") + path("M60 640v-34q14 8 24 0l26 18q22 2 22 16zM466 640v-34q14 8 24 0l26 18q22 2 22 16z", RED)
    spots = []
    for i in range(n):
        r, c = (0, i) if i < 2 else (1, i - 2) if i < 5 else (2, i - 5)
        count = (2, 3, 2)[r]
        x, y = 280 + (c - (count - 1) / 2) * 172, 220 + r * 196
        peg = path(f"M{x} {y - 144}v22", s=DARK, w=7) + path(f"M{x - 16} {y - 92}Q{x - 16} {y - 122} {x} {y - 122}T{x + 16} {y - 92}", s=DARK, w=5)
        c2 = [RED, ORANGE, TEAL, LEAF, "#2a5f9e", RED, ORANGE][i]
        flat = path(f"M{x - 36} {y}Q{x - 48} {y - 60} {x - 26} {y - 92}H{x + 26}Q{x + 48} {y - 60} {x + 36} {y}z", "#9c8a9e") + path(f"M{x - 32} {y - 58}Q{x - 30} {y - 92} {x} {y - 92}T{x + 32} {y - 58}z", "#7c6a7e")
        stuff = rect(x - 40, y - 132, 18, 60, LAMP, 4) + rect(x + 12, y - 140, 14, 60, CREAM, 3) + path(f"M{x + 34} {y - 76}V{y - 142}", s=WOOD2, w=6) + path(f"M{x + 28} {y - 138}l6-14 6 14z", CREAM)
        full = rect(x - 56, y - 98, 112, 98, c2, 24) + path(f"M{x - 56} {y - 58}Q{x - 56} {y - 102} {x} {y - 102}T{x + 56} {y - 58}V{y - 48}H{x - 56}z", WOOD) + rect(x - 8, y - 58, 16, 18, LAMP, 3)
        tag = circle(x, y - 22, 19, CREAM)
        spots.append((x, y - 66, 134, 168, peg + flat + tag, peg + stuff + full + tag, x, y - 13))
    return 560, 680, back, spots, ""


def nests(n):
    """One old tree, eight nests. When a chapter is read, a young bird flies past its teacher."""
    at = [(124, 520), (424, 500), (110, 384), (446, 364), (164, 256), (402, 236), (214, 130), (352, 116)]
    back = (circle(280, 250, 280, "#7c644b") + ground(626, "#30241a", "#9c8264") + path("M236 630Q262 420 254 100H306Q300 420 328 630z", WOOD)
            + "".join(path(f"M280 {y + 62}Q{(280 + x) / 2:g} {y + 52} {x + (-34 if x < 280 else 34)} {y + 24}", s=WOOD, w=17) for x, y in at)
            + "".join(circle(x, y, r, f) for x, y, r, f in ((280, 40, 62, "#40805a"), (220, 66, 44, "#356b4b"), (342, 62, 46, "#356b4b"), (40, 404, 30, LEAF), (524, 386, 32, LEAF), (66, 530, 28, LEAF), (500, 520, 28, LEAF), (84, 270, 30, LEAF), (482, 252, 30, LEAF))))
    spots = []
    for i, (x, y) in enumerate(at[:n]):
        nest = path(f"M{x - 50} {y}H{x + 50}Q{x + 42} {y + 44} {x} {y + 44}T{x - 50} {y}z", "#a9693f") + path(f"M{x - 46} {y + 7}q46 16 92 0", s=TAN, w=4)
        egg = f'<ellipse cx="{x - 17}" cy="{y - 5}" rx="13" ry="17" fill="#d8cdb8"/><ellipse cx="{x + 15}" cy="{y - 5}" rx="13" ry="17" fill="#d8cdb8"/>'
        c = [RED, LAMP, MINT, ORANGE][i % 4]
        side = 1 if x < 280 else -1
        bird = (f'<g transform="translate({x + side * 6} {y - 34}) scale({side * .95:g} .95)">' + path("M-22 0Q-18-20 4-18 12-30 24-20L34-16 24-10Q22 8-2 8-14 8-34 2z", c) + path("M-6-8Q-22-36-34-30-28-10-8 2z", CREAM) + circle(19, -17, 2.6, DARK) + "</g>")
        spots.append((x, y - 6, 116, 108, egg + nest, bird + nest, x, y + 34))
    return 560, 664, back, spots, ""


def blocks(n):
    """A stepped pyramid, laid from the bottom up. A block you have read is in place."""
    if n != 8:
        raise SystemExit("the pyramid has eight blocks")
    back = circle(280, 320, 280, "#2c665b") + ground(622, "#0f2f2a", "#5b9488") + person(42, 624, 78, ORANGE, SKIN[1], True) + person(520, 624, 78, CREAM, SKIN[3], True)
    spots, y = [], 622
    for count, w in ((3, 134), (2, 146), (2, 100), (1, 108)):
        y -= 128
        for c in range(count):
            i = len(spots)
            x = 280 + (c - (count - 1) / 2) * w
            box = lambda f, more="": rect(x - w / 2 + 4, y + 4, w - 8, 120, f, 8, more)
            f = [TEAL, ORANGE, RED, LAMP, LEAF, CREAM, ORANGE, LAMP][i]
            tag = circle(x, y + 66, 17, "#fff4dc")
            on = box(f) + rect(x - w / 2 + 4, y + 4, w - 8, 14, "#fff4dc", 7, 'opacity=".45"') + path(f"M{x - w / 2 + 18:g} {y + 104}h{w - 36}", s=DARK, w=3).replace("<path", '<path opacity=".25"')
            spots.append((x, y + 64, w - 6, 122, box("#17403a", 'stroke="#7fb3a8" stroke-width="3" stroke-dasharray="9 8"') + tag, on + tag, x, y + 74))
    return 560, 680, back, spots, ""


def bicycles(n):
    """A ride together. A bicycle you have read has someone on it."""
    if n != 7:
        raise SystemExit("the ride has seven bicycles")
    back = circle(430, 96, 62, LAMP) + path("M-1600 190Q-300 90 120 170T560 140Q1100 90 2160 180V800H-1600z", "#47285a")
    spots, i = [], 0
    for r, count in enumerate((2, 3, 2)):
        base = 268 + r * 166
        back += rect(-1600, base - 8, 3760, 30, "#2f173d") + path("".join(f"M{x} {base + 7}h28" for x in range(-40, 620, 64)), s=TAN, w=3)
        for c in range(count):
            x, y = 280 + (c - (count - 1) / 2) * (180 if count == 3 else 250), base - 28
            wheel = lambda k, s: f'<circle cx="{x + k}" cy="{y}" r="24" fill="none" stroke="{s}" stroke-width="5"/>'
            bike = lambda f, s: wheel(-38, s) + wheel(38, s) + path(f"M{x - 38} {y}L{x - 14} {y - 38}H{x + 24}L{x + 38} {y}M{x - 14} {y - 38}L{x} {y}H{x - 38}M{x} {y}L{x + 24} {y - 38}M{x + 24} {y - 38}L{x + 20} {y - 54}H{x + 34}M{x - 14} {y - 38}L{x - 17} {y - 48}M{x - 26} {y - 49}H{x - 8}", s=f, w=6)
            coat, skin = [RED, MINT, ORANGE, LAMP, CREAM, LEAF, RED][i], SKIN[i % 6]
            rider = (path(f"M{x - 14} {y - 52}L{x + 8} {y - 26}L{x + 2} {y - 2}", s="#33150f", w=8) + path(f"M{x - 16} {y - 54}L{x} {y - 86}", s=coat, w=19) + path(f"M{x + 2} {y - 84}L{x + 28} {y - 58}", s=coat, w=8)
                     + circle(x + 29, y - 57, 5, skin) + circle(x + 9, y - 106, 12, skin) + path(f"M{x - 5} {y - 108}a14 14 0 0 1 28 0z", [LAMP, RED][i % 2]))
            tag = circle(x, y + 14, 14, "#fbeccb")
            spots.append((x, y - 44, 128, 140, bike("#8f78a0", "#8f78a0") + tag, bike(coat, DARK) + rider + tag, x, y + 22))
            i += 1
    return 560, 660, back, spots, ""


def windmills(n):
    """Windmills on the hills. The one you have read catches the wind."""
    if n != 8:
        raise SystemExit("the hills have eight windmills")
    back = circle(280, 280, 280, "#3b6a8a") + "".join(path(f"M{x} {y}h70m16 0h22", s="#8fb4cc", w=5) for x, y in ((30, 40), (380, 26), (220, 60)))
    back += "".join(path(f"M-1600 {y}Q-400 {y - 60} 100 {y - 16}T600 {y - 14}Q1300 {y - 60} 2160 {y}V900H-1600z", f) for y, f in ((214, "#2b6b5a"), (424, "#245a4d"), (634, "#1c483f")))
    spots = []
    for i in range(n):
        r, c = (0, i) if i < 3 else (1, i - 3) if i < 5 else (2, i - 5)
        count = (3, 2, 3)[r]
        x, y = 280 + (c - (count - 1) / 2) * (180 if count == 3 else 220), 216 + r * 210
        hub = y - 100
        sails = lambda a, b, turn: "".join(f'<g transform="translate({x:g} {hub}) rotate({k * 90 + turn})">' + path("M-3-8L-9-62 10-58 4-8z", a if k % 2 else b) + "</g>" for k in range(4)) + circle(x, hub, 7, DARK)
        body = lambda f, d: path(f"M{x - 15} {hub}H{x + 15}L{x + 27} {y}H{x - 27}z", f) + path(f"M{x - 17} {hub + 1}Q{x} {hub - 30} {x + 17} {hub + 1}z", d)
        wind = path(f"M{x + 46} {hub - 46}q16 10 18 30M{x - 46} {hub + 46}q-16-10-18-30", s=MINT, w=4)
        spots.append((x, y - 84, 150, 178, body("#7e97a8", "#5d7688") + sails("#5d7688", "#6d8798", 0), body(CREAM, [RED, ORANGE][i % 2]) + sails(LAMP, [RED, ORANGE][i % 2], 32) + wind, x, y - 16))
    return 560, 670, back, spots, ""


def posters(n):
    """The foyer of a cinema. A poster you have read is lit and shows its film."""
    if n != 7:
        raise SystemExit("the foyer has seven posters")
    back = (rect(-1600, -400, 3760, 1040, "#322d2b") + rect(-1600, 606, 3760, 400, "#6d1f2a") + rect(-1600, 600, 3760, 8, "#c4902f")
            + rect(70, 4, 420, 62, "#6d1f2a", 10) + rect(82, 14, 396, 42, CREAM, 5) + "".join(circle(x, y, 4.5, LAMP) for y in (9, 61) for x in range(90, 480, 27))
            + path("M150 35h44M206 35h70M288 35h30M330 35h80", s=RED, w=9))
    films = [lambda x, y: path(f"M{x - 46} {y - 46}h32q-4 50-32 74zM{x + 46} {y - 46}h-32q4 50 32 74z", RED) + circle(x, y - 6, 15, LAMP),
             lambda x, y: path(f"M{x - 34} {y - 14}h68l-8 40h-52z", "#8b98a3") + circle(x - 14, y - 24, 11, RED) + rect(x + 2, y - 38, 20, 22, CREAM, 3) + rect(x - 40, y - 18, 80, 8, "#c9d2da", 4),
             lambda x, y: path(f"M{x - 20} {y - 38}h40l-16 32 16 32h-40l16-32z", MINT) + path(f"M{x - 13} {y + 22}l13-18 13 18z", LAMP) + rect(x - 26, y - 44, 52, 7, WOOD2) + rect(x - 26, y + 25, 52, 7, WOOD2),
             lambda x, y: rect(x - 34, y - 36, 68, 46, "#24312e", 3) + path(f"M{x - 24} {y - 24}h34M{x - 24} {y - 12}h46M{x - 24} {y}h22", s=CREAM, w=4) + path(f"M{x - 20} {y + 10}l-8 20M{x + 20} {y + 10}l8 20", s=WOOD2, w=5),
             lambda x, y: path(f"M{x - 22} {y - 14}q4-26 22-26t22 26z", LAMP) + path(f"M{x - 20} {y - 12}h40l20 36h-80z", LAMP).replace("<path", '<path opacity=".35"') + rect(x - 38, y + 22, 76, 7, WOOD2, 3),
             lambda x, y: circle(x - 18, y - 22, 12, LAMP) + path(f"M{x - 46} {y + 28}V{y + 14}Q{x - 6} {y - 34} {x + 46} {y + 10}V{y + 28}z", LEAF) + path(f"M{x + 6} {y - 8}v-26h20l-6 7 6 7h-20", RED, RED, 3),
             lambda x, y: path(f"M{x - 34} {y + 18}v-34q12 8 22 0l24 18q24 2 24 16z", RED) + rect(x - 36, y + 17, 74, 9, CREAM, 4) + path(f"M{x - 4} {y - 6}l8-7M{x + 6} {y + 1}l8-7", s=CREAM, w=3)]
    colour = ["#1f5f5e", "#8f4a18", "#27435c", "#7c2436", "#3d3a72", "#2a5f9e", "#2c5c3f"]
    spots = []
    for i in range(n):
        r, c = (0, i) if i < 2 else (1, i - 2) if i < 5 else (2, i - 5)
        count = (2, 3, 2)[r]
        x, y = 280 + (c - (count - 1) / 2) * 168, 152 + r * 172
        frame = lambda f, inside: rect(x - 60, y - 70, 120, 150, f, 5) + rect(x - 53, y - 63, 106, 136, inside, 2)
        glow = rect(x - 70, y - 80, 140, 170, LAMP, 12, 'opacity=".28"')
        tag = circle(x, y + 54, 14, "#fff4dc")
        spots.append((x, y + 5, 130, 160, frame("#6b5b52", "#463f3c") + tag, glow + frame(LAMP, colour[i]) + films[i](x, y - 10) + tag, x, y + 62))
    return 560, 680, back, spots, ""


def phones(n):
    """Eight old telephones on one exchange. The one you have read is ringing, and its line is live."""
    if n != 8:
        raise SystemExit("the exchange has eight telephones")
    back, spots = circle(280, 300, 280, "#1b6679"), []
    for r in range(3):
        back += rect(-1600, 196 + r * 206, 3760, 13, WOOD2) + rect(-1600, 209 + r * 206, 3760, 5, "#0a3441")
        back += path(f"M-1600 {34 + r * 206}H2160", s="#0a3441", w=4)
    for i in range(n):
        r, c = (0, i) if i < 3 else (1, i - 3) if i < 5 else (2, i - 5)
        count = (3, 2, 3)[r]
        x, y = 280 + (c - (count - 1) / 2) * (180 if count == 3 else 220), 196 + r * 206

        def phone(body, dark, dial, lift, line):
            top = y - 82 - lift
            holes = "".join(circle(x + dx, y - 38 + dy, 3, dark) for dx, dy in ((0, -18), (13, -13), (18, 0), (-13, -13), (-18, 0), (-13, 13), (13, 13)))
            return (path(f"M{x} {y - 162}V{top - 8}", s=line, w=4) + circle(x, y - 162, 6, line)
                    + path(f"M{x - 56} {y - 6}Q{x - 54} {y - 54} {x - 30} {y - 68}H{x + 30}Q{x + 54} {y - 54} {x + 56} {y - 6}z", body) + rect(x - 60, y - 11, 120, 11, dark, 5)
                    + rect(x - 27, y - 80, 9, 14, dark) + rect(x + 18, y - 80, 9, 14, dark)
                    + path(f"M{x - 60} {top + 10}q-3-28 24-28h72q27 0 24 28-1 5-9 5h-15q-7 0-8-7-1-6-7-6h-42q-6 0-7 6-1 7-8 7h-15q-8 0-9-5z", dark)
                    + circle(x, y - 38, 26, dial) + holes)
        f, d = [(RED, "#7a1c1a"), (MINT, "#2f6f5c"), (ORANGE, "#8f4a18"), (CREAM, "#8a5230"), (LAMP, "#9a5b1c"), (MINT, "#2f6f5c"), (RED, "#7a1c1a"), (ORANGE, "#8f4a18")][i]
        rings = path(f"M{x - 68} {y - 96}q-9 9-7 22M{x - 80} {y - 104}q-14 14-11 34M{x + 68} {y - 96}q9 9 7 22M{x + 80} {y - 104}q14 14 11 34", s=LAMP, w=4)
        tag = circle(x, y - 38, 15, "#fff4dc")
        spots.append((x, y - 70, 160, 172, phone("#3c6f7d", "#234f5c", "#6f9ca8", 0, "#4f8797") + tag, phone(f, d, "#fff4dc", 12, LAMP) + rings + tag, x, y - 30))
    return 560, 670, back, spots, ""


def umbrellas(n):
    """A rainy evening. Under an umbrella you have read, somebody stays dry."""
    if n != 6:
        raise SystemExit("the street has six umbrellas")
    back = circle(280, 300, 280, "#8f3449") + "".join(path(f"M{(i * 97) % 640 - 40} {(i * 61) % 560}l-7 20", s="#d99aa8", w=3) for i in range(46))
    spots = []
    for r in range(3):
        back += rect(-1600, 206 + r * 206, 3760, 8, "#c46a7f") + rect(-1600, 214 + r * 206, 3760, 24 if r < 2 else 400, "#4d121f")
    for i in range(n):
        r, c = divmod(i, 2)
        x, y = 156 + c * 248, 206 + r * 206
        f = [LAMP, MINT, ORANGE, CREAM, LAMP, MINT][i]
        closed = path(f"M{x} {y - 124}V{y - 10}q0 10-10 8", s="#d9b0b8", w=5) + path(f"M{x} {y - 134}L{x + 17} {y - 50}Q{x} {y - 40} {x - 17} {y - 50}z", "#a8596a")
        top = y - 104
        canopy = path(f"M{x - 86} {top}A86 66 0 0 1 {x + 86} {top}q-14-13-28.7 0-14-13-28.7 0-14-13-28.6 0-14-13-28.6 0-14-13-28.7 0-14-13-28.7 0z", f) + path(f"M{x} {top - 66}v-9", s=DARK, w=5)
        people = path(f"M{x} {top - 8}V{y - 38}", s=DARK, w=5) + person(x - 24, y + 1, 84, [TEAL, RED, TEAL, LEAF, RED, ORANGE][i], SKIN[i % 6]) + person(x + 27, y + 1, 70, [CREAM, ORANGE, LEAF, TEAL, CREAM, TEAL][i], SKIN[(i + 3) % 6])
        tag = circle(x, y + 18, 14, "#fff4dc")
        spots.append((x, y - 78, 184, 182, closed + tag, people + canopy + tag, x, y + 26))
    return 560, 670, back, spots, ""


def drawers(n):
    """A card cabinet. A drawer you have read stands open, full of cards."""
    back = circle(280, 300, 280, "#54806a") + ground(642, "#26402f", "#7fa68d")
    rows = -(-n // 2)
    back += rect(52, 40, 456, 606, WOOD2, 10) + rect(66, 54, 428, 578, WOOD, 6) + rect(40, 26, 480, 20, "#a9693f", 6)
    back += rect(84, 646, 40, 18, WOOD) + rect(436, 646, 40, 18, WOOD)
    spots, h = [], 566 / rows
    for i in range(n):
        r, c = divmod(i, 2)
        x, y = 174 + c * 212, 60 + h * (r + .5)
        front = lambda f, e, dy, w: rect(x - w / 2, y - h / 2 + 5 + dy, w, h - 10, f, 6) + rect(x - w / 2 + 8, y - h / 2 + 13 + dy, w - 16, h - 26, e, 3)
        knob = lambda dy: rect(x + 34, y - 6 + dy, 42, 12, LAMP, 6)
        tag = lambda dy: rect(x - 74, y - 17 + dy, 54, 34, "#fff4dc", 4)
        off = front(WOOD2, "#7a4629", 0, 198) + knob(0) + tag(6)
        cards = "".join(rect(x - 84 + k * 7, y - h / 2 - 14 + (k * 5) % 9, 128 - k * 2, 44, [CREAM, MINT, TAN, LAMP, ORANGE][k], 4) for k in range(5))
        on = rect(x - 99, y - h / 2 + 5, 198, h - 10, "#2b140c", 6) + cards + front(ORANGE, "#eaa55a", 12, 208) + rect(x + 34, y + 6, 42, 12, CREAM, 6) + tag(6)
        spots.append((x, y, 204, h - 6, off, on, x - 47, y + 8))
        spots[-1] = spots[-1][:7] + (y + 14,)
    return 560, 690, back, spots, ""


def clouds(n):
    """Clouds over a small town. On a cloud you have read stands a house with its lights on."""
    if n != 8:
        raise SystemExit("the sky has eight clouds")
    back = circle(280, 300, 280, "#456699") + ground(636, "#1d2f4d", "#7393c4")
    back += "".join(circle((i * 137) % 700 - 70, (i * 89) % 420 + 10, 2.5, LAMP) for i in range(26))
    back += "".join(rect(20 + i * 66, 636 - h, 46, h, "#1d2f4d") + rect(32 + i * 66, 636 - h + 12, 9, 9, LAMP) for i, h in enumerate((44, 62, 38, 70, 48, 58, 40, 64)))
    spots = []
    for i in range(n):
        r, c = divmod(i, 2)
        x, y = (150 if r % 2 else 128) + c * 270, 104 + r * 134
        puff = lambda f, e: path(f"M{x - 76} {y + 30}a26 26 0 0 1 4-51 38 38 0 0 1 68-19 34 34 0 0 1 60 15 28 28 0 0 1 16 55z", e) + path(f"M{x - 76} {y + 24}a24 24 0 0 1 6-44 36 36 0 0 1 64-18 32 32 0 0 1 58 14 26 26 0 0 1 18 48z", f)
        wall = [CREAM, ORANGE, MINT, TAN][i % 4]
        home = (rect(x - 26, y - 84, 52, 60, wall) + path(f"M{x - 36} {y - 82}L{x} {y - 114}L{x + 36} {y - 82}z", RED) + rect(x - 18, y - 74, 14, 14, LAMP, 2) + rect(x + 4, y - 74, 14, 14, LAMP, 2)
                + rect(x - 6, y - 54, 12, 20, WOOD, 2) + rect(x + 14, y - 114, 8, 18, WOOD2))
        tag = circle(x, y + 2, 16, "#fff4dc")
        spots.append((x, y - 28, 184, 126, puff("#8fa6c9", "#6d86ae") + tag, f'<g transform="translate(0 15)">{home}</g>' + puff(CREAM, "#d7c39a") + tag, x, y + 10))
    return 560, 690, back, spots, ""


def houses(n):
    """A drawing board. A house you have read is no longer a plan: it is built."""
    if n != 10:
        raise SystemExit("the plan has ten houses")
    back = circle(280, 300, 280, "#8f4532")
    back += rect(22, 18, 516, 640, WOOD, 10) + rect(36, 32, 488, 612, "#2f4a75", 4)
    back += "".join(path(f"M36 {y}H524", s="#3d5b8b", w=1.5) for y in range(56, 640, 24)) + "".join(path(f"M{x} 32V644", s="#3d5b8b", w=1.5) for x in range(60, 520, 24))
    spots, tall = [], (58, 84, 66, 92, 70, 60, 88, 64, 94, 72)
    for i in range(n):
        r, c = (0, i) if i < 3 else (1, i - 3) if i < 5 else (2, i - 5) if i < 8 else (3, i - 8)
        count = (3, 2, 3, 2)[r]
        x, y, h = 280 + (c - (count - 1) / 2) * 158, 180 + r * 148, tall[i]
        roof = [f"M{x - 50} {y - h}L{x} {y - h - 34}L{x + 50} {y - h}z", f"M{x - 46} {y - h}V{y - h - 14}H{x + 46}V{y - h}z", f"M{x - 48} {y - h}Q{x} {y - h - 52} {x + 48} {y - h}z"][i % 3]
        holes = [(a, b) for b in range(int(y - h + 12), int(y - 38), 24) for a in (-30, 14)]
        line = "#cfe0f5"
        off = (path(f"M{x - 40} {y}V{y - h}H{x + 40}V{y}z", s=line, w=2.5) + path(roof, s=line, w=2.5) + "".join(path(f"M{x + a} {b}h16v14h-16z", s=line, w=2) for a, b in holes)
               + path(f"M{x - 56} {y}H{x + 56}", s=line, w=2.5) + circle(x, y - 17, 14, "#fff4dc"))
        wall, top = [(CREAM, RED), (ORANGE, TEAL), (MINT, WOOD2), (TAN, LEAF)][i % 4]
        on = (rect(x - 40, y - h, 80, h, wall) + path(roof, top) + "".join(rect(x + a, b, 16, 14, LAMP, 2) + path(f"M{x + a + 8} {b}v14", s=WOOD, w=2) for a, b in holes)
              + rect(x - 60, y, 120, 7, LEAF, 3) + circle(x, y - 17, 14, "#fff4dc"))
        spots.append((x, y - 50, 132, 144, off, on, x, y - 9))
    return 560, 680, back, spots, ""


def quilt(n):
    """A quilt on a line. A patch you have read gets its pattern."""
    if n != 9:
        raise SystemExit("the quilt has nine patches")
    back = circle(280, 310, 280, "#8a3d6b") + path("M-1600 44Q280 78 2160 44", s="#e0a9c6", w=5) + ground(640, "#481735", "#b06a93")
    back += rect(44, 62, 472, 536, TAN, 8) + rect(52, 70, 456, 520, "#b06a93", 4)
    back += "".join(rect(x, 44, 12, 34, WOOD2, 3) for x in (90, 274, 458))
    s, spots = 142, []
    sew = [lambda x, y: "".join(path(f"M{x} {y}L{x + a * 62} {y + b * 62}L{x + c * 62} {y + d * 62}z", f) for a, b, c, d, f in ((-1, -1, 0, -1, RED), (1, -1, 1, 0, TEAL), (1, 1, 0, 1, RED), (-1, 1, -1, 0, TEAL))),
           lambda x, y: "".join(rect(x - 62 + 31 * i, y - 62 + 31 * j, 31, 31, TEAL) for i in range(4) for j in range(4) if (i + j) % 2),
           lambda x, y: "".join(circle(x, y, r, f) for r, f in ((58, RED), (44, CREAM), (32, ORANGE))),
           lambda x, y: path(f"M{x} {y - 60}L{x + 60} {y}L{x} {y + 60}L{x - 60} {y}z", LEAF) + path(f"M{x} {y - 38}L{x + 38} {y}L{x} {y + 38}L{x - 38} {y}z", LAMP),
           lambda x, y: "".join(path(f"M{x} {y}L{x - 17} {y - 26}L{x} {y - 60}L{x + 17} {y - 26}z", RED if a % 90 else TEAL).replace("<path", f'<path transform="rotate({a} {x} {y})"') for a in range(0, 360, 45)),
           lambda x, y: "".join(path(f"M{x - 62} {y - 44 + 30 * k}l31-14 31 14 31-14 31 14", s=[RED, ORANGE, TEAL, LEAF][k], w=9) for k in range(4)),
           lambda x, y: "".join(circle(x + a, y + b, 22, f) for a, b, f in ((-34, -34, ORANGE), (34, -34, TEAL), (-34, 34, TEAL), (34, 34, ORANGE))),
           lambda x, y: "".join(rect(x - r, y - r, 2 * r, 2 * r, f) for r, f in ((58, TEAL), (46, CREAM), (34, RED), (24, CREAM))),
           lambda x, y: "".join(circle(x, y - 34, 19, RED).replace("<circle", f'<circle transform="rotate({a} {x} {y})"') for a in range(0, 360, 60))]
    for i in range(n):
        r, c = divmod(i, 3)
        x, y = 280 + (c - 1) * 148, 162 + r * 168
        patch = lambda f, e: rect(x - s / 2, y - 80, s, 160, f, 3) + f'<rect x="{x - s / 2 + 5:g}" y="{y - 75}" width="{s - 10}" height="150" rx="2" fill="none" stroke="{e}" stroke-width="2" stroke-dasharray="7 6"/>'
        tag = circle(x, y, 16, "#fff4dc")
        spots.append((x, y, s, 160, patch("#7f3b63", "#b06a93") + tag, patch(CREAM, ORANGE) + sew[i](x, y) + tag, x, y + 8))
    return 560, 690, back, spots, ""


def gauges(n):
    """The dials of a coffee machine. A dial you have read has its needle in the green."""
    if n != 8:
        raise SystemExit("the machine has eight dials")
    from math import cos, sin, pi
    back = circle(280, 300, 280, "#94691d") + ground(646, "#4d3406", "#b8903f")
    back += rect(60, 40, 440, 606, RED, 26) + rect(60, 40, 440, 34, "#d0514c", 17) + rect(84, 600, 392, 18, "#7a1c1a", 6) + rect(44, 646, 60, 16, DARK, 4) + rect(456, 646, 60, 16, DARK, 4)
    back += path("M200 40V8h160v32", s="#a9693f", w=9) + "".join(circle(x, 12, 6, LAMP) for x in (236, 280, 324))
    at = lambda x, y, r, a: f"{x + r * cos(a * pi / 180):.1f} {y - r * sin(a * pi / 180):.1f}"
    spots = []
    for i in range(n):
        r, c = divmod(i, 2)
        x, y = 172 + c * 216, 142 + r * 126
        arc = lambda a, b, f: path(f"M{at(x, y, 40, a)}A40 40 0 0 1 {at(x, y, 40, b)}", s=f, w=9)
        def dial(face, rim, a, lit):
            return (circle(x, y, 60, rim) + circle(x, y, 53, face) + arc(200, 130, "#b32d2a" if lit else "#a98a63") + arc(118, 62, ORANGE if lit else "#a98a63") + arc(50, -20, LEAF if lit else "#a98a63")
                    + path(f"M{x} {y}L{at(x, y, 36, a)}", s=DARK, w=6) + circle(x, y, 6, DARK) + circle(x, y + 27, 14, "#fff4dc"))
        spots.append((x, y, 124, 122, dial("#d8bd8b", "#8a5230", 200, False), circle(x, y, 68, LAMP) + dial(CREAM, "#e9c06a", 14 + i % 3 * 6, True), x, y + 35))
    return 560, 690, back, spots, ""


def keys(n):
    """An old typewriter. A key you have read has printed its word on the page."""
    if n != 8:
        raise SystemExit("the typewriter has eight keys")
    back = circle(280, 300, 280, "#63568f") + ground(650, "#2f2849", "#8d80b8")
    back += rect(112, 6, 336, 252, "#fff4dc", 4) + rect(66, 246, 428, 34, DARK, 17) + circle(58, 263, 20, WOOD2) + circle(502, 263, 20, WOOD2)
    back += path("M92 280H468L520 650H40z", TEAL) + path("M92 280H468L472 306H88z", "#2f7f7c") + rect(180, 604, 200, 24, CREAM, 12)
    spots = []
    words = (92, 120, 74, 104, 112, 82, 126, 96)
    for i in range(n):
        r, c = divmod(i, 4)
        x, y = 280 + (c - 1.5) * (98 + r * 8), 372 + r * 130
        px, py = 140 + (i % 2) * 150, 40 + (i // 2) * 54
        key = lambda rim, face, d: circle(x, y + 8, 42, "#123f40") + circle(x, y + d, 42, rim) + circle(x, y + d, 34, face)
        ink = [RED, TEAL, LEAF, ORANGE, "#4a3f6e", WOOD2, TEAL, RED][i]
        word = rect(px, py, words[i], 14, ink, 7) + rect(px, py + 23, words[i] * .62, 8, TAN, 4)
        spots.append((x, y, 92, 104, key("#7d9c98", "#456f6c", 0), key(LAMP, "#fff4dc", 6) + word, x, y + 11, DARK))
    # Numbers on unread keys sit on a dark face, so give each one a light plate.
    spots = [(*s[:4], s[4] + circle(s[0], s[1], 20, "#fff4dc"), *s[5:]) for s in spots]
    return 560, 690, back, spots, ""


# name: (drawing, what one object is called, what several are called, what happens to it)
SCENES = {
    "stairs": (stairs, "step", "steps", "someone joins you on its step"),
    "jars": (jars, "jar", "jars", "its jar fills up"),
    "lanterns": (lanterns, "lantern", "lanterns", "its lantern lights up"),
    "road": (road, "sign", "signs", "its sign raises a flag"),
    "bubbles": (bubbles, "speech bubble", "speech bubbles", "its speech bubble gets a heart"),
    "pots": (pots, "pot", "pots", "its pot grows a plant"),
    "river": (river, "boat", "boats", "its boat raises a sail"),
    "puzzle": (puzzle, "piece", "pieces", "its piece shows part of the picture"),
    "band": (band, "instrument", "instruments", "a musician joins the band"),
    "market": (market, "stall", "stalls", "its stall opens"),
    "train": (train, "carriage", "carriages", "its carriage lights up"),
    "balloons": (balloons, "balloon", "balloons", "its balloon takes someone up"),
    "hammocks": (hammocks, "hammock", "hammocks", "someone rests in its hammock"),
    "meeting": (meeting, "chair", "chairs", "someone speaks up from its chair"),
    "screens": (screens, "screen", "screens", "its screen comes on"),
    "rockets": (rockets, "rocket", "rockets", "its rocket takes off"),
    "toolwall": (toolwall, "tool", "tools", "its tool is back on its hook"),
    "feathers": (feathers, "feather", "feathers", "its feather burns bright again"),
    "carousel": (carousel, "unicorn", "unicorns", "its unicorn gets its colours"),
    "tower": (tower, "window", "windows", "its window lights up"),
    "chart": (chart, "bar", "bars", "its bar gets its colour"),
    "kites": (kites, "kite", "kites", "its kite catches the wind"),
    "tents": (tents, "tent", "tents", "its tent lights up"),
    "lighthouses": (lighthouses, "lighthouse", "lighthouses", "its lighthouse shines"),
    "tables": (tables, "table", "tables", "two people sit down at its table"),
    "postcards": (postcards, "postcard", "postcards", "its postcard gets a picture"),
    "rowers": (rowers, "seat", "seats", "a rower takes its seat"),
    "backpacks": (backpacks, "backpack", "backpacks", "its backpack is packed"),
    "nests": (nests, "nest", "nests", "a young bird leaves its nest"),
    "board": (board, "square", "squares", "its square turns gold"),
    "blocks": (blocks, "block", "blocks", "its block is laid"),
    "bicycles": (bicycles, "bicycle", "bicycles", "someone rides its bicycle"),
    "windmills": (windmills, "windmill", "windmills", "its windmill catches the wind"),
    "posters": (posters, "poster", "posters", "its poster lights up"),
    "phones": (phones, "telephone", "telephones", "its telephone rings"),
    "drawers": (drawers, "drawer", "drawers", "its drawer opens"),
    "clouds": (clouds, "cloud", "clouds", "its cloud gets a house"),
    "houses": (houses, "house", "houses", "its house is built"),
    "quilt": (quilt, "patch", "patches", "its patch gets a pattern"),
    "gauges": (gauges, "dial", "dials", "its needle moves into the green"),
    "keys": (keys, "key", "keys", "its key prints a word"),
    "umbrellas": (umbrellas, "umbrella", "umbrellas", "its umbrella opens"),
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
