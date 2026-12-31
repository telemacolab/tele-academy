# Quality, Delivery and Business
> These are the words of the meeting room. Several sound alike and cost very different amounts, so it pays to ask what is meant.

## What is wanted {beginner}
- **Stakeholder.** Anyone who is affected by the result, or can influence it. Not only those who pay.
- **Functional requirement.** Something the result must do: "a customer can cancel an order".
- **Non-functional requirement (NFR).** How well it does it: how fast, safe, available, easy to change. See [the guide](../non-functional-requirements/01-what-non-functional-requirements-are.html).
- **User story.** A short note about what someone wants and why. It is a reminder to talk, and not a full specification.
- **Acceptance criteria.** The conditions under which one story counts as right.
- **Definition of done.** The list that applies to all work: tested, reviewed, documented.
- **Backlog.** The ordered list of work that could be done. Being on it is no promise.
- **Scope creep.** The work grows bit by bit, while time and money stay the same.

## First versions {beginner}
- **Prototype.** A model to look at or try. Expect to throw it away.
- **PoC (proof of concept).** Answers one question: can this work at all? Nobody outside should depend on it.
- **MVP (minimum viable product).** The smallest version that real users can use, and that teaches you whether they want it.
  A PoC tests the technology. An MVP tests the idea in the market.
- **Pilot.** The real thing for a small group, before everyone gets it.
- **Spike.** A short piece of work with a time limit, done to learn something. Its result is an answer.

## Quality inside {intermediate}
- **Coupling.** How much one part depends on another. High coupling means that one change forces others.
- **Cohesion.** How well the things inside one part belong together. You want high cohesion and low coupling.
- **Technical debt.** Shortcuts and mess in the code that make later work slower. The extra time for each change is the interest.
  It is a comparison, not an account. Not every ugly line needs to be repaid.
<!-- play p-term-debt -->
- **ADR (architecture decision record).** One page: what we decided, why, and what we turned down.
- **Conway's law.** Systems come to look like the organisation that builds them. Three teams tend to give three parts.

## Paper and money {intermediate}
- **RFP (request for proposal).** A buyer describes the need and asks suppliers for offers.
- **SOW (statement of work).** What will be delivered, by when, for how much, and what is not included. It is normally part of a contract.
- **SLA and contract.** The contract is the whole agreement. The SLA, usually one part of it, promises a level of service.
- **API contract.** What an API promises to those who call it. A technical agreement, with no lawyers.
- **Fixed price, or time and materials.** The supplier carries the risk of a wrong estimate, or the buyer does. With a fixed price, each change needs a change request.
- **ROI (return on investment).** What you gain compared with what you put in: gain minus cost, divided by cost.
- **TCO (total cost of ownership).** All costs over the whole life: licences, hosting, people, training, and leaving.
- **Capex and opex.** Money for things you buy and keep, and money for running costs. Renting cloud is mostly opex. Accountants decide the details.
- **Build or buy.** Make it yourself, or pay for a finished one. Bought software also needs people to fit it in and look after it.
- **Lock-in.** How much it would cost to leave. Some is normal. Know the price before you sign.

## Going live {intermediate}
- **UAT (user acceptance testing).** People from the business check that it fits their work. It is a last check, not the place to find basic bugs.
- **Go-live.** The moment when real users start. Hypercare is the first weeks after, with extra people close by.

## How fast are we really? {advanced}
- **WIP (work in progress).** Things started and not finished. More of it makes each one slower.
- **Lead time.** From the wish, or the order, until it is delivered.
- **Cycle time.** From the start of the work until it is finished. Teams measure from different points, so ask which.
  DORA's change lead time is narrower: from commit to running in production.
- **DORA metrics.** Five measures of software delivery, from a research programme. Three for speed: change lead time, deployment frequency, and recovery time after a failed deployment. Two for trouble: change fail rate and rework rate.
  Many texts still list the original four. Use them for a team to improve, not to rank people.
- **Bus factor.** How few people would have to leave before a project is stuck. One is a warning.

## Is it working? {advanced}
- **KPI (key performance indicator).** A number you watch to see whether things are healthy.
- **OKR (objectives and key results).** A goal for a period, with a few measurable results that show you reached it.
  A KPI says how it is. An OKR says what you want to change.
- **Churn.** The share of customers who leave in a period. Code churn is something else: how often the same code is changed again.
- **Sunk cost.** Money that is gone, whatever you decide. It is no reason to continue.
- **Opportunity cost.** What you could have done instead with the same people and time.
- **Goodhart's law.** When a measure becomes a target, people serve the measure, and it stops telling the truth.

## What it means in practice
1. **Ask "PoC or MVP?" before the first estimate.** Nobody should be surprised that the demo cannot go live.
2. **Turn debt into days.** "Each change here takes three days longer" is something a business can weigh.
3. **Write down what is not included.** It prevents more quarrels than the list of what is.
4. **Explain it to a client like this.** "The purchase price is the smaller part. Let us look at five years, with the people who run it and the cost of leaving."

## Check yourself
1. "The page must load within two seconds for 95% of visits." What is this?
   - [x] A non-functional requirement
   - [ ] A functional requirement
   - [ ] A definition of done
   Why: It says how well, not what.
2. You do not know whether two systems can talk to each other. What do you need first?
   - [x] A PoC
   - [ ] An MVP
   - [ ] UAT
   Why: One technical question, no users. An MVP asks whether people want it.
3. Which combination do you want?
   - [x] Low coupling, high cohesion
   - [ ] High coupling, high cohesion
   - [ ] Low coupling, low cohesion
   Why: Things that belong together sit together, and depend little on the rest.
4. "We have already spent 400,000, so we cannot stop now." What is the mistake?
   - [x] Sunk cost
   - [ ] Scope creep
   - [ ] Lock-in
   Why: The money is gone either way. Only what comes next should count.
5. A bad part of the code has not been touched for two years. Should it be cleaned first?
   - [x] Probably not, it costs no interest
   - [ ] Yes, the oldest debt comes first
   - [ ] Yes, all debt must be repaid
   Why: You pay interest when you change code. Clean where you work often.
6. Which document says what is delivered, when, and at what price?
   - [x] The SOW
   - [ ] The SLA
   - [ ] The ADR
   Why: The SLA is about the level of service, and an ADR is a technical decision.

## Go deeper
- [DORA metrics](https://dora.dev/guides/dora-metrics/): the five, with how to use and misuse them
- [Technical debt](https://martinfowler.com/bliki/TechnicalDebt.html): the comparison, explained with days of work
- [The Scrum Guide](https://scrumguides.org/scrum-guide.html): backlog and definition of done, from the source
- [Minimum viable product](https://agilealliance.org/glossary/mvp/): where the word comes from
- [Accelerate, chapter 2](../accelerate/02-measuring-performance.html): measuring delivery
