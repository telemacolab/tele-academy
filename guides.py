"""Turns a guide's chapter, written in Markdown, into a note page. Standard library only.

A guide is one of our own (book.json has "guide": true), not notes on a book. The Markdown is a small part of the
language, plus a few habits, so that a chapter also reads well on GitHub:

    # Title                     then a line with > for the introduction
    ## Heading {beginner}       a section; the level is beginner, intermediate or advanced, or nothing
    - **Term.** Text            a row; an indented line under it is shown quieter
    1. **Do this.** Text        a numbered list
    ```sql                      code; keep lines under about 44 characters, for phones
    | a | b |                   a table; the first row is the heading
    <!-- play p-name -->        a working model, described in the guide's play.js
    ## Check yourself           numbered questions; - [x] is the right answer, - [ ] a wrong one, and "Why:" explains
"""
import hashlib, re
from html import escape

LEVELS = {"beginner": "Beginner", "intermediate": "Intermediate", "advanced": "Advanced"}

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="../../assets/theme.css">
<link rel="stylesheet" href="../../assets/note.css">
</head>
<body>
<main>
<header>
  <p class="eyebrow">{book}, chapter {n}</p>
  <h1>{title}</h1>
  <p class="lede">{lede}</p>
</header>
"""


def inline(t):
    """Code, bold and links. Code is set aside first, so nothing inside it is read as markup."""
    kept = []
    t = re.sub(r"`([^`]+)`", lambda m: kept.append(m[1]) or f"\0{len(kept) - 1}\0", t)
    t = escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{escape(m[2])}">{m[1]}</a>', t)
    return re.sub("\0(\\d+)\0", lambda m: f"<code>{escape(kept[int(m[1])], quote=False)}</code>", t)


def table(rows):
    cells = [[inline(c.strip()) for c in r.strip().strip("|").split("|")] for r in rows if not re.fullmatch(r"[|\s:-]+", r)]
    if len({len(r) for r in cells}) != 1:
        raise SystemExit(f"uneven table: {rows[0]}")
    head, *body = cells
    return ('<div class="scroll" tabindex="0" role="region" aria-label="Table"><table><thead><tr>' + "".join(f'<th scope="col">{c}</th>' for c in head) + "</tr></thead><tbody>"
            + "".join(f'<tr><th scope="row">{r[0]}</th>' + "".join(f"<td>{c}</td>" for c in r[1:]) + "</tr>" for r in body) + "</tbody></table></div>")


def quiz(lines, where):
    out, q = [], None
    for l in lines:
        s = l.strip()
        if m := re.match(r"\d+\. (.+)", l):
            q = [m[1], [], ""]
            out.append(q)
        elif m := re.match(r"- \[([x ])\] (.+)", s):
            q[1].append((m[1] == "x", m[2]))
        elif s.startswith("Why: "):
            q[2] = s[5:]
        elif s:
            raise SystemExit(f"{where}: not part of a question: {s}")
    html = ""
    for text, options, why in out:
        if sum(ok for ok, _ in options) != 1 or len(options) < 2 or not why:
            raise SystemExit(f"{where}: a question needs one right answer, a wrong one and a Why: {text}")
        options.sort(key=lambda o: hashlib.sha256((text + o[1]).encode()).digest())  # so the right one is not always first
        html += (f'  <div class="q" role="group" aria-label="{escape(re.sub("[`*]", "", text))}"><p>{inline(text)}</p>' + "".join(f'<button type="button"{" data-ok" if ok else ""}>{inline(o)}</button>' for ok, o in options)
                 + f'<p class="why" aria-live="polite" data-why="{escape(inline(why))}"></p></div>\n')
    return html


def blocks(lines, where):
    out, i = "", 0
    while i < len(lines):
        l = lines[i]
        if not l.strip():
            i += 1
        elif l.startswith("```"):
            j = next(k for k in range(i + 1, len(lines)) if lines[k].startswith("```"))
            out += f'  <pre tabindex="0"><code>{escape(chr(10).join(lines[i + 1:j]), quote=False)}</code></pre>\n'
            i = j + 1
        elif l.startswith("|"):
            j = i
            while j < len(lines) and lines[j].startswith("|"):
                j += 1
            out += f"  {table(lines[i:j])}\n"
            i = j
        elif m := re.fullmatch(r"<!-- play ([\w-]+) -->", l.strip()):
            out += f'  <div class="play" id="{m[1]}"></div>\n'
            i += 1
        elif l.startswith("- "):
            rows, plain = [], []
            while i < len(lines) and (lines[i].startswith("- ") or (lines[i].startswith("  ") and lines[i].strip())):
                if m := re.match(r"- \*\*(.+?)[.:]?\*\*[.:]? ?(.*)", lines[i]):
                    rows.append(f"    <div><dt>{inline(m[1])}</dt><dd>{inline(m[2])}</dd>")
                elif lines[i].startswith("- "):
                    plain.append(f"<li>{inline(lines[i][2:])}</li>")
                elif rows:
                    rows[-1] += f"<dd>{inline(lines[i].strip())}</dd>"
                else:
                    raise SystemExit(f"{where}: stray line: {lines[i]}")
                i += 1
            if rows and plain:
                raise SystemExit(f"{where}: a list mixes terms and plain lines: {plain[0]}")
            out += '  <dl class="rows">\n' + "</div>\n".join(rows) + "</div>\n  </dl>\n" if rows else f'  <ul class="links">{"".join(plain)}</ul>\n'
        elif re.match(r"\d+\. ", l):
            items = []
            while i < len(lines) and re.match(r"\d+\. ", lines[i]):
                items.append(f"<li><p>{inline(lines[i].split('. ', 1)[1])}</p></li>")
                i += 1
            out += f'  <ol class="steps">{"".join(items)}</ol>\n'
        elif re.match(r"[#>]| {2,}\S", l):
            raise SystemExit(f"{where}: cannot read: {l}")
        else:
            out += f"  <p>{inline(l)}</p>\n"
            i += 1
    return out


def render(text, book, n, where):
    first, *parts = re.split(r"^## ", text, flags=re.M)
    top = [l for l in first.splitlines() if l.strip()]
    if len(top) != 2 or not top[0].startswith("# ") or not top[1].startswith("> "):
        raise SystemExit(f"{where}: begin with one # title and one > introduction")
    title, toc, body, was = top[0][2:], "", "", None
    for k, part in enumerate(parts):
        head, *lines = part.splitlines()
        m = re.fullmatch(r"(.+?)(?: \{(\w+)\})?", head.strip())
        level = m[2]
        if level and level not in LEVELS:
            raise SystemExit(f"{where}: unknown level {level}")
        if level != was:
            toc += f'{"</ul>" if toc else ""}<h3>{LEVELS.get(level, "To finish")}</h3><ul>'
            was = level
        toc += f'<li><a href="#s{k}">{inline(m[1])}</a></li>'
        inner = quiz(lines, where) if m[1] == "Check yourself" else blocks(lines, where)
        tag = f'<p class="lvl {level}">{LEVELS[level]}</p>' if level else ""
        body += f'\n<section class="card{" quiz" if m[1] == "Check yourself" else ""}" aria-labelledby="s{k}">\n  {tag}<h2 id="s{k}">{inline(m[1])}</h2>\n{inner}</section>\n'
    return (HEAD.format(title=escape(title), book=escape(book), n=n, lede=inline(top[1][2:]))
            + f'\n<details class="card toc"><summary>On this page</summary>{toc}</ul></details>\n{body}\n</main>\n</body>\n</html>\n')
