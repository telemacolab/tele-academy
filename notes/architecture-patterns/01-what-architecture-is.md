# What Architecture Is
> Architecture is the set of choices about a system that matter most and cost most to change later. This chapter gives you the words for them, and three habits that keep them under control.

## The decisions that are hard to undo {beginner}
In a house you can move the sofa in a minute, but moving a wall that holds up the roof takes builders and money. Software has both kinds of choice too.
- **Structure.** Which parts exist, what each part is responsible for, and how the parts reach each other.
- **Decisions.** Rules that everyone follows, such as "only the orders part may change the orders table".
- **Hard to change.** A good test for "is this architecture?" is to ask what it would cost to reverse next year.
  The name of a button is cheap to change. The way data is split over five databases is not.
- **No agreed definition.** People have argued about it for decades. A useful short one is "the important things, whatever they are". It makes you decide what is important here.

## What the system must be good at {beginner}
What a system does is its function. How well it does it, and under which conditions, is described by its characteristics. You may also hear quality attributes or non-functional requirements.
- **Examples.** Fast, available, secure, easy to change, cheap to run, able to grow.
- **They drive the shape.** Two shops with the same features can need different structures: one has 50 orders a day, the other 50,000 in the first hour of a sale.
- **You cannot have them all.** Splitting a system so that parts grow separately also makes it slower to understand and harder to test. Pick the three or so that matter most, and say which ones you give up.
- **Make them measurable.** "Fast" is a wish. "95% of searches answer within 300 ms at 200 searches a second" can be tested. See the guide on [non-functional requirements](../non-functional-requirements/01-what-non-functional-requirements-are.html).

## Coupling and cohesion {intermediate}
Most of this guide is about these two words.
- **Coupling.** Two parts are coupled when a change in one can force a change in the other. Some is needed, or the parts could not work together.
- **Cohesion.** How much the things inside one part belong together. High cohesion means that one reason to change touches one part.
- **Aim.** Things that change together live together. The links between parts are few, and visible.
<!-- play p-cut -->
- **What crosses the line matters too.** Passing an order number over the border is a weak tie. Reading the other part's tables is a strong one, because it exposes everything inside.
- **Coupling in time.** If A calls B and waits, A also needs B to be running at that moment. Chapter 5 shows how messages loosen this.

## Styles and patterns {intermediate}
- **Style.** The overall shape of a system: layered, microservices, event-driven. It says what kinds of parts there are and how they may connect.
- **Pattern.** A known answer to one problem that keeps coming back, inside any style. A saga (chapter 9) is a pattern. So is an API gateway (chapter 8).
- **Loose words.** Many people use the two for the same thing. Ask what someone means before you disagree.
- **Mixtures are normal.** A real system can be a layered application with one event-driven corner. The style tells you the main rule, and each exception should have a reason.
- **Design patterns are smaller.** They arrange classes and functions within a program. They have [their own guide](../design-patterns/01-before-the-patterns-good-design.html).

## Drawing it so that others understand {intermediate}
One drawing that shows everything helps nobody. The C4 model, by Simon Brown, is like zooming in on a map. Each level answers one question for one audience.
| Level | Shows | For |
|---|---|---|
| 1. Context | the system, its users, other systems | everyone |
| 2. Containers | applications and data stores | technical people |
| 3. Components | the parts inside one container | its developers |
| 4. Code | classes and functions | rarely drawn |
- **"Container" is not Docker here.** It means something that runs or stores data: a web app, a phone app, a database.
- **Two levels are often enough.** The C4 site itself says that context and container diagrams suffice for most teams.
- **Label every arrow.** "Sends order, JSON over HTTPS" is useful. A bare line is not.

## Writing decisions down {advanced}
After a year nobody remembers why the odd choice was made. So somebody undoes it and meets the old problem again. An architecture decision record (ADR) prevents that: one short text file per decision, kept with the code.
```text
ADR 12: One database for all modules
Status: accepted, 2026-03-04
Context: one team of six, reports join
  orders and menu, 300 orders a day.
Decision: one PostgreSQL database, with
  one schema for each module.
Consequences: simple backups and joins.
  Modules cannot scale separately.
  Look again if a second team joins.
```
- **Consequences include the bad ones.** A record that lists only benefits is an advertisement.
- **Do not rewrite history.** If you change your mind, write a new record, and mark the old one as superseded.
- **Not for everything.** If it is cheap to reverse, decide and move on.

## What stays hidden in a diagram {advanced}
- **Static and dynamic coupling.** Static: what a part needs in order to start and work at all, such as a shared database or library. Dynamic: whom it calls while it handles a request. A diagram of calls can look clean while one shared database ties everything together.
- **The unit that really moves.** Ask which parts can be deployed, scaled and broken separately. Ten services on one shared schema may count as one.
- **Decisions have a best moment.** Decide too early and you guess. Decide too late and the code has decided for you. For costly choices, look for a cheap step that keeps the options open, and wait until you know more.
- **The drawing and the code drift apart.** Unless something checks the rules, the code wins. Chapter 10 returns to this with fitness functions.

## What it means in practice
1. **Ask for the top three characteristics before you draw anything.** Then test each big choice against them.
2. **Draw the context and container levels, and date them.** Half an hour is enough for a first version, and it will start useful arguments.
3. **Start an ADR folder today.** Write the next hard decision in it, with one honest drawback.
4. **Explain it to a client like this.** "We are deciding where the walls go. Paint is easy to change later, walls are not, so we take a little more time here and write down why."

## Check yourself
1. Which of these is most clearly an architecture decision?
   - [x] Each area owns its data, and others ask for it
   - [ ] The save button is green
   - [ ] A function is renamed so that it reads better
   Why: It shapes the whole system and would be costly to reverse. The other two take minutes.
2. A change to the price rules needs edits in seven parts. What does that suggest?
   - [ ] High cohesion
   - [x] Low cohesion: one idea is spread out
   - [ ] The system needs more parts
   Why: With high cohesion, one reason to change touches one part, or few.
3. In the C4 model, what is a container?
   - [ ] A Docker image
   - [ ] A group of related classes
   - [x] An application or a data store
   Why: The word is older and wider here than in Docker. It is a thing that runs or keeps data.
4. A decision in an old ADR turns out to be wrong. What do you do?
   - [ ] Correct the old file
   - [x] Write a new one that supersedes it
   - [ ] Delete it to avoid confusion
   Why: The old reasons still explain the code of that time. The new record explains what changed.

## Go deeper
- [Software Architecture Guide](https://martinfowler.com/architecture/): Martin Fowler on what the word means, with links to many articles
- [The C4 model](https://c4model.com/): the four levels, with examples of each diagram
- [Architectural Decision Records](https://adr.github.io/): templates and tools for writing decisions down
- [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions): Michael Nygard's short article on the format used here
- Fundamentals of Software Architecture, by Mark Richards and Neal Ford: a broad tour of characteristics and styles
