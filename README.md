# Tele Academy

A reading log drawn as a grove of library trees with a retro coffee house in each one. Each book gets a set of short, interactive notes, made for going back to a book after reading it. One tree is different: it holds six guides of our own on the fundamentals of computer engineering.

**[Open the live site](https://telemacolab.github.io/tele-academy/)**

![The home page: a search box above five trees on a lake at dusk, one for each field, with a round window for each book or guide](docs/home.png)

## What is in it

The books grow on five trees, so you can start from what you want to get better at: **Build software**, **Computer engineering fundamentals**, **Run teams and delivery**, **Understand customers and explain ideas**, and **Lead yourself and others**. Search looks through all 481 notes. It forgives a typo, and what you type stays in your browser.

### The guides

Six guides run from the first idea to the hard parts. Each chapter has beginner, intermediate and advanced sections, a working model or two, questions to check yourself, and links to the documentation behind it.

| Guide | Chapters |
| --- | --- |
| [Database Fundamentals](notes/database-fundamentals) | 10 |
| [Cloud Architecture](notes/cloud-architecture) | 8 |
| [Software Architecture Patterns](notes/architecture-patterns) | 10 |
| [Design Patterns](notes/design-patterns) | 9 |
| [Non-functional Requirements](notes/non-functional-requirements) | 8 |
| [Engineering Terms in Plain Words](notes/engineering-terms) | 8 |

### The books

| Book | Notes |
|---|---|
| *The 21 Irrefutable Laws of Leadership*, John C. Maxwell | 21 of 21 laws |
| *Designing Data-Intensive Applications*, second edition, Martin Kleppmann and Chris Riccomini | 14 of 14 chapters |
| *Developing the Leader Within You 2.0*, John C. Maxwell | 10 of 10 chapters |
| *The Manager's Path*, Camille Fournier | 9 of 9 chapters |
| *The Mom Test*, Rob Fitzpatrick | 8 of 8 chapters |
| *Atomic Habits*, James Clear | 20 of 20 chapters |
| *The 48 Laws of Power*, Robert Greene | 48 of 48 laws |
| *Team Topologies*, second edition, Matthew Skelton and Manuel Pais | 8 of 8 chapters |
| *An Elegant Puzzle*, Will Larson | 7 of 7 chapters |
| *The Psychology of Software Teams*, Cat Hicks | 7 of 7 chapters |
| *SPIN Selling*, Neil Rackham | 8 of 8 chapters |
| *Staff Engineer*, Will Larson | 21 of 21 essays |
| *The 15 Invaluable Laws of Growth*, John C. Maxwell | 15 of 15 laws |
| *The Burnout Fix*, Jacinta M. Jiménez | 7 of 7 chapters |
| *The Fearless Organization*, Amy C. Edmondson | 8 of 8 chapters |
| *The Field Guide to Understanding 'Human Error'*, third edition, Sidney Dekker | 8 of 8 chapters |
| *Accelerate*, Nicole Forsgren, Jez Humble and Gene Kim | 16 of 16 chapters |
| *The Pragmatic Programmer*, second edition, David Thomas and Andrew Hunt | 9 of 9 chapters |
| *The Phoenix Project*, 5th anniversary edition, Gene Kim, Kevin Behr and George Spafford | 10 of 10 ideas |
| *The Unicorn Project*, Gene Kim | 8 of 8 ideas |
| *The Software Architect Elevator*, Gregor Hohpe | 41 of 41 chapters |
| *Storytelling with Data*, Cole Nussbaumer Knaflic | 10 of 10 chapters |
| *Attitude 101*, John C. Maxwell | 8 of 8 chapters |
| *Self-Improvement 101*, John C. Maxwell | 8 of 8 chapters |
| *Leadership 101*, John C. Maxwell | 10 of 10 chapters |
| *Relationships 101*, John C. Maxwell | 8 of 8 chapters |
| *Success 101*, John C. Maxwell | 12 of 12 chapters |
| *Teamwork 101*, John C. Maxwell | 10 of 10 chapters |
| *Equipping 101*, John C. Maxwell | 7 of 7 chapters |
| *Mentoring 101*, John C. Maxwell | 8 of 8 chapters |
| *The Five Dysfunctions of a Team*, Patrick Lencioni | 8 of 8 ideas |
| *The Ideal Team Player*, Patrick Lencioni | 7 of 7 ideas |
| *The Advantage*, Patrick Lencioni | 8 of 8 ideas |
| *Death by Meeting*, Patrick Lencioni | 7 of 7 ideas |
| *The Motive*, Patrick Lencioni | 6 of 6 ideas |
| *Computer Networking: A Top-Down Approach*, 9th and 8th editions, James F. Kurose and Keith W. Ross | 8 of 8 chapters |

Most of these are next on the reading list, so their notes are waiting for when the reading gets there.

Each book has its own home screen, drawn from its cover, where every chapter is something you light up by reading it: stairs for the 21 laws, jars for the data book, lanterns, a road, speech bubbles, plant pots, a game board, boats on a river, a jigsaw, a stage, a market street, a train, hot air balloons, hammocks, a meeting table, a control room, rockets, a tool wall, a phoenix, a carousel, a tower with an elevator, a pair of bar charts, kites, a mountain camp, lighthouses, a coffee house, postcards, two rowing boats, backpacks, birds leaving their nests, a pyramid of blocks, bicycles, windmills, a cinema foyer, umbrellas in the rain and a wall of old telephones. The guides have a card cabinet, a town in the clouds, a drawing board, a quilt, a coffee machine and a typewriter.

Every note has a working model you can change, not only text. A few to try:

- **Sharding:** split a shop's orders across machines, then add one and see how much data has to move.
- **Transactions:** put the steps of two overlapping jobs in any order and see which orders go wrong.
- **Data Models:** ask one book club the same question as tables, documents and a graph.
- **The Mom Test:** ask two café owners the same question and see which questions tell them apart.
- **The Law of the Lid:** move two sliders and watch how leadership limits results.

![The Sharding note: controls for splitting orders, and one overloaded machine](docs/sharding.png)

## Run it

You need Python 3. There is nothing to install.

```bash
python3 build.py
```

Then open `site/index.html` in a browser. No server is needed.

## How it works

- `build.py` uses only the Python standard library. It reads `notes/` and `theme/` and writes a static site to `site/`.
- `trees.py` draws the trees. Each one makes room for the books in its field. The fields are listed in `notes/fields.json`, and a book names its own in `book.json`.
- Search is a small index written by the build and loaded the first time someone uses it. No server is involved.
- `guides.py` turns a guide's chapters, written in Markdown, into the same kind of page as a note.
- `scenes.py` draws each book's home screen. A book picks its scene by name in `book.json`.
- Each note is one HTML file with its own model in plain JavaScript. The build adds the shared look, navigation and pictures, so notes can be written without thinking about the theme.
- Book details and note lists live in `notes/<book>/book.json`. Adding a note means adding a file and one entry.
- A book can have two editions, with a switch on its pages. *Computer Networking* shows the 9th or the 8th, with the section numbers of each.
- "Mark as read" is kept in the visitor's own browser. There are no accounts and no tracking.
- The site works from 360 pixels wide. Fonts are included, so pages make no outside requests.

### Decisions and what they cost

| Choice | Why | The price |
|---|---|---|
| Static pages, no framework | Nothing to maintain, and it can be hosted anywhere | Shared changes need a rebuild |
| Read marks in the browser | No sign-in and no personal data to protect | Marks do not follow you to another device |
| Models with invented numbers | Each one shows a single idea clearly | They illustrate, they do not predict |

## About the content

The notes were drafted with AI assistance (Claude) from general knowledge. Most have not yet been checked against the books, so read them beside the book and not in place of it. A note that has been compared with a copy says "Checked against the book". *The Psychology of Software Teams* came out in July 2026, so its notes lean on the publisher's outline, reviews and interviews. The notes on *The Burnout Fix* lean on published summaries, and are not medical advice. The eight books of *The Complete 101 Collection* lean on published summaries too, and say so where little was available. So do the five books by Patrick Lencioni, four of which are stories, so their notes follow the ideas and not the plot. *The Phoenix Project* and *The Unicorn Project* are novels, so their notes follow the ideas and leave the ending to you. The six guides were written the same way in December 2026, from public documentation that each chapter links to and general knowledge of the books it names. The owner has not checked them yet. They all paraphrase and do not quote. Numbers inside the models are invented, and each page says so.

This project is not affiliated with the authors or publishers. The artwork is original. The fonts, Caprasimo and Zilla Slab, come with their licences in `theme/fonts/`.
