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

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "site"

# Where each window sits on the tree, in reading order (SVG units).
WINDOWS = [(236,92),(320,66),(404,92),(152,150),(236,164),(320,140),(404,164),(488,150),
           (92,226),(170,234),(250,240),(390,240),(470,234),(548,226),
           (138,306),(502,306),(320,216),(320,300),(278,366),(362,366),(320,424)]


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
    size = {1: 40, 2: 40, 3: 34}.get(len(c["mark"]), 28)  # of the cover's width, so short marks can be large
    return (f'<a class="cover {c["colour"]}"{attrs}><b aria-hidden="true" style="font-size:{size}cqw">{escape(c["mark"])}</b>{book["art"]}'
            f'<span>{escape(c["text"])}</span></a>')


def tree(book):
    windows = ""
    if len(book["notes"]) > len(WINDOWS):
        print(f"note: the tree has {len(WINDOWS)} windows; {book['title']} has more notes than that")
    for note, (x, y) in zip(book["notes"], WINDOWS):
        label = escape(f"{note['number']}. {note['title']}")
        windows += (f'<a href="notes/{book["slug"]}/{note["file"]}" data-note="{book["slug"]}#{note["number"]}" '
                    f'data-label="{label}" aria-label="{label}"><title>{label}</title>'
                    f'<circle class="hit" cx="{x}" cy="{y}" r="34"/><circle class="halo" cx="{x}" cy="{y}" r="31"/>'
                    f'<circle class="frame" cx="{x}" cy="{y}" r="21"/><circle class="pane" cx="{x}" cy="{y}" r="16"/>'
                    f'<path class="bars" d="M{x-16} {y}h32M{x} {y-16}v32"/></a>\n')
    spines, colours = "", ["#b32d2a", "#1f5f5e", "#fbeccb", "#d98a3a", "#6b8f4e", "#7a2c3c"]
    for row, base in enumerate((516, 548)):
        x, i = 268, row * 2
        while x < 366:
            w, h = 7 + (i * 5) % 6, 17 + (i * 7) % 8
            spines += f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{colours[i % 6]}"/>'
            x, i = x + w + 1, i + 1
        spines += f'<path d="M262 {base}h116v4h-116z" fill="#5b3320"/>'
    return f"""<svg class="tree" viewBox="0 0 640 680" role="group" aria-label="The library tree. Each window opens a note.">
<ellipse cx="320" cy="628" rx="300" ry="30" fill="#174a4d"/>
<path d="M36 620c30-32 120-46 284-46s254 14 284 46c-40 18-150 24-284 24S76 638 36 620z" fill="#5f8a4c"/>
<path d="M36 620c40 18 150 24 284 24s244-6 284-24c-14 26-130 42-284 42S50 646 36 620z" fill="#6b3d25"/>
<g fill="#2c6350">
<circle cx="110" cy="226" r="92"/><circle cx="530" cy="226" r="92"/><circle cx="196" cy="128" r="100"/>
<circle cx="444" cy="128" r="100"/><circle cx="320" cy="98" r="94"/><circle cx="150" cy="306" r="66"/><circle cx="490" cy="306" r="66"/><circle cx="320" cy="230" r="130"/>
</g>
<g fill="#40805a">
<circle cx="104" cy="208" r="74"/><circle cx="190" cy="114" r="82"/><circle cx="318" cy="82" r="78"/><circle cx="430" cy="118" r="78"/><circle cx="520" cy="212" r="72"/><circle cx="312" cy="190" r="86"/><circle cx="146" cy="292" r="50"/><circle cx="486" cy="294" r="50"/>
</g>
<g fill="#649c5e">
<path d="M46 178a74 74 0 0 1 96-34 80 80 0 0 0-96 34zM122 70a82 82 0 0 1 112-26 96 96 0 0 0-112 26zM262 30a78 78 0 0 1 104-10 100 100 0 0 0-104 10zM398 48a78 78 0 0 1 90 18 92 92 0 0 0-90-18zM492 146a72 72 0 0 1 84 24 88 88 0 0 0-84-24z"/>
</g>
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
    b = next(x for x in books if x["on_tree"])  # the tree shows the first book that has notes
    n = len(b["notes"])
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
      <a class="ta-btn" href="books/{b['slug']}.html">Open the notes</a>
      <p class="lit" data-count="{b['slug']}" data-total="{n}" data-none="{n} windows, one for each note on {escape(b['title'])}. Finish one and its window lights up." data-some="windows lit. Pick a dark one to read next." data-all="All {n} windows lit.">{n} windows, one for each note on {escape(b['title'])}. Finish one and its window lights up.</p>
    </div>
    {tree(b)}
  </div>
</section>
<section class="shelf band"><div class="wrap">
  <h2>On the shelf</h2>
  <div class="row">{covers}</div>
  <div class="under">
    {about}
  </div>
</div></section>
</main>""", "", "A personal reading library drawn as a retro coffee house inside a giant tree at dusk. Each round window opens an interactive study note and lights up once read. Below is a wooden bookshelf. Also called a reading log or book notes library.")


def picture(b, x, up, alt=""):
    """The note's own drawing, if the book has art/NN.svg for it."""
    name = f"{x['number']:02d}.svg"
    if not (ROOT / "notes" / b["slug"] / "art" / name).exists():
        return ""
    return f'<img class="ta-art" src="{up}art/{b["slug"]}/{name}" width="480" height="240" alt="{escape(alt)}">'


def book_page(b):
    n = len(b["notes"])
    link = f'<a class="{{}}" href="{escape(b["link"]["url"])}">{escape(b["link"]["text"])}</a>'
    facts = "".join(f"<div><dt>{escape(k)}</dt><dd>{escape(v)}</dd></div>" for k, v in b["details"].items())
    if not b["chapters"]:
        start = f'<a class="ta-btn" data-next="{b["slug"]}" href="../notes/{b["slug"]}/{b["notes"][0]["file"]}">Start with note {b["notes"][0]["number"]}</a>{link.format("out")}'
        head = (f'<h2>On the menu</h2>\n  <p data-count="{b["slug"]}" data-total="{n}" data-none="{n} notes, none read yet." '
                f'data-some="read." data-all="All {n} read.">{n} notes, none read yet.</p>')
        rows = "\n".join(
            f'<li data-note="{b["slug"]}#{x["number"]}"><a href="../notes/{b["slug"]}/{x["file"]}"><b>{x["number"]}</b>'
            f'<div><strong>{escape(x["title"])}</strong><span>{escape(x["summary"])}</span><em></em></div>{picture(b, x, "../")}</a></li>' for x in b["notes"])
        desc = f"A page for one book: its publication details and {n} interactive study notes in order, set like a coffee house menu. Notes already read are marked."
    else:
        # Notes are numbered by chapter. Chapters without a note yet are listed but not linked.
        start = link.format("out")
        if n:
            x = b["notes"][0]
            start = f'<a class="ta-btn" href="../notes/{b["slug"]}/{x["file"]}">Open the note on {escape(x["title"])}</a>' + start
        head = f"<h2>In the book</h2>\n  <p>{len(b['chapters'])} {b.get('unit', 'chapters')}, {'each with a note' if n == len(b['chapters']) else f'{n} with a note so far'}.</p>"
        by_number, rows = {x["number"]: x for x in b["notes"]}, ""
        for i, t in enumerate(b["chapters"], 1):
            x = by_number.get(i)
            rows += (f'<li data-note="{b["slug"]}#{i}"><a href="../notes/{b["slug"]}/{x["file"]}"><b>{i}</b><div><strong>{escape(t)}</strong>'
                     f'<span>{escape(x["summary"])}</span><em></em></div>{picture(b, x, "../")}</a></li>\n' if x
                     else f'<li class="soon"><div class="ch"><b>{i}</b><strong>{escape(t)}</strong>{picture(b, {"number": i}, "../")}</div></li>\n')
        desc = "A page for one book: its publication details and chapter list, set like a coffee house menu."
    return page(b["title"], f"""<main>
<section class="sky scene {b['cover']['colour']}">
  <nav class="ta-bar" aria-label="Site"><a href="../index.html">Tele Academy</a></nav>
  <div style="padding:0 18px"><div class="book wrap">
    <div class="say">
      <h1>{escape(b['title'])}</h1>
      {'<p>' + escape(b['subtitle']) + '</p>' if b.get('subtitle') else ''}
      <p>{escape(b['author'])}. {escape(b['edition'])}.</p>
      <div class="go">{start}</div>
    </div>
    {b['art']}
  </div></div>
</section>
<section class="facts"><dl class="wrap">{facts}</dl></section>
<section class="menu band ta-paper"><div class="wrap">
  {head}
  <ol>
{rows}
  </ol>
</div></section>
</main>""", "../", desc)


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
  <div class="ta-stamp"><button class="ta-btn" id="ta-stamp" type="button" data-book="{b['slug']}" data-n="{x['number']}"{" data-window" if b["on_tree"] else ""}>Mark as read</button><p id="ta-stamped" aria-live="polite"></p></div>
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
    books.sort(key=lambda b: b.get("shelf", 99))  # left to right on the shelf; the first book gets the tree
    if not books:
        raise SystemExit("no books found in notes/")
    first = next(b for b in books if b["notes"])
    for b in books:
        b["on_tree"] = b is first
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
