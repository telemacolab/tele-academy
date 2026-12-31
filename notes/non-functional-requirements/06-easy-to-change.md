# Easy to Change
> Most of the money goes into software after its first release. How cheaply you can understand, change, test and release it is a quality that the client pays for each month, and rarely asks about.

## Why the client should care {beginner}
Two kitchens cook the same soup. In one, everything has a place. In the other, you search ten minutes for a knife. The guests see no difference on the first day.
- **Maintainability.** How quickly and safely the software can be changed, by people who did not write it.
- **It shows late.** Users cannot see it in a demo. They see it a year later, when a small wish takes six weeks.
- **It is in the standard.** ISO/IEC 25010 splits it into modularity, reusability, analysability, modifiability and testability.
- **It is a choice.** A tool for one weekend event does not need it. A booking system that will live ten years does.

## Parts that do not pull each other {beginner}
- **Modularity.** Split the system so that a change stays in one place. The bookings part should not know how invoices are printed.
- **High cohesion.** Things that change for the same reason live together.
- **Low coupling.** Parts know little about each other, and talk through a small, agreed door.
- **A quick test.** Take the last five changes. How many files, teams and releases did each one touch? If it is many for a small wish, the walls are in the wrong place.
How to draw those walls is the subject of [Design Patterns, chapter 1](../design-patterns/01-before-the-patterns-good-design.html) and [Architecture Patterns](../architecture-patterns/01-what-architecture-is.html).

## Release small and often {intermediate}
Deployability is how easily and safely a change reaches the users. The size of the release matters more than most people expect.
<!-- play p-batch -->
DORA, a long-running research programme, uses five measures of how well a team delivers:
| Measure | Asks |
|---|---|
| Change lead time | from commit to live, how long? |
| Deployment frequency | how often do we release? |
| Failed deployment recovery time | how fast do we recover from a bad one? |
| Change fail rate | how many need a quick repair? |
| Deployment rework rate | how many are unplanned, to fix an incident? |
The first three describe throughput, the last two instability. Older texts list four measures and call one MTTR. The set changed in 2023 and 2024.
- **Speed and stability go together.** In DORA's data, most teams that are good at one are good at the other. That is a link seen in surveys, not a guarantee for your team.
- **Use them to learn.** Compare a team with its own past. As a bonus target, they will be gamed: more releases, each with nothing in it.
- **Tools that help.** Automatic tests, a pipeline, releasing to a few users first, and feature flags. A flag is also debt: remove it when it has done its job.

## See inside, and be able to help {intermediate}
- **Observability.** Can you find out from outside why something is slow or wrong, also for a question that you did not plan for?
- **Three signals.** Metrics (numbers over time: is something wrong?), traces (the path of one request: where?) and logs (messages with details: why?). Give each request an identifier so that you can join them.
- **Supportability.** Can the help desk solve it? Error messages with a code, a page that shows who did what, and a short guide for each alarm (a runbook).
- **Testability.** Can you test a part alone, with a clock that you set yourself and a fake payment service? If a test needs the whole world, people stop writing tests.
- **Observability costs money.** Logs can cost more than the servers. Decide what you keep, and for how long.

## Technical debt {intermediate}
Ward Cunningham's image: a shortcut is a loan. You deliver sooner, and pay interest as slower work until you repay it.
<!-- play p-debt -->
- **Good debt is a decision.** You know what you skipped, why, and what will tell you to go back.
- **Bad debt is an accident.** Nobody knew, or nobody said.
- **Repay where you work.** Messy code that nobody touches charges no interest. Look for files that are both messy and often changed.
- **Say it in time and money.** "This part makes each price change take four days, not one. We change prices monthly."

## Turn it into requirements {advanced}
"The code must be maintainable" cannot be tested. These can:
| Quality | Requirement |
|---|---|
| Modifiability | A new visit type goes live in 2 days, without a release |
| Deployability | Release in office hours, with no downtime, back in 10 min |
| Analysability | The cause of a failed booking found within 30 min |
| Testability | All checks finish in 10 min, with no shared test system |
| Handover | A new developer ships a change in their first week |
| Upkeep | No library past its end of support |
A rule about structure can be checked at each commit. This file for Import Linter, a Python tool, makes the build fail if storage code imports web code:
```ini
[importlinter]
root_package = clinic

[importlinter:contract:layers]
name = Layers
type = layers
layers =
    clinic.web
    clinic.booking
    clinic.storage
```
- **Beware of proxies.** "90% test coverage" shows that lines ran, not that anything was checked. Use such a number as a warning light, not as the goal.
- **Flexibility has a price too.** Each option you build in "for later" must be read, tested and carried. Prepare for the two or three changes that the client says are likely.

## Documents and the cost of change {advanced}
- **Write down why.** An architecture decision record (ADR) is one page: the situation, the choice, the options refused, and the consequences. The code shows what you did. It does not show why.
- **Keep it beside the code.** Then it changes in the same review. An old document is worse than none, because people trust it.
- **Later is dearer, but by how much?** You will meet the claim that a fault costs 100 times more in production. The evidence behind the exact figure is old and thin, so do not quote it.
  The direction is sensible for things that are hard to undo, such as a data model or a public API. For a text on a button, good automation makes late nearly as cheap as early.
- **So sort decisions by how hard they are to undo.** Think long about the first kind, and decide the second kind today.

## What it means in practice
1. **Ask the client what will change.** Prices, rules, partners, languages. Make those cheap, and keep the rest plain.
2. **Reserve time for upkeep in every plan.** Put it in the contract as a line with a purpose, or it will be the first thing cut.
3. **Agree on the handover on day one.** Who owns the code, the accounts and the documents, and can another team take over? Try it once before the end.
4. **Explain it to a client like this.** "You are not only buying today's screens. You are buying how fast we can say yes to your next idea, and we can measure that."

## Check yourself
1. A release with 12 changes fails. Why was it harder to repair than a release with one?
   - [x] Any of the 12 can be the cause
   - [ ] Large releases contain worse code
   - [ ] The tests run more slowly
   Why: The search is longer, and rolling back takes the good changes away too.
2. Which messy code should you clean first?
   - [x] The part that people change each week
   - [ ] The oldest part
   - [ ] The part with the most lines
   Why: Interest is paid when you work there. Old code that nobody touches costs little.
3. How many measures of software delivery does DORA use today?
   - [x] Five
   - [ ] Four
   - [ ] Three
   Why: Deployment rework rate was added in 2024 to the well-known four.
4. The team reaches 95% test coverage. What do you know for certain?
   - [x] The tests run most of the lines
   - [ ] Most faults will be found
   - [ ] The code is easy to change
   Why: Coverage counts lines that ran. A test without a check also counts.

## Go deeper
- [DORA: software delivery metrics](https://dora.dev/guides/dora-metrics/): the five measures and how to use them
- [DORA: a history of the metrics](https://dora.dev/guides/dora-metrics/history/): why lists from different years disagree
- [Martin Fowler: Technical Debt](https://martinfowler.com/bliki/TechnicalDebt.html): the image explained, with its limits
- [OpenTelemetry: observability primer](https://opentelemetry.io/docs/concepts/observability-primer/): metrics, traces and logs in plain terms
- [Architectural Decision Records](https://adr.github.io/): templates and examples
