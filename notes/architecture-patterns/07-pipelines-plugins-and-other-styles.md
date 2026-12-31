# Pipelines, Plugins and Other Styles
> Not every system is a set of layers or services. These styles each fit one kind of problem very well, and you will often meet them as a part of something larger.

## Pipe and filter {beginner}
A photo is uploaded. It is checked, made smaller, blurred where there is a number plate, and saved. Each step takes something in, changes it and passes it on.
- **Filter.** One step. It knows its input and output, and nothing about its neighbours.
- **Pipe.** The connection between two steps: memory, a file or a queue.
- **Why it works.** You can test a step alone, change the order, or add one in the middle. Unix commands are the classic example.
<!-- play p-belt -->
- **The slowest step sets the pace.** Extra workers elsewhere do nothing for it.
- **Not for conversation.** If a user must answer halfway, or steps need to go back and forth, a pipeline is the wrong shape.

## Plugins: the microkernel {beginner}
A small core does the minimum, and plugins add the rest. Browsers and code editors work this way.
- **Core.** Starts up, finds plugins, and offers them fixed points where they can join in.
- **Plugin.** Adds one feature, or one variation, such as the tax rules of one country.
- **When it fits.** Many customers want the same product with differences. Without plugins, the code fills up with `if customer == ...`.
- **The hard part is the contract.** Once others write plugins, each change to the core's promises can break their work. Keep the promises few, and give them a version.
- **One bad plugin.** In the same process, it can crash or slow the whole program. A common answer is to run plugins apart from the core. Visual Studio Code, for example, runs them in an extension host.

## Client and server, or peer to peer {intermediate}
- **Client-server.** One side asks, the other answers and holds the truth. The web works like this. It is simple to control, and the server is the place that can be overloaded.
- **Peer to peer.** Every participant is both. Large file sharing and some video calls use it. Capacity grows with the number of people, but there is no single place to check, update or switch off.
- **In between.** Many "peer to peer" systems still use a server to help people find each other. More in [computer networking](../computer-networking/02-application-layer.html).

## Serverless {intermediate}
You hand over functions, and the provider runs them when something happens. There are servers, but they are not yours to look after.
- **You pay per use.** With no visitors, the functions themselves cost little or nothing. With steady heavy traffic, a machine of your own is often cheaper.
- **It grows by itself, up to a limit.** Then the next thing breaks. A thousand copies of a function can open a thousand database connections, so put a connection pooler or a queue in between.
- **Cold start.** After a quiet time, or when a crowd needs extra copies, a call waits while a new copy starts.
- **No memory between calls.** Keep state outside the function. Functions also have a maximum running time, so long jobs need another form or must be cut up.
- **As a style.** It pushes you toward small steps joined by events. Then chapter 5 applies in full. For the running side, see [ways to run your code](../cloud-architecture/02-ways-to-run-your-code.html).

## Space-based {advanced}
For sudden, extreme crowds, such as the minute when concert tickets go on sale. The database is usually what gives way, so this style takes it out of the path of each request.
- **How.** Each copy of the application keeps the data it needs in memory. The copies share changes with each other. A separate process writes to the database later.
- **What you gain.** You can add copies quickly, and no request waits for the database.
- **What you risk.** Two copies may sell the same seat before they hear from each other. If copies fail before the change is written, it can be lost.
- **Cost.** Complex, expensive in memory, and hard to test at real size. First try cheaper answers: a cache, a queue at the door, or a waiting room.
- **A typical mixture.** Browse from memory, and reserve the seat itself in one place that decides.

## Lambda and kappa {advanced}
Two shapes for large amounts of data. The names have nothing to do with AWS Lambda.
| | Lambda | Kappa |
|---|---|---|
| Paths | batch and stream | stream only |
| Correct a bug | run the batch again | replay the stream |
| Main cost | same logic twice | long storage of events |
- **Lambda.** A fast path gives a quick estimate, and a slow path gives the exact answer hours later. The same calculation is written twice, and the two tend to drift apart.
- **Kappa.** One path. To correct a mistake, start a second job from the beginning of the log and switch over when it has caught up.
- **Today.** Some tools run one program over both old and live data, which removes much of the reason for two paths. If a report is needed once a day, a nightly job is still the plainest answer. See [batch processing](../designing-data-intensive-applications/11-batch-processing.html).

## What it means in practice
1. **Look at the shape of the work first.** Steps in a row, one product with many variations, a crowd at one moment: each of these points to a style.
2. **Find the slowest step before you add machines.** Measure each step separately.
3. **Use a style for one part.** A normal web application with one image pipeline is a perfectly good design.
4. **Explain it to a client like this.** "It is an assembly line. We can add people at the slow station without rebuilding the factory, but adding them at the fast one changes nothing."

## Check yourself
1. A pipeline has steps of 1, 2 and 6 seconds, one worker each. You add a worker to the 2-second step. What happens to the total output?
   - [x] Nothing
   - [ ] It doubles
   - [ ] It rises by a third
   Why: The 6-second step still lets one item through every 6 seconds. Work now waits in front of it.
2. 40 customers use one product, each with their own invoice rules. Which style fits?
   - [ ] Space-based
   - [x] Microkernel
   - [ ] Peer to peer
   Why: The core stays the same for all, and each invoice rule set is a plugin.
3. What is a common surprise when serverless functions grow quickly?
   - [ ] They stop and must be restarted by hand
   - [ ] They share one memory
   - [x] The database runs out of connections
   Why: The functions scale and the database does not. The limit moves to the next part of the chain.
4. What is the main complaint about the lambda architecture?
   - [ ] It cannot handle live data
   - [x] The same logic is built twice
   - [ ] It loses old events
   Why: The batch and stream paths must agree, and they are often written with different tools.

## Go deeper
- [Pipes and Filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters): with notes on repeated messages, order and size
- [Microkernel architecture](https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ch03.html) and [space-based architecture](https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ch05.html): the opening pages of two chapters by Mark Richards
- [Serverless Architectures](https://martinfowler.com/articles/serverless.html): Mike Roberts on benefits and drawbacks. Its product limits are old
- [Questioning the Lambda Architecture](https://www.oreilly.com/radar/questioning-the-lambda-architecture/): the 2014 article by Jay Kreps that proposed kappa
- [Big data architectures](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures): both shapes side by side
