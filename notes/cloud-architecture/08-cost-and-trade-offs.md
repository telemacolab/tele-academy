# Cost and Trade-offs
> A cloud bill is the sum of thousands of small design decisions. Good architecture makes them on purpose, and says what was given up for each.

## How the bill arises {beginner}
In a cloud, an engineer spends money with a line of code. There is no purchase order. Most bills come from four meters.
- **Time.** Servers, databases and load balancers, by the second or the hour, used or not.
- **Space.** Every gigabyte you keep, each month. Old snapshots and forgotten disks count too.
- **Requests.** Each call to a function, a queue or a store. One is almost free, a billion are not.
- **Movement.** Data that leaves the cloud or a region, and often data between zones.
Add support, licences, and the logs that you keep. On some bills the watching costs more than the thing that is watched.

## Three easy savings {beginner}
- **Turn it off.** Test systems that run only in office hours, 50 of the 168 hours in a week, cost 70% less for computing.
- **Right-size.** Look at what the server really uses over some weeks, then take a smaller one. Look at memory too, not only at CPU.
- **Clean up.** Disks without a server, old snapshots, idle addresses, load balancers with nothing behind them.
Do these before you sign any contract, or you will promise to pay for waste.

## Three ways to pay {intermediate}
| Way | Price | Fits |
|---|---|---|
| On demand | full | short or unknown work |
| Commit, 1 or 3 years | lower | steady work |
| Spot | lowest | work that may stop |
<!-- play p-commit -->
- **Commitment.** You promise to use or to spend an amount each hour. AWS advertises savings of up to 72%. Real ones are usually lower. The risk is that your needs change and the promise does not.
- **Spot.** Spare capacity, sold cheaply. The provider can take it back with 30 seconds to two minutes of warning. Good for video work, tests and batch jobs that save their progress. Bad for your only database.

## Pay for use, or for being ready {intermediate}
<!-- play p-idle-price -->
- **Scale to zero.** Functions and some containers and databases cost nothing for computing while nobody comes. The first visitor afterwards waits a little.
- **The turning point.** Paying per request is dear once the traffic is high and steady. Calculate it with your own numbers, and add the hours of the people who look after servers.
- **Unit cost.** The total says little. "Four cents per order, down from six" tells the business that growth is healthy.

## Money as a team habit {intermediate}
FinOps is the practice of engineers, finance and product people deciding together about the value of what is spent. The FinOps Foundation describes three phases that repeat.
- **Inform.** Who spends what? This needs tags, small labels such as `team`, `system` and `env`. Refuse to create things without them, because adding tags later is slow work. Not every cost can carry a tag, so agree how to share the rest.
- **Optimize.** Better prices and less waste.
- **Operate.** Budgets, rules and a regular look. Set an alarm for unusual spending. Billing data arrives hours late, so an alarm is not a brake.
The cheapest moment is the design review. Ask what it costs per month, and what it costs at ten times the traffic.

## Pillars that pull {advanced}
AWS, Azure and Google Cloud each publish a well-architected framework, a list of good questions. They share five pillars: reliability, security, cost, operations and performance. AWS and Google Cloud add sustainability. No design is best at all of them.
| You choose | You gain | You pay with |
|---|---|---|
| A second region | reliability | cost, complexity |
| Inspect all traffic | security | speed, cost |
| A smaller server | cost | room for a rush |
| Keep all logs | operations | cost, privacy |
| A cache | performance | data that may be old |
| One shared cluster | cost | separation between teams |
- **Write down what you gave up.** A short decision record: the choice, what it costs, and what would make you change your mind. See [choosing and changing](../architecture-patterns/10-choosing-and-changing.html).
- **Some things are not for sale.** Law and basic security set a floor. Trade above it.
- **The greenest server is one you do not run.** Turning off, right-sizing and a cleaner region cut both the bill and the emissions. They do not always agree: spare servers for safety use power too.

## Lock-in and more than one cloud {advanced}
- **Lock-in is a cost of switching, and it has degrees.** A container is easy to move. A database with special features is hard. The hardest are often the data itself, the permissions and what your people know.
- **Avoiding it also costs.** If you use only what all clouds share, you build by hand what you could have rented. Pay for that when the chance of moving, times the pain, is worth it.
- **Good middle ground.** Open formats and standards (SQL, Kubernetes, OpenTelemetry), your own data exports, and a thin layer around the few special services.
- **Multi-cloud, good reasons.** You bought a company, a law asks for it, or one provider has something you need. Each system then lives in one place.
- **Multi-cloud, weak reason.** Running one system across two clouds for reliability. You double the skills, the security work and the data copying, and the part that joins the two can fail as well. Several zones, then a second region, usually come first.
- **Hybrid.** It is often a long journey and sometimes the destination. Then plan for it as a permanent state.

## What it means in practice
1. **Show each team its own bill.** Every week, with the cost per order or per user beside it.
2. **Clean, right-size, then commit.** Begin with a promise below your lowest night, and raise it when you know more.
3. **Put a price on each option.** In every design, give two choices with their monthly cost, at today's traffic and at ten times as much.
4. **Explain it to a client like this.** "We can have it safer, faster or cheaper. We can improve one, and I can tell you what it takes from the others. Which matters most for this system?"

## Check yourself
1. Your servers never go below 10 at night and reach 40 at noon. What is a safe first commitment?
   - [x] About 10
   - [ ] About 25, the average
   - [ ] 40, to be sure
   Why: Those 10 are busy every hour, so no promised hour is lost. Go higher when you have measured how long the rest runs.
2. Which work is right for spot servers?
   - [ ] The payment service
   - [x] Turning old videos into a new format
   - [ ] A database without a copy
   Why: If a server is taken away, another one can do that video again. Nobody is waiting.
3. The bill rose by 30%, and the number of orders by 60%. What does that say?
   - [ ] The system wastes money
   - [ ] Nothing can be said
   - [x] Each order became cheaper
   Why: 1.3 divided by 1.6 is about 0.81, so an order now costs roughly 19% less.
4. A manager wants the web shop on two clouds at once, "so that it never fails". What is the best first answer?
   - [ ] Agree, two are safer than one
   - [x] Compare it with several zones
   - [ ] Refuse, it is impossible
   Why: Several zones, and then a second region, cover most failures for far less work. Two clouds add complexity, which causes failures of its own.

## Go deeper
- [FinOps Framework](https://www.finops.org/framework/): principles, phases and who does what
- [AWS Well-Architected](https://aws.amazon.com/architecture/well-architected/): six pillars, with questions for a review
- [Azure: trade-offs of cost optimization](https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/tradeoffs): how saving hurts the other pillars, and how to notice
- [Google Cloud Well-Architected Framework](https://docs.cloud.google.com/architecture/framework): the same ground from a third side
- Cloud FinOps, by J.R. Storment and Mike Fuller: the standard book on the subject
