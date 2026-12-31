# Services and Microservices
> Splitting a system into services lets teams release on their own. In exchange, function calls become network calls, and one database becomes many.

## What a service is {beginner}
Imagine a market hall in place of one large shop. The baker, the fishmonger and the florist each have their own stall, till and stock. If the florist closes for a day, you can still buy bread.
- **Service.** A program that runs by itself, does one job for others, and is reached over the network.
- **Microservices.** A system made of many such services, each built around one business ability and owned by one team.
- **The main benefit.** Each can be changed and released without asking the others. If that is not true, most of the benefit is gone.
- **"Micro" is misleading.** The number of lines says little. A good size is one that a team can own, with a border that rarely moves.

## Its own data {beginner}
- **One owner.** Only the orders service touches the orders data. Everyone else asks it, or listens to what it announces.
- **Why so strict?** A shared table is a hidden contract. If five services read it, you cannot rename a column without five teams.
- **It need not be a separate server.** Private tables or a private schema on a shared server also work. The rule is about access, and separate servers add isolation at a higher price.
- **What you lose.** No join over two services, and no single transaction over both. Chapter 9 is about living with that.

## One word, two meanings {intermediate}
For the sales team a "product" has a photo and a price. In the warehouse it has a weight and a shelf. One shared `Product` class for both grows until nobody dares to touch it.
- **Bounded context.** An area in which each word has one meaning, and one model fits. The term comes from domain-driven design.
- **Good borders.** Listen to how people talk. Where the same word starts to mean something else, there is often a border.
- **Bad borders.** A "database service" or a "validation service". Those are layers with a network in between, and nearly every change touches several.
- **Start from what must be right at once.** If two facts must agree at every moment, keep them in one service.

## The middle road: service-based {intermediate}
There are more than two choices.
| | Service-based | Microservices |
|---|---|---|
| Size | a few large services | many small ones |
| Data | often shared | each its own |
| Needs | moderate automation | strong automation |
- **Few, large services.** Often a handful, each covering a whole area such as orders or stock.
- **Why it is popular.** Most work stays within one service and one transaction, yet areas can be released separately.
- **Watch the shared database.** Group the tables by owner, and let each service write only its own.

## The distributed monolith {intermediate}
The worst of both: many services that must be released together. Try to make one.
<!-- play p-stalls -->
- **Signs.** A calendar for joint releases. A test environment that needs all services at once. A shared library with business rules that all must update on the same day.
- **Usual causes.** Shared tables, borders drawn by technical layer, and contracts changed without a transition.
- **The way out is often to merge.** Two services that always change together are one service. Joining them is a repair.

## What must be in place first {advanced}
- **Automatic releases.** With 20 services, a release by hand becomes someone's full-time job.
- **Monitoring and tracing.** One click may pass through six services. Without an identifier that travels along, you cannot find the slow one.
- **Fast set-up.** A new service with logs, alarms and access rights should take hours, not weeks.
- **People on call who know it.** The team that builds a service should be able to run it.
- **Design for partial failure.** Something is always down somewhere. Decide what the page shows when the reviews service does not answer.
- **Local cost.** Each call adds network time, and each service has its own memory, certificates and updates.

## Teams, and when to go back {advanced}
- **More services than people is a warning.** If one team owns twelve, it has the cost of separation without the independence.
- **Teams come first.** Services mirror how teams talk to each other (Conway's law, chapter 10). If you split the code but keep one team per technical layer, each feature still waits for three teams. See [Team Topologies](../team-topologies/06-choose-team-first-boundaries.html).
- **A small step first.** Take one service out of the monolith, run it for a few months, and count what it cost.
- **Going back is allowed.** In 2023 a team at Prime Video described joining the parts of one video-monitoring tool into a single process. Their data had been travelling between steps through storage, and they reported over 90% lower infrastructure cost. This was one tool, not the whole of Prime Video, so it does not show that services are wrong. It shows that parts which exchange large amounts of data belong together.

## What it means in practice
1. **Write down the reason to split, and how you will see that it worked.** For example: "Orders can release daily without waiting for Stock."
2. **Test independence.** Can this service go live this afternoon, alone? If not, find out what holds it.
3. **Keep old and new contracts alive together for a while.** Then callers can move when it suits them.
4. **Explain it to a client like this.** "Separate stalls let each trader open and rebuild when they like. But now we need signs, deliveries and rules between them, so it pays once the hall is busy."

## Check yourself
1. What is the strongest reason to choose microservices?
   - [ ] The code will be faster
   - [x] Several teams must release without waiting for each other
   - [ ] Each service can use a new language
   Why: Independent change is the main gain. Network calls make most things slower, not faster.
2. Each of six services has its own code, and all read the same tables. What is most likely?
   - [x] A column cannot change without all six
   - [ ] Each service is independent
   - [ ] The data will be inconsistent
   Why: The shared schema is a contract between all of them. Sharing does keep the data consistent, and it costs independence.
3. "Customer" means something else in Billing than in Support. What do you do?
   - [ ] Build one Customer class with all the fields
   - [ ] Force both to use Billing's meaning
   - [x] Give each its own model, linked by an ID
   Why: These are two contexts. Each model stays small, and the ID connects them.
4. Two services change together in nine of ten releases. What is the sensible step?
   - [ ] Add a queue between them
   - [x] Merge them
   - [ ] Split them further
   Why: They behave as one unit already. The network between them only adds cost.

## Go deeper
- [Microservices](https://martinfowler.com/articles/microservices.html): the article by James Lewis and Martin Fowler that described the style
- [Microservice Prerequisites](https://martinfowler.com/bliki/MicroservicePrerequisites.html): what an organisation needs before its first service
- [Database per service](https://microservices.io/patterns/data/database-per-service.html): the ways to keep data private, and the drawbacks
- [Lessons from the Prime Video case](https://www.networkworld.com/article/972298/6-lessons-from-the-amazon-prime-video-serverless-vs-monolith-flap.html): what the team changed, and how people read too much into it
- Building Microservices, by Sam Newman, and Domain-Driven Design, by Eric Evans: borders, data and teams in depth
