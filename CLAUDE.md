# Tele Academy

A personal reading log book. One user, no accounts. It holds the owner's Goodreads
library and a set of interactive notes for each book they study.

This folder is a starting kit handed over from a chat session. It contains the notes
for the first book, the decisions made so far, and a static prototype of the site.

## What the owner asked for

- A website called **Tele Academy**.
- It stores their Goodreads library (books, shelves, ratings, dates read).
- It stores interactive study notes per book, like the 21 pages in `notes/`.
- The purpose is to go back through books easily. It is for the owner only, "like a log book".
- They asked for a prototype first.

## Decisions already made

- **Single user.** No sign-in, no multi-tenant data model.
- **Goodreads has no usable API for a new project.** Goodreads stopped issuing developer
  keys on 8 December 2020 and plans to retire the API. Do not build on it.
- **Import, not live sync.** The agreed route is the owner's Goodreads library export
  (a CSV downloaded from their Goodreads account), re-imported when they want to refresh.
  Read the real header row of their file before writing a parser; do not assume column names.
- **Stack and host:** a static site built by `build.py`, on GitHub Pages. The repository's
  Pages source must be "GitHub Actions"; with "Deploy from a branch", GitHub's own build
  can replace the site with the README.
  To check after a push: `gh run list` should show "Publish site" and no "pages build and
  deployment", and a book page (not only the home page) should open on the live site.
- **Not decided:** whether the public shelf RSS feeds are worth adding later for something
  closer to sync. The RSS route is unverified.
- **Avoid** scraping Goodreads pages or third-party scraper services. They break without
  notice and may conflict with Goodreads' terms.

## The prototype

`python3 build.py` reads `notes/` and `theme/` and writes the whole site to `site/`.
Standard library only. Open `site/index.html` directly; no server is needed.

- **Never edit `site/`**, it is deleted and rebuilt. Never restyle inside `notes/` either:
  the build swaps each page's base styles for `theme/theme.css` and `theme/note.css`.
- The owner chose GitHub Pages as the host. `.github/workflows/pages.yml` rebuilds and
  publishes on every push to `main`, at https://telemacolab.github.io/tele-academy/.
  Keep every link relative, because the site lives under `/tele-academy/`.
- Look: retro coffee house inside a library tree (a nod to the Library of Ohara; no
  artwork or characters from it). One fixed palette, no light and dark switch.
- The front page is a grove for portfolio visitors first (the owner's choice): one tree for each field, then search, then all the
  books. Fields live in `notes/fields.json` (`start` is the book to begin with, `tree` is `oak`, `pine`, `blossom`, `citrus` or `ginkgo`,
  drawn in `trees.py`), and every `book.json` has one `field`. A tree sizes itself to its books. Each field has a page in `fields/`.
- Search is in `theme/site.js`, over an index the build writes from titles, summaries, `Subjects` and each book's `keywords`
  (words a visitor might type that the notes do not use). It must keep working from a folder, so the index is a script, not a fetch.
- Each window in a tree is one book; its ring fills as notes are read. Each book page
  has its own home scene, drawn by `scenes.py` and chosen by `scene` in `book.json`, with one spot per
  chapter that lights up when its note is read. A new book needs a scene there. Marks live in the
  browser's localStorage under `tele-academy:stamps`, so they do not follow the owner to
  another device and are lost if site data is cleared.
- The owner has thirty-six books (and six guides of our own), entered by hand in `notes/<book>/book.json`. The
  Goodreads importer is not built and is not needed yet; it needs their real CSV first.
- Each book folder has an `art.svg` (480 by 400, original artwork, drawn inline) used on its
  shelf cover and page header, and a `cover` colour in `book.json`:
  `red`, `teal`, `amber`, `navy`, `olive`, `green`, `plum`, `indigo`, `slate`, `rose`, `sky`, `violet`, `fern`, `night`, `jade`, `bronze`, `ocean`, `copper`, `flame`, `orchid`, `steel`, `ink`, `clay`, `moss`, `cobalt`, `wine`, `mustard`, `lagoon`, `mauve`, `umber`, `spruce`, `grape`, `harbour`, `coal`, `cherry`, `petrol`, `sage`, `denim`, `brick`, `berry`, `honey` or `dusk`, each defined in `theme/site.css`.
  Do not use publishers' cover images or O'Reilly's animal.
- A book can also have a picture per note: `art/NN.svg` (480 by 240), with its description in the
  note's `picture` field in `book.json`. Every note has one, and
  the drawing must match the description.
- `recap` in `book.json` is an optional summary of the whole book, shown on its page: a `thread`, then one `point` and one `use`
  for each chapter, about two minutes to read. It takes a `checked` date too. `part` on a point starts a named group. Keep it in step with the notes.
  `more` on a point is a list of `head` and `text`, closed until the reader opens it; give dense chapters more of them. `sources` lists what an
  unchecked recap was written from. `basis` replaces that whole sentence. The Manager's Path uses both.
- The build adds `?v=` and a mark of the content to every stylesheet and script link, because browsers keep the old ones for
  ten minutes. If a publish fails, start a new run of the workflow. Re-running a failed one fails again on a second package.
- `checked` on a note in `book.json` is the date the owner compared it with their copy. The build shows a mark on the note and in
  the chapter list. Set it only when the owner says so, and update the note's own footer line at the same time.
- A book with `chapters` lists them all and links the ones that have a note; note numbers
  are chapter numbers. DDIA (second edition) has a draft
  for all 14 chapters and a recap, compared with the full text of the book by an AI model in December 2026 and corrected. The owner has not checked them, so no `checked` dates. Each section
  names the headings it covers on O'Reilly's contents page, and every heading there except the chapter summaries is named.
- Small working models inside sections: put `<div class="play" id="p-name">` in a note and describe it in the book's own `play.js` with
  `Play('p-name', {...})`. `theme/play.js` draws the picture, controls and caption, and lists the options at its top. DDIA has 29, two or
  three for each chapter. Each has one idea, one familiar scene, something to try, and a caption that explains what just happened.
- `shelf` in `book.json` sets the order on the shelf. `unit` replaces the word "chapters" (48 Laws uses "laws"). `subtitle` is optional
  and is only for the book's real subtitle.
- Twenty books were added before the owner read them: Developing the Leader Within You 2.0, The Manager's
  Path, The Mom Test, Atomic Habits, The 48 Laws of Power, Team Topologies, An Elegant Puzzle, SPIN Selling,
  Staff Engineer (one note per essay, `unit` is "essays"), The 15 Invaluable Laws of Growth, The Burnout Fix (notes lean on
  published summaries), The Fearless Organization, The Field Guide to Understanding 'Human Error', Accelerate, The Pragmatic Programmer,
  The Phoenix Project and The Unicorn Project (novels with dated chapters, so one note per idea, `unit` is "ideas", and
  no spoilers for the ending), The Software Architect Elevator, Storytelling with Data and The Psychology of
  Software Teams (published July 2026; its notes lean on the publisher's outline, reviews and
  interviews, and say so). All their
  notes are drafted from general knowledge and not checked against the books. Notes for 48 Laws say what a law claims, how to spot
  it being used on you, and what is worth keeping; they do not coach manipulation.
- An Elegant Puzzle: the lists and the recap follow readers' notes and Larson's own essays on lethain.com, listed in the recap. The owner is
  reading it now and has not checked it yet. Pages have an "On this page" list, as in The Manager's Path.
- The Mom Test: the lists in all eight chapters and the recap follow published summaries and readers' notes, listed in the recap. The meeting example in
  chapter 6 is ours. The owner has not checked it yet.
- Developing the Leader Within You 2.0: the numbered lists in chapters 3 to 10 follow published summaries (Bookey's long summary, Maxwell Leadership's page
  for the eight questions in chapter 7). Sections marked "ours" are ours. The owner has checked its recap and chapters 1 and 2, and not these lists.
- The owner is listening to The Complete 101 Collection by John C. Maxwell (Audible B00W354Y98). Its eight books are on the shelf as 23 to 30,
  in Audible's order: Attitude, Self-Improvement, Leadership, Relationships, Success, Teamwork, Equipping and Mentoring 101. Chapter titles come
  from Audible's chapter list. The notes are drafted from published summaries and general knowledge, and not checked against the books. Success 101
  is the thinnest: the lists in chapters 4 to 12 mostly come from outlines of Maxwell's other books, and each footer says which. The owner asked for the
  tenacious section in chapter 8; it follows summaries of The 17 Essential Qualities of a Team Player. The ten
  lessons in chapter 10 follow outlines of The 360 Degree Leader. So do the lists in 4, 11 and 12 (11 is a likely match, not a
  confirmed one); 5, 7 and 9 follow other outlines. Chapter 6 has no traced list, so ask the owner before adding one. The books overlap with
  each other and with The 21 Laws, so notes point to each other instead of repeating an example.
- Five books by Patrick Lencioni are on the shelf as 31 to 35: The Five Dysfunctions of a Team, The Ideal Team Player, The Advantage, Death by
  Meeting and The Motive. Four are fables, so all five have one note per idea (`unit` is "ideas") and no spoilers. The notes are drafted from
  published summaries, listed in each recap, and not checked against the books. The books overlap: The Advantage repeats the five behaviours and the
  four meetings in short, and The Motive points to the others.
- Computer Networking: A Top-Down Approach (Kurose and Ross) is on the shelf as 36, in the build field, with a switch between the 9th edition (2025, the
  owner's copy and the default) and the 8th. Sections follow the published contents of each. The text is general knowledge, not checked against either book.
- The fundamentals tree (the owner asked for it) holds six guides of our own, shelf 37 to 42: databases, cloud, architecture patterns, design patterns,
  non-functional requirements and terms. `guide: true` in `book.json` marks one, and changes "book" to "guide" and the footer on its pages. Chapters are
  Markdown (`NN-*.md`), turned into pages by `guides.py`; its first lines list the format. Each has beginner, intermediate and advanced sections, at least one
  working model, four or more questions, and links. `keywords` on a note feeds the search; for the terms guide it lists every term. The text comes from public
  documentation (linked) and general knowledge of the books named, December 2026. The owner has not checked it, so no `checked` dates. Product facts age.
  Each subject has one home; the other guides link to it instead of repeating it.
- `editions` in `book.json` gives a book that switch, the default first. A later edition lists only what differs (`edition`, `details`). In a note,
  `data-in="8"` on an element shows it only in the 8th; without it, it shows in all. The choice is kept in localStorage under `tele-academy:editions`.
  Read marks are shared by the editions. If the owner checks a note, say in its footer which edition it was.
- The owner rereads with this, and other people may use it as a reading aid. Each
  visitor's read marks are their own. Notes should support reading the book, not replace it.

## What is in this folder

```
CLAUDE.md                              this file
build.py                               builds the site
guides.py                              turns a guide's Markdown into note pages
scenes.py                              draws each book's home screen
trees.py                               draws the tree for each field
notes/fields.json                      the fields, in the order of the front page
theme/                                 shared styles, script and self-hosted fonts
site/                                  build output
notes/<book>/book.json                 details for each book, and its notes or chapters
notes/21-irrefutable-laws/NN-*.html    one interactive page per law
```

Each HTML file is self-contained: inline CSS and JS, no build step, no dependencies
except two Google Fonts (Bricolage Grotesque, IBM Plex Sans). Open any file in a browser
to see it work.

## About the note pages

- Every page has the same structure: header, one interactive section, one or two
  reference sections, a "what it means in practice" list, a footer.
  The Manager's Path pages are longer: an "On this page" list, more reference sections in the dense chapters, then a worked example and questions.
- They share one set of CSS tokens in `:root` (`--bg`, `--surface`, `--ink`, `--muted`,
  `--line`, `--liquid`, `--lost`, `--display`, `--body`) with light and dark values.
  Lift these into a shared stylesheet when you build the site shell.
- Each page ends with a `<script type="module">` block that begins `const h=self.claude?.hot`.
  It restored form state on the platform the pages were first hosted on. It does nothing
  elsewhere and can be deleted. The same goes for the `<meta name="claude:search">` tag and,
  in `06-law-of-solid-ground.html`, the two `window.claude?.hot` lines.
- The pages were written for a phone-width screen first.

## Known caveats (tell the owner if any of these matter)

- **The book content was written from memory** of John C. Maxwell's *The 21 Irrefutable
  Laws of Leadership* and was not checked against a copy. Verify before quoting.
- **The owner reads the 25th anniversary edition (2022)**, and the book page shows that one. The examples in the notes come from
  the 2007 edition, and the notes say so.
- **Numbering follows the 2007 revised edition.** The Law of Addition (5) and the Law of
  the Picture (13) do not appear in the 1998 edition.
- **All numbers in the interactive models are invented** to illustrate each idea. Each page
  says so. They are not from the book.
- **The pages were never visually checked** in a browser by their author. Expect small
  layout faults; the train drawing in `16-law-of-the-big-mo.html` is the likeliest.
- Some of the book's examples were left out (wartime and political ones). The pages are
  about the leadership principle only.
- Text is paraphrased throughout. Keep it that way; do not paste passages from the book.

## A reasonable first milestone

1. Ask the owner for their Goodreads export file and which stack they prefer.
2. A library page that lists their books from the import.
3. A book page that shows the book's details and links to its notes.
4. The 21 law pages reachable from the Maxwell book page, in order, with previous and next links.

Confirm this with the owner before starting. It is a suggestion from the handover,
and they have not agreed to it.
