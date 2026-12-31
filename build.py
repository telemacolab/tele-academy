#!/usr/bin/env python3
"""Build the Tele Academy site: notes/ + theme/ -> site/. Standard library only.

    python3 build.py

notes/ is the source and is never modified. A book is any folder in notes/ with
a book.json. Each edit to a note page must match exactly once, so a page that
does not follow the shared structure stops the build instead of shipping half-styled.
"""
import hashlib, json, re, shutil
from datetime import date
from html import escape
from pathlib import Path

import guides, scenes
from trees import grow

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "site"


def sub1(pattern, repl, text, what, flags=0, optional=False):
    text, n = re.subn(pattern, lambda _: repl, text, flags=flags)
    if n != 1 and not (optional and n == 0):
        raise SystemExit(f"{what}: expected 1 match, found {n}")
    return text


FOOT = """  <p>A companion for rereading. The notes are paraphrased and sit beside the book, not in place of it.</p>
  <p>Most were written from memory. One marked as checked has been compared with the book. Look at a copy before you quote any of them.</p>"""


def page(title, body, up, desc, foot=FOOT):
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
{foot}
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


CUP = """<svg class="cup" viewBox="0 0 128 130" aria-hidden="true">
<path d="M48 42c-10-12 8-18 0-32M70 42c-10-12 8-18 0-32" fill="none" stroke="#dcbf98" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path d="M92 66h12a14 14 0 0 1 0 28H92" fill="none" stroke="#fbeccb" stroke-width="9"/>
<path d="M18 56h80v30a28 28 0 0 1-28 28H46a28 28 0 0 1-28-28z" fill="#fbeccb"/>
<path d="M76 56h22v30a28 28 0 0 1-28 28h-8c12-6 14-30 14-58z" fill="#e3c591"/>
<path d="M18 68h80v9H18z" fill="#1f5f5e"/><path d="M4 116h108c-4 10-14 14-24 14H28c-10 0-20-4-24-14z" fill="#d98a3a"/></svg>"""


def shelf(books, up=""):
    """Covers on planks, four to a shelf (two on a phone). Gaps stand in for books to come, and the cup ends the last shelf."""
    slots = [cover(x, f' href="{up}books/{x["slug"]}.html" aria-label="{escape(x["title"])} by {escape(x["author"])}"') for x in books]
    slots += ['<div class="gap" aria-hidden="true"><i style="height:88%"></i><i style="height:74%"></i><i style="height:94%"></i></div>'] * (-(len(slots) + 1) % 4) + [CUP]
    return '<div class="row">' + "".join(f'<div class="slot">{s}</div>' for s in slots) + "</div>"


def things(books, word="book"):
    """How many books, and how many guides of our own, in words."""
    own = sum(bool(b.get("guide")) for b in books)
    return " and ".join(count(n, w) for n, w in ((len(books) - own, "book"), (own, "guide")) if n)


def kind(b):
    return "guide" if b.get("guide") else "book"


def source(b, x):
    """The note as a page: written as HTML for a book, as Markdown for a guide."""
    if not b.get("guide"):
        return (ROOT / "notes" / b["slug"] / x["file"]).read_text(encoding="utf-8")
    f = ROOT / "notes" / b["slug"] / x["file"].replace(".html", ".md")
    text = f.read_text(encoding="utf-8")
    if not text.startswith(f"# {x['title']}\n"):
        raise SystemExit(f"{f.name}: its title is not the one in book.json")
    return guides.render(text, b["title"], x["number"], f.name)


def count(n, word):
    return f"{n} {word}" + ("" if n == 1 else "s")


GUIDE_FOOT = """  <p>A guide of our own, not notes on one book. An AI model wrote it in December 2026 from public documentation, which each chapter links to, and from general knowledge of the books named there.</p>
  <p>The owner has not checked it yet. Products change, so look at the current documentation before you decide anything important.</p>"""


SEARCH = """<form class="find" role="search" hidden>
      <label for="q">Search the books and notes</label>
      <input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Try burnout or replication">
    </form>"""


def home(fields, books):
    """The front page: a grove with one tree for each field, a search over every note, and all the books below."""
    grove = "".join(f"""<div class="plot">
      <a class="grow" href="fields/{f['slug']}.html" tabindex="-1" aria-hidden="true">{grow(f['tree'], f['books'])}</a>
      <div class="sign"><h2><a href="fields/{f['slug']}.html">{escape(f['name'])}</a></h2><p>{escape(f['line'])}</p><p>{things(f['books'])}, {count(sum(len(b['notes']) for b in f['books']), 'note')}.</p>
      <a class="first" href="books/{f['first']['slug']}.html">Start with <cite>{escape(f['first'].get('short', f['first']['title']))}</cite></a></div>
    </div>""" for f in fields)
    lists = "".join(f"""<div><h3><a href="fields/{f['slug']}.html">{escape(f['name'])}</a></h3><ul>""" + "".join(
        f'<li><a href="books/{b["slug"]}.html">{escape(b["title"])}</a><span>{escape(b["author"])}</span></li>' for b in f["books"]) + "</ul></div>" for f in fields)
    idle = f"{things(books)} with {sum(len(b['notes']) for b in books)} short notes, and something to try in each one."
    return page("Tele Academy", f"""<main>
<section class="sky front">
  <div class="wrap">
    <div class="say">
      <div><h1>Tele Academy</h1>
      <p>A grove of library trees, with the coffee on. What do you want to get better at?</p>
      <p class="lit" data-books="{idle}">{idle}</p></div>
      {SEARCH}
    </div>
    <div class="found ta-paper" id="found" hidden><p id="tally" role="status"></p><div id="hits"></div></div>
    <div class="grove"><div class="dusk"></div><div class="lake"></div>
    {grove}</div>
  </div>
</section>
<section class="shelf band" id="shelf"><div class="wrap">
  <h2>All the books and guides</h2>
  {shelf(books)}
  <div class="under by-field">{lists}</div>
</div></section>
</main>""", "", "A personal reading library drawn as a grove of trees on a lake at dusk, retro coffee house style. Each tree is a field, such as building software or leading teams, and opens the books in it. A search box looks through every interactive study note. Below is a wooden bookshelf with all the books.")


def field_page(f, fields):
    """One field: its tree, large, with a window for each book, and the books below."""
    books = f["books"]
    one = "guide" if all(b.get("guide") for b in books) else "book"
    idle = f"{count(len(books), 'window')}, one for each {one}. Open one and look around."
    about = "\n    ".join(
        f'<div><h3><a href="../books/{x["slug"]}.html">{escape(x["title"])}</a></h3><p>{escape(x["author"])}. {escape(x["edition"])}. '
        + (f'{len(x["chapters"])} {x.get("unit", "chapters")}, {"each" if len(x["notes"]) == len(x["chapters"]) else len(x["notes"])} with an interactive note.' if x["chapters"] else f'{len(x["notes"])} interactive notes, in order.')
        + '</p></div>' for x in books)
    others = "".join(f'<a href="{o["slug"]}.html"><b>{escape(o["name"])}</b><span>{things(o["books"])}</span></a>' for o in fields if o is not f)
    return page(f"{f['name']} | Tele Academy", f"""<main>
<section class="sky field">
  <div class="lake"></div>
  <nav class="ta-bar" aria-label="Site"><a href="../index.html">Tele Academy</a><a href="../index.html#q">Search</a></nav>
  <div class="hero wrap">
    <div class="say">
      <h1>{escape(f['name'])}</h1>
      <p>{escape(f['line'])}</p>
      <a class="ta-btn" href="../books/{f['first']['slug']}.html">Start with {escape(f['first'].get('short', f['first']['title']))}</a>
      <p class="lit" data-books="{idle}">{idle}</p>
    </div>
    {grow(f['tree'], books, "../", f"The {f['name']} tree. Each window opens a {one}.")}
  </div>
</section>
<section class="shelf band" id="shelf"><div class="wrap">
  <h2>On this shelf</h2>
  {shelf(books, "../")}
  <div class="under">
    {about}
  </div>
  <h2 class="else">Other trees</h2>
  <nav class="paths" aria-label="Other trees">{others}</nav>
</div></section>
</main>""", "../", f"One tree of a personal reading library: {f['name']}. {f['line']} Each round window opens a book of interactive study notes.")


def search_index(fields):
    """What the search box looks through. It is a script, so it also loads when the site is opened from a folder."""
    rows = []
    for f in fields:
        for b in f["books"]:
            words = " ".join([b.get("subtitle", ""), b["details"].get("Subjects", ""), b.get("keywords", ""), b["cover"]["mark"], f["name"]])
            rows.append({"u": f"books/{b['slug']}.html", "t": b["title"], "s": b["author"], "k": words, "f": f["name"],
                         "n": [[x["file"], x["title"], x["summary"], x["number"]] + ([x["keywords"]] if x.get("keywords") else []) for x in b["notes"]], "d": f"notes/{b['slug']}/", "w": b.get("unit", "chapters")[:-1], **({"g": 1} if b.get("guide") else {})})
    return "window.teleIndex=" + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n"


def picture(b, x, up, alt=""):
    """The note's own drawing, if the book has art/NN.svg for it."""
    name = f"{x['number']:02d}.svg"
    if not (ROOT / "notes" / b["slug"] / "art" / name).exists():
        return ""
    return f'<img class="ta-art" src="{up}art/{b["slug"]}/{name}" width="480" height="240" loading="lazy" alt="{escape(alt)}">'


def checked(x):
    """The month the owner compared this note with their copy, from "checked" in book.json, or nothing."""
    return f"{date.fromisoformat(x['checked']):%B %Y}" if x.get("checked") else ""


def recap(b):
    """The whole book on one page, for someone who has read it: "recap" in book.json. Each point links to its note."""
    r = b["recap"]
    if not r:
        return "", ""
    by_number = {x["number"]: x for x in b["notes"]}
    words = " ".join([r["thread"]] + [p["point"] + " " + p["use"] for p in r["points"]])
    minutes = max(1, round(len(words.split()) / 200))
    time = {1: "one minute", 2: "two minutes", 3: "three minutes"}.get(minutes, f"{minutes} minutes")
    # "more" on a point is the longer version, closed until the reader opens it. "sources" names what the recap was written from.
    extra = [m for p in r["points"] for m in p.get("more", [])]
    whole = max(1, round((len(words.split()) + sum(len((m["head"] + " " + m["text"]).split()) for m in extra)) / 200))
    hint = f'  <p class="hint">Short of time? Read the points. For more, open a chapter. All of it takes about {whole} minutes.</p>\n' if extra else ""
    linked = [f'<a href="{escape(s["url"])}">{escape(s["text"])}</a>' for s in r.get("sources", [])]
    basis = "written from " + (", ".join(linked[:-1]) + " and " if linked[1:] else "") + linked[-1] if linked else "drafted from general knowledge"
    sure = f"Checked against the book, {checked(r)}." if checked(r) else r["basis"] if r.get("basis") else f"It was {basis}, and has not been checked against the book yet."
    title = lambda p: escape(by_number[p["number"]]["title"])
    more = lambda p: (f'<details><summary>More on {title(p)}</summary><dl>' + "".join(f'<dt>{escape(m["head"])}</dt><dd>{escape(m["text"])}</dd>' for m in p["more"]) + "</dl></details>") if p.get("more") else ""
    h = "h4" if any(p.get("part") for p in r["points"]) else "h3"
    # "part" on a point starts a named group, for a book with many chapters.
    rows = "".join((f'</ol>\n  <h3 class="part">{escape(p["part"])}</h3>\n  <ol>\n' if p.get("part") else "") + f'<li value="{p["number"]}"><div><{h}><a href="../notes/{b["slug"]}/{by_number[p["number"]]["file"]}">{escape(by_number[p["number"]]["title"])}</a></{h}>'
                   f'<p>{escape(p["point"])}</p><p class="use"><strong>Use it:</strong> {escape(p["use"])}</p>{more(p)}</div></li>\n' for p in r["points"])
    listed = f"  <ol>\n{rows}  </ol>\n".replace("  <ol>\n</ol>\n", "", 1)
    return '<a class="out" href="#summary">Read the summary</a>', f"""<section class="recap band{" long" if extra else ""}" id="summary"><div class="wrap">
  <h2>The {kind(b)} in {time}</h2>
  <p class="thread">{escape(r['thread'])}</p>
{hint}{listed}  <p class="sure">In our own words. {sure}</p>
</div></section>
"""


def editions(b, src):
    """A switch between editions of a book: "editions" in book.json, the default first. An element with data-in="8" shows only in the 8th."""
    if not b.get("editions"):
        return src
    ids, first = [e["id"] for e in b["editions"]], b["editions"][0]["id"]
    odd = set(re.findall(r'data-in="([^"]*)"', src)) - set(ids)
    if odd:
        raise SystemExit(f"{b['slug']}: data-in names an unknown edition: {', '.join(sorted(odd))}")
    hide = "".join(f'html[data-edition="{i}"] [data-in]:not([data-in="{i}"]){{display:none!important}}' for i in ids)
    # Set before the page is drawn, so the wrong edition never flashes up.
    pick = f"<style>{hide}</style>\n<script>try{{const e=JSON.parse(localStorage.getItem('tele-academy:editions'))?.['{b['slug']}'];if({json.dumps(ids)}.includes(e))document.documentElement.dataset.edition=e}}catch{{}}</script>\n"
    src = sub1(r'<html lang="en">', f'<html lang="en" data-edition="{first}">', src, f"{b['slug']} html")
    return sub1(r"</head>", pick + "</head>", src, f"{b['slug']} head")


def switch(b):
    if not b.get("editions"):
        return ""
    keys = "".join(f'<button type="button" data-pick="{e["id"]}" aria-pressed="{str(not i).lower()}">{escape(e["name"])}</button>' for i, e in enumerate(b["editions"]))
    return f'<div class="ta-ed" role="group" aria-label="Edition" data-editions="{b["slug"]}"><span>Edition</span>{keys}</div>\n'


def per_edition(b, show):
    """The same piece for each edition, or once if the book has only one."""
    if not b.get("editions"):
        return show(b)
    return "".join(f'<div data-in="{e["id"]}">{show({**b, **e})}</div>' for e in b["editions"])


def book_page(b):
    unit = b.get("unit", "chapters")
    titles = b["chapters"] or [x["title"] for x in b["notes"]]
    n, total = len(b["notes"]), len(titles)
    by_number = {x["number"]: x for x in b["notes"]}
    href = lambda x: f'../notes/{b["slug"]}/{x["file"]}'
    link = f'<a class="out" href="{escape(b["link"]["url"])}">{escape(b["link"]["text"])}</a>' if b.get("link") else ""
    start = f'<a class="ta-btn" data-next="{b["slug"]}" href="{href(b["notes"][0])}">Start with {unit[:-1]} {b["notes"][0]["number"]}</a>' if n else ""
    facts = per_edition(b, lambda e: '<dl class="wrap">' + "".join(f"<div><dt>{escape(k)}</dt><dd>{escape(v)}</dd></div>" for k, v in e["details"].items()) + "</dl>")
    one, many, change = scenes.SCENES[b["scene"]][1:]
    home = scenes.draw(b["scene"], [(i, escape(f"{i}. {t}"), href(by_number[i]) if i in by_number else None, f'{b["slug"]}#{i}') for i, t in enumerate(titles, 1)], escape(b["title"]))
    idle = f"{total} {many}, one for each {unit[:-1]}. Finish a note and {change}."
    jump, summary = recap(b)
    done = sum(bool(checked(x)) for x in b["notes"])
    sure = f" {done} of {n} notes checked against the book." if done else ""
    rows = ""
    for i, t in enumerate(titles, 1):
        x = by_number.get(i)
        rows += (f'<li data-note="{b["slug"]}#{i}"><a href="{href(x)}"><b>{i}</b><div><strong>{escape(t)}</strong>'
                 f'<span>{escape(x["summary"])}</span>{'<small class="checked">Checked against the book</small>' if checked(x) else ""}<em></em></div>{picture(b, x, "../")}</a></li>\n' if x
                 else f'<li class="soon"><div class="ch"><b>{i}</b><strong>{escape(t)}</strong></div></li>\n')
    return editions(b, page(b["title"], f"""<main>
<section class="sky scene {b['cover']['colour']}">
  <nav class="ta-bar" aria-label="Site"><a href="../index.html">Tele Academy</a><a href="../fields/{b['field']}.html">{escape(b['field_name'])}</a><a href="../index.html#q">Search</a></nav>
  <div style="padding:0 18px"><div class="book wrap">
    <div class="say">
      <h1>{escape(b['title'])}</h1>
      {'<p>' + escape(b['subtitle']) + '</p>' if b.get('subtitle') else ''}
      {per_edition(b, lambda e: f"<p>{escape(e['author'])}. {escape(e['edition'])}.</p>")}
      {switch(b)}      <div class="go">{start}{jump}{link}</div>
      <p class="lit" data-count="{b['slug']}" data-total="{total}" data-none="{idle}" data-some="{unit} read." data-all="All {total} {unit} read.">{idle}</p>
    </div>
    {home}
  </div></div>
</section>
<section class="facts">{facts}</section>
{summary}<section class="menu band ta-paper"><div class="wrap">
  <h2>In the {kind(b)}</h2>
  <p>{total} {unit}, {'each with a note' if n == total else f'{n} with a note so far'}.{sure}</p>
  <ol>
{rows}
  </ol>
</div></section>
</main>""", "../", f"The home screen of one book: a drawing with {total} {many}, each opening an interactive study note and changing once it is read, above the full list of {unit}.", GUIDE_FOOT if b.get("guide") else FOOT))


def note_page(b, i):
    x = b["notes"][i]
    src = source(b, x)
    where = x["file"]
    back = f"All {b.get('unit', 'chapters')}" if b["chapters"] else f"All {len(b['notes'])} notes"
    if not b.get("guide"):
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
    src = sub1(r"<body>\n", f'<body>\n<nav class="ta-bar" aria-label="Site"><a href="../../index.html">Tele Academy</a><a href="../../books/{b["slug"]}.html">{back}</a><a href="../../index.html#q">Search</a></nav>\n', src, f"{where} body")
    if checked(x):
        src = sub1(r"</header>\n", f'  <p class="ta-checked">Checked against the book, {checked(x)}</p>\n</header>\n', src, f"{where} header")
    if b.get("editions"):
        src = sub1(r"</header>\n", "</header>\n" + switch(b), src, f"{where} header")
    src = editions(b, src)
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
        turn += f'<a href="../../books/{b["slug"]}.html"><span>{"That was the last one" if i else "Done for now"}</span>Back to the {kind(b)}</a>'
    foot = f'<footer class="ta-foot">\n{GUIDE_FOOT}\n</footer>\n' if b.get("guide") else ""
    end = f"""<div class="ta-end">
  <div class="ta-stamp"><button class="ta-btn" id="ta-stamp" type="button" data-book="{b['slug']}" data-n="{x['number']}" data-change="{scenes.SCENES[b['scene']][3]}">Mark as read</button><p id="ta-stamped" aria-live="polite"></p></div>
  <nav class="ta-turn" aria-label="Notes">{turn}</nav>
</div>
<div class="ta-floor"></div>
{foot}"""
    src = sub1(r"</main>\n", "</main>\n" + end, src, f"{where} main")
    # Small models inside the sections: theme/play.js draws them, and the book's own play.js says what they do.
    play = f'<script src="../../assets/play.js"></script>\n<script src="../../assets/play-{b["slug"]}.js"></script>\n' if 'class="play"' in src else ""
    return sub1(r"</body>", play + '<script src="../../assets/site.js"></script>\n</body>', src, f"{where} end")


def main():
    books = []
    for f in sorted((ROOT / "notes").glob("*/book.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        books.append({**d["book"], "notes": d["notes"], "recap": d.get("recap"), "chapters": d.get("chapters", []), "slug": f.parent.name,
                      "art": (f.parent / "art.svg").read_text(encoding="utf-8").strip()})
    books.sort(key=lambda b: b.get("shelf", 99))  # left to right on the shelf
    if not books:
        raise SystemExit("no books found in notes/")
    fields = json.loads((ROOT / "notes" / "fields.json").read_text(encoding="utf-8"))
    names = {f["slug"]: f["name"] for f in fields}
    for b in books:
        if b.get("field") not in names:
            raise SystemExit(f"{b['slug']}: field must be one of {', '.join(names)} (notes/fields.json)")
        b["field_name"] = names[b["field"]]
    for f in fields:
        f["books"] = [b for b in books if b["field"] == f["slug"]]
        first = [b for b in f["books"] if b["slug"] == f["start"]]
        if not first:
            raise SystemExit(f"field {f['slug']}: its start book is not in the field")
        f["first"] = first[0]
    pages = {"index.html": home(fields, books)}
    for f in fields:
        pages[f"fields/{f['slug']}.html"] = field_page(f, fields)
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
        play = ROOT / "notes" / b["slug"] / "play.js"
        if play.exists():
            shutil.copy(play, OUT / "assets" / f"play-{b['slug']}.js")
    (OUT / "assets" / "search-index.js").write_text(search_index(fields), encoding="utf-8")
    # Each asset link carries a mark of its content, so a browser never pairs a new page with an old stylesheet it saved.
    digest = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()[:8]
    js = OUT / "assets" / "site.js"  # it loads the search index itself, so stamp that first
    js.write_text(sub1(r"assets/search-index\.js", f"assets/search-index.js?v={digest(js.with_name('search-index.js'))}", js.read_text(encoding="utf-8"), "site.js search index"), encoding="utf-8")
    mark = {f.name: digest(f) for f in (OUT / "assets").iterdir() if f.suffix in (".css", ".js")}
    stamp = lambda text: re.sub(r'(assets/)([\w-]+\.(?:css|js))(?=")', lambda m: f"{m[1]}{m[2]}?v={mark[m[2]]}", text)
    for name, text in pages.items():
        text = stamp(text)
        (OUT / name).parent.mkdir(parents=True, exist_ok=True)
        (OUT / name).write_text(text, encoding="utf-8")
    print(f"built {len(pages)} pages in {OUT}")


if __name__ == "__main__":
    main()
