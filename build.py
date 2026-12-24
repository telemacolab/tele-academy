#!/usr/bin/env python3
"""Build the Tele Academy site: notes/ + theme/ -> site/. Standard library only.

    python3 build.py

notes/ is the source and is never modified. A book is any folder in notes/ with
a book.json. Each edit to a note page must match exactly once, so a page that
does not follow the shared structure stops the build instead of shipping half-styled.
"""
import json, re, shutil
from html import escape
from pathlib import Path

import scenes

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "site"

# Where the front page tree has its windows, one per book in shelf order (SVG units).
WINDOWS = [(270, -44), (370, -44), (120, 42), (220, 42), (320, 46), (420, 42), (520, 42), (70, 138), (170, 138), (270, 142),
           (370, 142), (470, 138), (570, 138), (118, 234), (320, 238), (522, 234), (170, -48), (470, -48), (220, -140), (320, -144),
           (420, -140), (320, -240)]
# The canopy behind them: circles in shade and in light.
SHADE = [(320, -186, 124), (214, -120, 112), (426, -120, 112), (140, -14, 112), (500, -14, 112), (105, 146, 103), (535, 146, 103), (320, 110, 190),
         (320, -40, 150), (128, 262, 88), (512, 262, 88)]
LIGHT = [(312, -200, 104), (204, -132, 92), (420, -128, 92), (130, -22, 96), (494, -22, 92), (94, 134, 86), (532, 134, 86), (312, -40, 130), (312, 110, 140),
         (122, 254, 68), (508, 254, 68)]


def sub1(pattern, repl, text, what, flags=0, optional=False):
    text, n = re.subn(pattern, lambda _: repl, text, flags=flags)
    if n != 1 and not (optional and n == 0):
        raise SystemExit(f"{what}: expected 1 match, found {n}")
    return text


def page(title, body, up, desc):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<meta name="claude:search" content="{escape(desc)}">
<link rel="stylesheet" href="{up}assets/theme.css">
<link rel="stylesheet" href="{up}assets/site.css">
</head>
<body>
{body}
<div class="ta-floor"></div>
<footer class="ta-foot">
  <p>A companion for rereading. The notes are paraphrased and sit beside the book, not in place of it.</p>
  <p>They were written from memory, so check a copy before you quote one.</p>
</footer>
<script src="{up}assets/site.js"></script>
</body>
</html>
"""


def cover(book, attrs):
    c = book["cover"]
    size = {1: 40, 2: 40, 3: 34, 4: 28}.get(len(c["mark"]), 24)  # of the cover's width, so short marks can be large
    return (f'<a class="cover {c["colour"]}"{attrs}><b aria-hidden="true" style="font-size:{size}cqw">{escape(c["mark"])}</b>{book["art"]}'
            f'<span>{escape(c["text"])}</span></a>')


def tree(books):
    """The front page: each window is a book. It lights once a note is read, and its ring shows how far you are."""
    windows = ""
    if len(books) > len(WINDOWS):
        print(f"note: the tree has {len(WINDOWS)} windows and there are {len(books)} books")
    for b, (x, y) in zip(books, WINDOWS):
        mark, label = b["cover"]["mark"], escape(b["title"])
        size = {1: 34, 2: 34, 3: 24, 4: 20}.get(len(mark), 18)
        windows += (f'<a href="books/{b["slug"]}.html" data-shelf="{b["slug"]}" data-total="{len(b["chapters"] or b["notes"])}" data-label="{label}" aria-label="{label}"><title>{label}</title>'
                    f'<circle class="halo" cx="{x}" cy="{y}" r="58"/><circle class="frame" cx="{x}" cy="{y}" r="46"/>'
                    f'<circle class="ring" cx="{x}" cy="{y}" r="42" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 {x} {y})"/>'
                    f'<circle class="pane {b["cover"]["colour"]}" cx="{x}" cy="{y}" r="37"/>'
                    f'<text x="{x}" y="{y + size * .36:g}" text-anchor="middle" font-size="{size}">{escape(mark)}</text></a>\n')
    canopy = lambda circles: "".join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in circles)
    shine = "".join(f'<path d="M{x - r * .91:.0f} {y - r * .42:.0f}A{r} {r} 0 0 1 {x + r * .09:.0f} {y - r:.0f}A{r * 1.25:.0f} {r * 1.25:.0f} 0 0 0 {x - r * .91:.0f} {y - r * .42:.0f}z"/>' for x, y, r in LIGHT[:7])
    spines, colours = "", ["#b32d2a", "#1f5f5e", "#fbeccb", "#d98a3a", "#6b8f4e", "#7a2c3c"]
    for row, base in enumerate((516, 548)):
        x, i = 268, row * 2
        while x < 366:
            w, h = 7 + (i * 5) % 6, 17 + (i * 7) % 8
            spines += f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{colours[i % 6]}"/>'
            x, i = x + w + 1, i + 1
        spines += f'<path d="M262 {base}h116v4h-116z" fill="#5b3320"/>'
    return f"""<svg class="tree" viewBox="0 -322 640 994" role="group" aria-label="The library tree. Each window opens a book.">
<ellipse cx="320" cy="628" rx="300" ry="30" fill="#174a4d"/>
<path d="M36 620c30-32 120-46 284-46s254 14 284 46c-40 18-150 24-284 24S76 638 36 620z" fill="#5f8a4c"/>
<path d="M36 620c40 18 150 24 284 24s244-6 284-24c-14 26-130 42-284 42S50 646 36 620z" fill="#6b3d25"/>
<g fill="#2c6350">{canopy(SHADE)}</g>
<g fill="#40805a">{canopy(LIGHT)}</g>
<g fill="#649c5e">{shine}</g>
<path d="M150 610c56-18 82-56 86-124 4-58-8-96-46-126-20-16-44-24-66-28 38-4 72 2 98 20 14 10 26 22 34 36 2-40-6-74-28-104 30 14 48 38 58 68 6-34 14-62 34-84 20 22 28 50 34 84 10-30 28-54 58-68-22 30-30 64-28 104 8-14 20-26 34-36 26-18 60-24 98-20-22 4-46 12-66 28-38 30-50 68-46 126 4 68 30 106 86 124-48 14-96 16-170 16s-122-2-170-16z" fill="#8a5230"/>
<path d="M490 610c-56-18-82-56-86-124-4-58 8-96 46-126 20-16 44-24 66-28-38-4-72 2-98 20-14 10-26 22-34 36-2-40 6-74 28-104-18 12-30 26-40 46 4 70-4 160 0 210 4 40 26 70 58 84 22 0 42-6 60-14z" fill="#6b3d25"/>
<path d="M190 604c40-22 62-60 64-118M276 340c8 30 8 60 4 92M214 370c18 18 28 44 30 70" fill="none" stroke="#a9693f" stroke-width="5" stroke-linecap="round"/>
<path d="M250 622V516a70 62 0 0 1 140 0v106z" fill="#4a2818"/>
<path d="M260 618V518a60 52 0 0 1 120 0v100z" fill="#ffd57c"/>
<path d="M320 466v12" stroke="#4a2818" stroke-width="3"/><path d="M306 488a14 12 0 0 1 28 0z" fill="#b32d2a"/>
{spines}
<path d="M268 618v-6c0-16 8-26 18-26h2v32zM352 618v-32h2c10 0 18 10 18 26v6z" fill="#b32d2a"/>
<path d="M296 592h48v5h-48zM317 597h6v18h-6zM308 614h24v4h-24z" fill="#5b3320"/>
<path d="M312 582h13v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3zM325 584h4v5h-4" fill="#1f5f5e"/>
<path d="M250 622l-26 14h192l-26-14z" fill="#ffd57c" opacity=".55"/>
{windows}</svg>"""


CUP = """<svg class="cup" viewBox="0 0 128 130" aria-hidden="true">
<path d="M48 42c-10-12 8-18 0-32M70 42c-10-12 8-18 0-32" fill="none" stroke="#dcbf98" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path d="M92 66h12a14 14 0 0 1 0 28H92" fill="none" stroke="#fbeccb" stroke-width="9"/>
<path d="M18 56h80v30a28 28 0 0 1-28 28H46a28 28 0 0 1-28-28z" fill="#fbeccb"/>
<path d="M76 56h22v30a28 28 0 0 1-28 28h-8c12-6 14-30 14-58z" fill="#e3c591"/>
<path d="M18 68h80v9H18z" fill="#1f5f5e"/><path d="M4 116h108c-4 10-14 14-24 14H28c-10 0-20-4-24-14z" fill="#d98a3a"/></svg>"""


def library(books):
    n = len(books)
    idle = f"{n} windows, one for each book. Open one and look around."
    slots = [cover(x, f' href="books/{x["slug"]}.html" aria-label="{escape(x["title"])} by {escape(x["author"])}"') for x in books]
    # Four to a shelf (two on a phone). Gaps stand in for books to come, and the cup ends the last shelf.
    slots += ['<div class="gap" aria-hidden="true"><i style="height:88%"></i><i style="height:74%"></i><i style="height:94%"></i></div>'] * (-(len(slots) + 1) % 4) + [CUP]
    covers = "".join(f'<div class="slot">{s}</div>' for s in slots)
    about = "\n    ".join(
        f'<div><h3><a href="books/{x["slug"]}.html">{escape(x["title"])}</a></h3><p>{escape(x["author"])}. {escape(x["edition"])}. '
        + (f'{len(x["chapters"])} {x.get("unit", "chapters")}, {"each" if len(x["notes"]) == len(x["chapters"]) else len(x["notes"])} with an interactive note.' if x["chapters"] else f'{len(x["notes"])} interactive notes, in order.')
        + '</p></div>' for x in books)
    return page("Tele Academy", f"""<main>
<section class="sky">
  <div class="lake"></div>
  <div class="hero wrap">
    <div class="say">
      <h1>Tele Academy</h1>
      <p>A library in a tree, with the coffee on. Pull up a chair and go back through a book.</p>
      <a class="ta-btn" href="#shelf">See the books</a>
      <p class="lit" data-books="{idle}">{idle}</p>
    </div>
    {tree(books)}
  </div>
</section>
<section class="shelf band" id="shelf"><div class="wrap">
  <h2>On the shelf</h2>
  <div class="row">{covers}</div>
  <div class="under">
    {about}
  </div>
</div></section>
</main>""", "", "A personal reading library drawn as a retro coffee house inside a giant tree at dusk. Each round window opens a book of interactive study notes and lights up once started. Below is a wooden bookshelf. Also called a reading log or book notes library.")


def picture(b, x, up, alt=""):
    """The note's own drawing, if the book has art/NN.svg for it."""
    name = f"{x['number']:02d}.svg"
    if not (ROOT / "notes" / b["slug"] / "art" / name).exists():
        return ""
    return f'<img class="ta-art" src="{up}art/{b["slug"]}/{name}" width="480" height="240" loading="lazy" alt="{escape(alt)}">'


def book_page(b):
    unit = b.get("unit", "chapters")
    titles = b["chapters"] or [x["title"] for x in b["notes"]]
    n, total = len(b["notes"]), len(titles)
    by_number = {x["number"]: x for x in b["notes"]}
    href = lambda x: f'../notes/{b["slug"]}/{x["file"]}'
    link = f'<a class="out" href="{escape(b["link"]["url"])}">{escape(b["link"]["text"])}</a>'
    start = f'<a class="ta-btn" data-next="{b["slug"]}" href="{href(b["notes"][0])}">Start with {unit[:-1]} {b["notes"][0]["number"]}</a>' if n else ""
    facts = "".join(f"<div><dt>{escape(k)}</dt><dd>{escape(v)}</dd></div>" for k, v in b["details"].items())
    one, many, change = scenes.SCENES[b["scene"]][1:]
    home = scenes.draw(b["scene"], [(i, escape(f"{i}. {t}"), href(by_number[i]) if i in by_number else None, f'{b["slug"]}#{i}') for i, t in enumerate(titles, 1)], escape(b["title"]))
    idle = f"{total} {many}, one for each {unit[:-1]}. Finish a note and {change}."
    rows = ""
    for i, t in enumerate(titles, 1):
        x = by_number.get(i)
        rows += (f'<li data-note="{b["slug"]}#{i}"><a href="{href(x)}"><b>{i}</b><div><strong>{escape(t)}</strong>'
                 f'<span>{escape(x["summary"])}</span><em></em></div>{picture(b, x, "../")}</a></li>\n' if x
                 else f'<li class="soon"><div class="ch"><b>{i}</b><strong>{escape(t)}</strong></div></li>\n')
    return page(b["title"], f"""<main>
<section class="sky scene {b['cover']['colour']}">
  <nav class="ta-bar" aria-label="Site"><a href="../index.html">Tele Academy</a></nav>
  <div style="padding:0 18px"><div class="book wrap">
    <div class="say">
      <h1>{escape(b['title'])}</h1>
      {'<p>' + escape(b['subtitle']) + '</p>' if b.get('subtitle') else ''}
      <p>{escape(b['author'])}. {escape(b['edition'])}.</p>
      <div class="go">{start}{link}</div>
      <p class="lit" data-count="{b['slug']}" data-total="{total}" data-none="{idle}" data-some="{unit} read." data-all="All {total} {unit} read.">{idle}</p>
    </div>
    {home}
  </div></div>
</section>
<section class="facts"><dl class="wrap">{facts}</dl></section>
<section class="menu band ta-paper"><div class="wrap">
  <h2>In the book</h2>
  <p>{total} {unit}, {'each with a note' if n == total else f'{n} with a note so far'}.</p>
  <ol>
{rows}
  </ol>
</div></section>
</main>""", "../", f"The home screen of one book: a drawing with {total} {many}, each opening an interactive study note and changing once it is read, above the full list of {unit}.")


def note_page(b, i):
    x = b["notes"][i]
    src = (ROOT / "notes" / b["slug"] / x["file"]).read_text(encoding="utf-8")
    where = x["file"]
    back = f"All {b.get('unit', 'chapters')}" if b["chapters"] else f"All {len(b['notes'])} notes"
    # Hosting leftovers from the platform the notes were first written on.
    src = sub1(r'<meta name="claude:search"[^>]*>\n', "", src, f"{where} search tag", optional=True)
    src = sub1(r'<script type="module">const h=self\.claude\?\.hot.*?</script>\n?|  window\.claude\?\.hot\?\.snapshot\([^\n]*\n  window\.claude\?\.hot\?\.ready[^\n]*\n', "__HOT__", src, f"{where} hot script", re.S, optional=True)
    src = src.replace("__HOT__", "" if "window.claude" not in (ROOT / "notes" / b["slug"] / x["file"]).read_text(encoding="utf-8") else "  start({});\n")
    src = sub1(r'(<link rel="preconnect"[^>]*>\n){2}<link href="https://fonts\.googleapis[^>]*>\n', '<link rel="stylesheet" href="../../assets/theme.css">\n', src, f"{where} fonts")
    # Swap the page's base style block for the shared one, keeping only its own variables (--e, --l and so on).
    block = re.search(r"<style>.*?</style>", src, re.S)[0]
    own = re.search(r"system-ui,sans-serif;?([^}]*)\}", block)[1].strip()
    keep = f"<style>:root{{{own}}}</style>\n" if own else ""
    src = src.replace(block, keep + '<link rel="stylesheet" href="../../assets/note.css">', 1)
    src = sub1(r"<body>\n", f'<body>\n<nav class="ta-bar" aria-label="Site"><a href="../../index.html">Tele Academy</a><a href="../../books/{b["slug"]}.html">{back}</a></nav>\n', src, f"{where} body")
    art = picture(b, x, "../../", x.get("picture", ""))
    if art:
        src = sub1(r"<header>\n", art + "\n<header>\n", src, f"{where} picture")
    turn = ""
    if i:
        p = b["notes"][i - 1]
        turn += f'<a rel="prev" href="{p["file"]}"><span>Previous</span>{escape(p["title"])}</a>'
    if i + 1 < len(b["notes"]):
        p = b["notes"][i + 1]
        turn += f'<a rel="next" href="{p["file"]}"><span>Next</span>{escape(p["title"])}</a>'
    else:
        turn += f'<a href="../../books/{b["slug"]}.html"><span>{"That was the last one" if i else "Done for now"}</span>Back to the book</a>'
    end = f"""<div class="ta-end">
  <div class="ta-stamp"><button class="ta-btn" id="ta-stamp" type="button" data-book="{b['slug']}" data-n="{x['number']}" data-change="{scenes.SCENES[b['scene']][3]}">Mark as read</button><p id="ta-stamped" aria-live="polite"></p></div>
  <nav class="ta-turn" aria-label="Notes">{turn}</nav>
</div>
<div class="ta-floor"></div>
"""
    src = sub1(r"</main>\n", "</main>\n" + end, src, f"{where} main")
    return sub1(r"</body>", '<script src="../../assets/site.js"></script>\n</body>', src, f"{where} end")


def main():
    books = []
    for f in sorted((ROOT / "notes").glob("*/book.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        books.append({**d["book"], "notes": d["notes"], "chapters": d.get("chapters", []), "slug": f.parent.name,
                      "art": (f.parent / "art.svg").read_text(encoding="utf-8").strip()})
    books.sort(key=lambda b: b.get("shelf", 99))  # left to right on the shelf
    if not books:
        raise SystemExit("no books found in notes/")
    pages = {"index.html": library(books)}
    for b in books:
        pages[f"books/{b['slug']}.html"] = book_page(b)
        for i, x in enumerate(b["notes"]):
            pages[f"notes/{b['slug']}/{x['file']}"] = note_page(b, i)
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / "theme", OUT / "assets")
    for b in books:
        art = ROOT / "notes" / b["slug"] / "art"
        if art.exists():
            shutil.copytree(art, OUT / "art" / b["slug"])
    for name, text in pages.items():
        (OUT / name).parent.mkdir(parents=True, exist_ok=True)
        (OUT / name).write_text(text, encoding="utf-8")
    print(f"built {len(pages)} pages in {OUT}")


if __name__ == "__main__":
    main()
