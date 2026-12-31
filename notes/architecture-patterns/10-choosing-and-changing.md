# Choosing and Changing
> There is no best architecture, only one that fits what you need now and lets you change it later. This chapter helps you choose, move in small steps, and keep the result from decaying.

## Begin with what hurts {beginner}
- **Ask for the pressure.** What goes wrong if we change nothing? Slow releases, crashes at peak hours, high cost, and nobody dares to touch the code: each points somewhere else.
- **Pick three characteristics.** More than that, and each option looks equally good.
- **Look at the people too.** How many teams, with what experience, and who gets up at night? A style that your team cannot run is the wrong one, however elegant.
- **Take the least that works.** Each extra service, queue or database must be watched and updated for years.

## The styles side by side {beginner}
| Style | Strong at | Weak at |
|---|---|---|
| Layered | simple start, low cost | many teams |
| Modular monolith | clear borders, one transaction | separate scaling |
| Service-based | separate releases by area | shared database |
| Microservices | many teams, uneven load | cost, consistency |
| Event-driven | peaks, new listeners | following one case |
| Pipeline | work in steps | conversation |
| Microkernel | one product, many variants | changing the core |
| Space-based | sudden crowds | cost, conflicts |
- **Read it as a first filter.** The table shows tendencies. A careful team can do well with a style that looks weak here, and the reverse.
- **Look for the opposite.** For the option you like best, name the situation in which it would be wrong. If you cannot, you do not know it well enough yet.
- **Mix on purpose.** One main style, and an exception where the numbers ask for it.

## Conway's law {intermediate}
In 1968 Melvin Conway observed that organisations design systems that copy their own lines of communication.
- **An example.** Three teams build one website. Soon it has three parts, and the awkward places are where the teams rarely talk.
- **Use it.** Decide which structure you want, then arrange the teams so that they fit it. This is known as the inverse Conway manoeuvre.
- **Limits.** Moving people around does not untangle old code by itself. More in [Team Topologies](../team-topologies/02-conways-law-and-why-it-matters.html).

## Replace it piece by piece {intermediate}
Rebuilding everything at once is risky. For a year or two you see no result, the old system keeps changing, and one weekend decides it all. The strangler fig is a plant that grows around a tree until it can stand alone.
<!-- play p-fig -->
- **A door in front.** Send all traffic through a router. At first it passes everything to the old system.
- **Move one part.** Build it new, send a few users there, compare, then send the rest. If it fails, turn the router back.
- **Data is the hard part.** Decide who owns each fact during the move. If both sides can write it, they will disagree.
- **Finish.** Switch the old part off and delete it. Projects often stop shortly before the end, and then pay for two systems for years.
- **Anti-corruption layer.** A translator between new and old. Behind it, the new code uses its own words, and the old names (`CUST_TYP_7`) stay outside. It costs some work and time per call, and can go when the old system does.

## Tests that guard the architecture {advanced}
A fitness function is an automatic check on a characteristic that you care about. The term comes from evolutionary computing, where it scores how close a solution is to its goal.
```python
def test_search_is_fast():
    times = sorted(
        time_one_search() for _ in range(200)
    )
    p95 = times[189]
    assert p95 < 0.3, f"p95 is {p95:.2f} s"
```
- **Other examples.** No module imports another's tables (chapter 2). No service starts without a timeout setting. No page is over 500 kB. The nightly restore of the backup works.
- **Some run in the build, others watch production.** Speed on a build server says little about speed for real users.
- **Expect noise.** Timing tests on shared machines fail by chance. Compare with a base measurement and allow a margin, or people learn to ignore them.
- **Start with one.** Take the rule that was broken last month.

## How to run a decision {advanced}
1. **Write the question in one sentence.** Include the date by which it must be answered.
2. **List at least three options.** One of them is "do nothing for now".
3. **Judge each against your three characteristics.** Use numbers where you have them, and say where you guess.
4. **Try the riskiest assumption.** Two days with a small prototype beat two weeks of debate.
5. **Decide, and name who decided.** Ask those who must live with it first. Agreement by all is welcome and not required.
6. **Record it as an ADR,** with the sign that would make you look again: "when a third team joins", "above 500 orders a minute".
- **Match the effort to the cost of being wrong.** If it can be reversed in a day, take ten minutes.
- **Beware of fashion.** "A famous company does it" tells you about their size and their problems. Ask what they gave up.

## Small steps, always working {advanced}
- **Each step must be worth it alone.** If the budget stops tomorrow, the system should be better than before, not halfway.
- **A typical order.** Tidy the borders inside the monolith. Separate the tables. Take out one part with a clear reason. Learn. Then decide about the next.
- **Separate "deployed" from "used".** Put the new path live but hidden behind a switch, and open it gradually.
- **Pay for the end as well.** Plan the removal of the old code as a task with a name and a date.

## What it means in practice
1. **Write the three characteristics at the top of each design.** If a proposal does not mention them, send it back.
2. **Choose the first piece to move by value and risk.** Something useful, with few ties. Not the login, and not the most tangled part.
3. **Look at the architecture twice a year.** Which signs from your ADRs have appeared?
4. **Explain it to a client like this.** "We renovate room by room while you keep living in the house. Each room is finished before the next, and you can stop after any of them."

## Check yourself
1. One team of five builds a new product with unclear requirements. What is a sensible start?
   - [ ] Microservices, to be ready for growth
   - [x] A modular monolith
   - [ ] Space-based, for peaks
   Why: Borders will move often, and one team gains little from separate releases.
2. What does an anti-corruption layer do?
   - [ ] Repairs damaged data
   - [ ] Blocks attackers
   - [x] Translates between an old model and a new one
   Why: It keeps the ideas and names of the old system from spreading into the new code.
3. Which of these is a fitness function?
   - [x] A build that fails if a module breaks a border
   - [ ] A yearly architecture review
   - [ ] A diagram on the wiki
   Why: It checks a characteristic automatically and gives a clear result. The others depend on people looking.
4. You replace an old system piece by piece, and the money stops halfway. What should be true?
   - [ ] The old system has been switched off
   - [x] Each finished piece already helps
   - [ ] All data is kept in both systems
   Why: That is the main reason for small steps. Value arrives along the way, not at the end.

## Go deeper
- [Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html): Martin Fowler on gradual replacement
- [Architecture styles](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/): a comparison of common styles, with their challenges
- [Conway's Law](https://martinfowler.com/bliki/ConwaysLaw.html): what to do with it, and the [original paper](https://www.melconway.com/Home/Committees_Paper.html) from 1968
- [Building Evolutionary Architectures](https://evolutionaryarchitecture.com/): the site of the book by Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage, with material on fitness functions
- [Is this architecture?](../software-architect-elevator/08-is-this-architecture.html): how to recognise a real decision
