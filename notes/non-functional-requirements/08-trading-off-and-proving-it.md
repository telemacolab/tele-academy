# Trading Off and Proving It
> You cannot have the best of everything. Choose the few qualities that matter most, say what you give up for them, and arrange a proof for each before you build.

## Qualities pull against each other {beginner}
A shop window with thick bars is safe and unfriendly. Software is the same.
| More of this | Often costs |
|---|---|
| Security | ease of use, some speed |
| Speed, by caching | fresh data |
| Availability, by spares | money, complexity |
| Ability to change | some speed, more parts |
| Fast delivery | polish, or later repairs |
<!-- play p-dials -->
- **Often, not always.** Some pairs help each other. Small releases improve both speed of delivery and stability. A simpler page is quicker and easier to use.
- **Each decision touches several qualities.** So judge the set, and not one choice at a time.

## Choose what comes first {beginner}
- **Pick three.** For each part of the system, name the three qualities that would make the client choose someone else. Everything else gets a "good enough" line.
- **Compare in pairs.** "If the payment check is down, do we stop the sale or take the risk?" People answer that easily. "Rate security from 1 to 5" gives you five fives.
- **Limits first, then wishes.** A limit must be met, for example the law. After that, buy as much of a wish as the money allows.
- **Write the loser down.** "We accept that a slot can be up to 5 seconds old." A decision without a loser was not a decision.

## A tree of scenarios {intermediate}
The SEI's Architecture Tradeoff Analysis Method (ATAM) is a structured review of a design with the people who have a stake in it. Its most useful tool also works in an afternoon: the utility tree. Take a quality, split it, and write a scenario at the end of each branch. Then give two marks: importance to the business, and difficulty.
| Scenario | Importance | Difficulty |
|---|---|---|
| Monday rush, p95 under 2 s | High | Medium |
| Server lost, no booking lost | High | High |
| New visit type in 2 days | Medium | Low |
| Second language in a month | Low | Medium |
- **Start with High and High.** That is where a wrong design hurts. Build a small trial for it first.
- **Sensitivity point.** A choice that strongly moves one quality, such as the length of a time limit.
- **Trade-off point.** A choice that moves two qualities in opposite directions, such as how long data stays in the cache. These deserve a written decision.
- **The full method is heavy.** It has nine steps, an outside team and several days. Keep it for systems where a mistake is very costly.

## One page is enough {intermediate}
Give each requirement the same few lines. This form fits on a card:
```text
ID and name   P1  Booking page speed
Quality       Performance
Requirement   p95 under 2 s, phone on 4G
Condition     60 requests/s, one server lost
Why           Patients phone us when slow
Proof         k6 test, each night
Live check    Real visits, 30 days
If missed     Speed work before features
Owner         Ben
Review        Every 6 months
```
- **"Why" saves you in a conflict.** "If missed" makes it real. "Owner" makes sure that somebody looks.
- **Keep the list short.** Ten to fifteen cards for a small product.

## Let the build keep the promise {advanced}
A target that is checked once, at delivery, starts to slip the next day. A fitness function is an automatic check that a quality still holds.
<!-- play p-gate -->
- **Quick ones at each change.** Module rules, contrast, page weight, known holes in libraries.
- **Slow ones on a schedule.** Load tests each night or week, restore tests less often.
- **Continuous ones in production.** SLOs on real traffic.
- **Leave a margin.** Load tests vary from run to run. If a check fails at random, people learn to ignore it. Compare several runs, and stop only on a clear miss.

## A worked example: the clinic {advanced}
A small clinic: 3 doctors, 1 front desk, 6,000 patients, about 80 visits a day. All figures are invented, and yours will differ. The clinic chose its three: safe data, bookings that are correct, and ease for older patients.
| Quality | Agreed target | Proof |
|---|---|---|
| Speed | p95 under 2 s on a phone, at 10 requests/s | load test each week |
| Growth | same at 3 times that load | stress test before launch |
| Availability | 99.5% of booking attempts work, per quarter | live SLO |
| Recovery | RPO 1 hour, RTO 4 hours | timed restore, twice a year |
| Correctness | no double booking, ever | rule in the database, race test |
| Access | staff use 2 factors, own records only | automatic tests |
| Privacy | no reason for the visit stored, logs kept 1 year | data review, yearly |
| Ease | 9 of 10 patients over 65 book alone in 4 min | watched test with 20 |
| Accessibility | WCAG 2.2 AA for the whole booking | tools, plus an outside audit |
| Change | new visit type by the clinic itself | tried at handover |
| Cost | under 150 a month to run | bill alert at 120 |
- **What they gave up.** No second region: a rare bad day may cost half a day, and there is a paper list as a plan B. No online chat.
- **Why 99.5% is fine.** That is about 11 hours in a quarter if it is all downtime, and the clinic can answer the phone. 99.99% needs automatic recovery and people on call, far beyond this budget.
- **Why a rule in the database.** Two people can press at the same moment. With fixed slots, a unique rule on doctor and start time refuses the second one, whatever the code does.
- **What is still open.** Local law may require records to be kept for years. The clinic asks its lawyer before the retention time is fixed.

## Accept it, then keep looking {advanced}
- **Agree on the test before you build.** Who runs it, on which environment, with how much data, and how many tries.
- **Some need time.** You cannot prove 99.5% a quarter on delivery day. Accept with a period of live measurement, for example 60 days, and link part of the payment to it.
- **Put the consequences in words.** Fix, discount or accept in writing. A miss without a rule becomes a quarrel.
- **Review twice a year.** Is the load what you guessed? Did the law change? Which target was never close, and could be cheaper?

## What it means in practice
1. **Hold one workshop of two hours.** Nine qualities, one scenario each, two marks. Leave with three winners and a list of what you accept.
2. **Fill in a card for each requirement that survives.**
3. **Automate the checks that you can, from the first week.** They are cheapest when there is little to test.
4. **Explain it to a client like this.** "Here is one page with eleven promises. For each one you see how we prove it, what it costs, and what we chose not to promise."

## Check yourself
1. The client says that all nine qualities are top priority. What do you do?
   - [x] Ask them to choose between two at a time
   - [ ] Design for the highest level of each
   - [ ] Choose the three yourself, in silence
   Why: Concrete pairs show the real order.
2. A longer cache time makes pages quicker and data older. What is it, in ATAM's words?
   - [x] A trade-off point
   - [ ] A risk theme
   - [ ] A stimulus
   Why: One choice moves two qualities in opposite directions.
3. How do you accept "99.5% per quarter" at delivery?
   - [x] With a period of live measurement
   - [ ] With one load test on the last day
   - [ ] With a signed statement from the team
   Why: Availability shows only over time. A load test says something about speed and limits.
4. The nightly speed check fails at random twice a week. What is the best next step?
   - [x] Compare several runs and set a clear margin
   - [ ] Remove the check, since it is unreliable
   - [ ] Ask people to run it again until it is green
   Why: The signal is useful, but too noisy.

## Go deeper
- [SEI: the ATAM collection](https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/): the steps and the results of a full review
- [SEI: Quality Attribute Workshops](https://www.sei.cmu.edu/library/quality-attribute-workshops-qaws-third-edition/): how to collect scenarios before there is a design
- [Thoughtworks: fitness function-driven development](https://www.thoughtworks.com/insights/articles/fitness-function-driven-development): checks in the pipeline, with examples
- [Architecture Patterns, chapter 10](../architecture-patterns/10-choosing-and-changing.html): choosing a structure that fits these targets
- Building Evolutionary Architectures, by Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage: the book that spread the idea of fitness functions
