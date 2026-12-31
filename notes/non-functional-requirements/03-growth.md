# Growth
> Scalability is the ability to handle more work by adding more machines or larger ones, without a redesign. Find the part that fills up first, because the rest does not matter until you fix it.

## Bigger, or more of them {beginner}
A small shop gets busy. It can buy a larger counter, or open a second one.
- **Scale up (vertical).** A bigger machine. Little in the software changes, so it is often the right first step.
  There is a largest machine, moving to it can need a pause, and one machine is still one thing that can break.
- **Scale out (horizontal).** More machines that share the work. It can go much further and can survive the loss of one. It needs something in front to spread the visitors (a load balancer).
- **Scalability is not speed.** Speed is how quick it is today. Scalability is whether it stays that quick when ten times as many people come.
- **"It must scale" is not a requirement.** Say from what, to what, by when, at what speed and for how much money.

## Keep nothing at the counter {beginner}
Sharing work is easy when any server can serve anyone. That fails if a server remembers things about "its" visitors.
<!-- play p-basket -->
- **Stateless.** The server keeps nothing between two requests that it cannot afford to lose. Baskets and sessions live in a shared store, such as a database or Redis, or in a signed cookie.
- **Sticky sessions.** The balancer sends a visitor to the same server each time. It hides the problem, until that server stops or is much busier than the others.
- **The state has to live somewhere.** You moved the hard part to the shared store. That is good, because now it is one place to look after, but it is also the next thing to fill up.

## Find the narrow place {intermediate}
Every system has one part that fills up first: the bottleneck. More of anything else changes little, or makes it worse.
- **Look for it, do not guess.** For each part, check how busy it is, how long the queue in front of it is, and how many errors it gives.
- **Usual suspects.** The database, a lock that everyone needs, a connection pool, a slow partner's service, and limits you forgot you had set.
- **It moves.** Fix one and the next appears. Stop when you reach the target.
- **More servers can hurt.** Ten web servers open ten times as many connections to the same database.
Know the shape of the load too:
| Shape | Example | Answer |
|---|---|---|
| Daily wave | Mondays at 8 | automatic scaling, or enough for the peak |
| Known spike | ticket sale | scale before it, use a waiting room |
| Surprise spike | on the news | caching, refuse politely |
| Steady growth | 5% a month | plan ahead, archive old data |
- **Elasticity.** Growing and also shrinking by itself, so that you pay for what you use. New machines take from seconds to minutes to help, so a sudden rush arrives before they do.
- **Say no early.** When full, answer "busy, try again" at once to some, and serve the rest well. That is load shedding. Trying to serve everyone slowly often ends in serving no one.

## Work it out on the back of an envelope {intermediate}
You need the right number of zeros, not the exact figure. Invented numbers for a group of clinics:
```text
20,000 visits to the site a day
x 15 requests each  = 300,000 a day
half in 2 busy hours
150,000 / 7,200 s   = about 21 a second
x 3 for safety      = about 60 a second

5,000 bookings a day x 2 KB = 10 MB a day
x 365               = about 4 GB a year
```
- **Read the result.** One modest server and one database are likely enough. A design for a million users would be wasted money here.
- **Peak, not average.** 300,000 a day is only 3.5 a second if you spread it evenly. Nobody books at three in the morning.
- **Write your guesses down.** The factor of 3 is a judgement. Check it against real traffic after a month, and measure what one server can handle.

## Why it hurts before 100% {advanced}
A server that is 90% busy sounds well used. But visitors do not arrive evenly, so a queue forms long before it is full.
| How busy | Average time, compared with an empty server |
|---|---|
| 50% | 2 times |
| 80% | 5 times |
| 90% | 10 times |
| 95% | 20 times |
- **Where it comes from.** 1 / (1 - busy), for one server with random arrivals and random job lengths (the M/M/1 model). Several servers on one queue do better, and very uneven jobs do worse.
  You can try the curve in [DDIA, chapter 2](../designing-data-intensive-applications/02-nonfunctional-requirements.html).
- **So plan for room.** A target such as "at most 60% busy at the peak, with one server lost" is an NFR too. The spare part is what buys the speed.

## When more makes it slower {advanced}
Neil Gunther's Universal Scalability Law describes two brakes on adding machines (or users).
<!-- play p-more -->
- **Waiting for a shared thing (contention).** All queue for the same lock or database. The gain shrinks towards a ceiling. This part alone is Amdahl's law.
- **Agreeing with each other (coherency).** Each must keep in step with all the others. This cost grows with the number of pairs, so past a peak the total goes down.
- **How to use it.** Measure throughput at six or more sizes, fit the curve, and see where your peak is before you buy past it. It is a model of the measured range, so be careful beyond it.
- **What helps.** Share less, split the data ([sharding](../designing-data-intensive-applications/07-sharding.html)), and let copies be slightly behind where the business can accept it.

## What it means in practice
1. **State growth as a range.** "From 20 to 60 requests a second within a year, p95 still under 800 ms, at most twice the cost."
2. **Estimate before you design.** Five lines of arithmetic can remove a year of work that nobody needs.
3. **Test at three times today's peak, and with one machine missing.** Note which part gave up first.
4. **Explain it to a client like this.** "Today you would fill a third of it on your busiest morning. If you triple, we add a second machine in a day. Beyond that the database is next, and that is a project."

## Check yourself
1. The database is 95% busy and the web servers are 20% busy. You double the web servers. What is likely?
   - [x] No gain, perhaps slower
   - [ ] About twice the visitors
   - [ ] The database gets quieter
   Why: The database is the bottleneck. More web servers can only send it more work.
2. What makes it safe to stop any web server at any time?
   - [x] Sessions kept in a shared store
   - [ ] Sticky sessions at the balancer
   - [ ] A larger machine
   Why: Nothing is lost with the server, and any other can take over. Stickiness ties people to the one that you stop.
3. By the simple queue model, how does the average time change from 50% busy to 90% busy?
   - [x] It becomes 5 times longer
   - [ ] It becomes 1.8 times longer
   - [ ] It stays the same until 100%
   Why: From 2 times the empty time to 10 times.
4. You add machines and the total throughput falls. Which brake explains that?
   - [x] The cost of keeping them all in step
   - [ ] Waiting for one shared lock, by itself
   - [ ] Too few visitors to keep them busy
   Why: Waiting alone flattens the curve. A curve that goes down needs a cost that grows with every pair.

## Go deeper
- [Neil Gunther: how to quantify scalability](http://www.perfdynamics.com/Manifesto/USLscalability.html): the law, by its author, with worked fits
- [AWS: using load shedding to avoid overload](https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/): how and what to refuse
- [Google SRE book: handling overload](https://sre.google/sre-book/handling-overload/): why requests per second is a poor measure of capacity
- [The Twelve-Factor App: processes](https://12factor.net/processes): the case for stateless servers, in one page
