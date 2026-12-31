# Layers and Monoliths
> A monolith is one program that you deploy as a whole. It is a good place to start for most systems, if you keep order inside it.

## One program, one deployment {beginner}
- **Monolith.** All the code is built, tested and released together. It often has one database.
- **It is not an insult.** The word describes how you deploy. A monolith can be tidy or messy inside.
- **What you get.** One thing to run. A call from one part to another is a function call: fast, and it does not get lost on a network. One database transaction can keep orders and stock in step.
- **What you pay.** Everyone releases together. One memory leak can take down all of it. To give one busy part more power, you copy the whole program.
- **Copies are fine.** A monolith can run on ten servers behind a load balancer. "Monolith" does not mean "one machine".

## Layers {beginner}
The most common way to organise the inside. Each layer has one kind of work, and calls go down.
| Layer | Job | Example |
|---|---|---|
| Presentation | talk to the outside | web pages, an API |
| Business rules | decide what is allowed | "at most 8 at a table" |
| Data access | read and save | SQL queries |
- **Why people like it.** Everybody knows it, and you can guess where things are.
- **Layer or tier.** A layer is a division in the code. A tier is a separate machine or process. Three layers can run in one tier.
- **Closed layers.** Each layer may call only the one directly below. Then you can replace a layer, and only its neighbour above notices.
- **Open layers.** A layer may skip those in between. That saves work, but more parts now depend on each other.

## The sinkhole {intermediate}
Sometimes a request falls through every layer and nothing happens on the way. The page asks the rules, the rules ask the data access, and each one passes the same thing on.
- **Some of this is normal.** Showing a list of opening hours needs no rules.
- **Too much is a sign.** If most requests do this, the layers cost effort and give little back.
- **What to do.** Let simple reads skip a layer, and write that down as a rule. Or accept that this small system needs fewer layers.

## Cut by layer or by area? {intermediate}
You can group files by kind of work (all screens together, all rules together), or by business area (menu, orders, staff). The choice decides how far a change spreads.
<!-- play p-slices -->
- **Most requests from the business are about one area.** "Orders need a note field" touches the screen, the rule and the table for orders.
- **Technical changes go the other way.** Replacing the database library touches the data code of each area.
- **A common answer.** Divide by area first. Use layers inside each area, if it is large enough to need them.
- **The ball of mud.** With no rule at all, each part calls any other. It usually grows from quick fixes that were never tidied, not from bad intentions. Every change is then a surprise.

## The modular monolith {advanced}
One deployment, with real borders inside. Each module has a small public front, and everything else in it is private.
- **Own your tables.** Only the orders module reads and writes the orders tables. Others ask its public functions. A separate schema for each module makes this visible.
- **Let a tool guard the border.** People forget rules, and a build does not. In Python, import-linter can refuse an import:
```toml
[tool.importlinter]
root_package = "shop"

[[tool.importlinter.contracts]]
name = "Only orders touches its tables"
type = "protected"
protected_modules = ["shop.orders.tables"]
allowed_importers = ["shop.orders"]
```
- **Foreign keys across modules.** They protect the data now, and they tie the modules together. Many teams keep the number and drop the constraint at the border. That is a real loss, so decide it on purpose.
- **Transactions across modules.** They are allowed here, and they are one of the best reasons to stay in one database. Each one you use is also one more thing to untangle if you split later.
- **It still fails as one.** Modules divide the code and the teams. They do not isolate memory, crashes or releases.

## Why start here {advanced}
- **You do not know the borders yet.** In the first year the business changes its mind often. Moving code between modules takes an afternoon. Moving it between services means new network calls and a data migration.
- **A split has a fixed price.** Many services need automated releases, tracing, and people who can run them. A small product pays this price and gets little for it.
- **The other view.** Some experienced people disagree: discipline inside a monolith is hard, so a messy one may be impossible to split. If you already know the area well, for example when you replace an old system, starting with a few services can work.
- **Reasons to leave.** Teams wait for each other's releases. One part needs very different hardware. One part must stay up when others fail. "It is old" is not on this list.

## What it means in practice
1. **Start with one deployment, divided by business area.** Three to seven modules is plenty for a new product.
2. **Add one automatic check on the borders in the first week.** It is much harder to add once 200 imports already break it.
3. **Count what a change touches.** Look at the last ten changes. If most of them touch every module, the borders are in the wrong place.
4. **Explain it to a client like this.** "We build one shop with clear departments, not seven small shops. If a department outgrows the building later, it can move, because we kept its things together."

## Check yourself
1. Can a monolith run on several servers?
   - [x] Yes, as identical copies
   - [ ] No, that makes it microservices
   - [ ] Only if the layers are open
   Why: The word is about deploying one unit. How many copies you run is a separate choice.
2. Code is grouped by layer. The business wants a new field on orders. What happens?
   - [ ] Only the data layer changes
   - [x] Each layer changes a little
   - [ ] Nothing, layers prevent this
   Why: The field must be shown, checked and saved, and each of these lives in another group.
3. What is the sinkhole problem?
   - [ ] Data that is lost between layers
   - [ ] A layer that nobody maintains
   - [x] Requests that pass through layers which add nothing
   Why: Each layer costs effort. If it only passes things on, that effort is wasted.
4. What does a modular monolith not give you?
   - [x] A crash in one module that leaves the others running
   - [ ] Clear ownership of tables
   - [ ] One transaction over two modules
   Why: It is still one process. If it runs out of memory, all modules stop.

## Go deeper
- [Monolith First](https://martinfowler.com/bliki/MonolithFirst.html): Martin Fowler's argument, with a link to the opposite view
- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html): why layers help, and why they should not be the top level of a large system
- [N-tier architecture](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier): open and closed layers, and layers spread over machines
- [Big Ball of Mud](http://www.laputan.org/mud/): Brian Foote and Joseph Yoder on why messy systems are so common, and how they survive
- [Under Deconstruction: Shopify's monolith](https://shopify.engineering/shopify-monolith): a large company that chose modules over a split, and what was hard about it
