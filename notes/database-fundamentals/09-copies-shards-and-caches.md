# Copies, Shards and Caches
> There are three ways to grow past one machine: copy the data, split it, or remember answers. Each buys capacity with a new way to be wrong.

## A second copy to read from {beginner}
A replica follows the main database (the primary) and repeats each change. It can answer reads, and take over if the main one fails.
<!-- play p-stale-copy -->
- **Lag.** By default most replicas follow a little later. It is often far below a second, and can grow to minutes under load.
- **Read your own writes.** People forgive old data from others. They do not forgive that their own change is gone. Send their reads to the primary for a short time after they save.
- **It does not help writes.** Each replica must repeat all of them.

## Remembering answers {beginner}
A cache keeps a copy of a result in fast memory. Redis is a common choice. The usual pattern is cache-aside: look in the cache, and on a miss read the database and store the answer.
<!-- play p-old-price -->
- **Change the database first, then delete the cached copy.** The other order lets a reader put the old value back in between.
- **Set an expiry time anyway.** A delete can fail, and a slow reader can still store an old value. The time limit caps how long that lasts.
- **The rush.** When a popular entry expires, a thousand requests go to the database at once. Let one refresh it while the others wait, and spread expiry times.
- **Can you live without it?** If the cache restarts empty and the database cannot carry the load, the cache is no longer an extra. Test that.
- **Before a cache, try an index.** A cache hides a slow query. It does not repair it.

## When the main one fails {intermediate}
| Copying | A commit waits for | If the primary dies |
|---|---|---|
| Asynchronous | nobody | the last moments may be lost |
| Synchronous | a replica | nothing confirmed is lost, if that replica takes over |
- **The price of synchronous.** Every commit takes a trip to the other machine. If the only synchronous replica is down, writes stop. So have two, and wait for either.
- **Failover.** A replica is promoted, and programs must connect to the new address. Expect some errors: let your program retry.
- **Two leaders.** The old one may only have been slow. If it comes back and accepts writes, the two histories part. It must be shut out first, which is called fencing.
- **Automatic or by hand?** Use a managed service or a well-known tool. A home-made script tends to fail on the one day it is needed. More in [surviving failure](../cloud-architecture/06-surviving-failure.html) and [DDIA, chapter 6](../designing-data-intensive-applications/06-replication.html).

## Splitting the data {intermediate}
- **Partitioning.** One table in several pieces on the same server, often one per month. Queries for one month read one piece, and removing an old month is quick. A unique rule must include the splitting column.
- **Sharding.** Pieces on different servers. This is the one that lets writes and size grow.
```sql
CREATE TABLE visits (
  clinic_id bigint NOT NULL,
  at        timestamptz NOT NULL
) PARTITION BY RANGE (at);
CREATE TABLE visits_2026_12
  PARTITION OF visits
  FOR VALUES FROM ('2026-12-01')
              TO ('2027-01-01');
```
Sharding costs a lot. Joins and transactions across shards are slow or missing, unique rules hold only inside one, and moving data to rebalance is delicate. First try a better query, a larger machine, a replica and removing old data. One large server goes further than many expect.

## Sharing connections {intermediate}
A PostgreSQL connection is a process on the server, and the default limit is 100. Fifty app servers with twenty connections each ask for a thousand.
- **A pool** keeps a few connections open and lends them out. Most frameworks have one. PgBouncer puts one pool in front of all programs.
- **Smaller is often faster.** A server can only do as many things at once as it has processors and disks. A short queue in the pool beats a crowd in the database.
- **Transaction mode has a catch.** In PgBouncer, you get a connection only for one transaction. Session settings with `SET`, `LISTEN` and session-level locks do not work there.
- **Functions in the cloud** start many copies at once. Put a pooler or a proxy in between.

## Choosing the shard key {advanced}
- **Pick what most queries know.** If nearly every query has a customer number, then shard by customer. Queries without the key must ask every shard.
- **Look for the giant.** One customer with half the traffic fills one shard. Give them their own.
- **Avoid the date.** All of today's writes would hit one shard, while the others wait.
- **Changing it later means moving everything.** [DDIA, chapter 7](../designing-data-intensive-applications/07-sharding.html) shows how data is spread and moved.

## What CAP really says {advanced}
CAP is about one situation: the network between copies breaks, so they cannot talk. Then a system that must act like one up-to-date copy has to refuse some requests. One that answers every request on every working machine may give old answers.
- **Not "pick two of three".** Broken networks are not a choice. The choice is what to do when it happens.
- **Two narrow words.** Consistency here means linearizable: once a write is done, everyone sees it. That is not the C in ACID. Available means every machine that is up must answer, which is stricter than "99.9% uptime".
- **Most products are neither, strictly.** A primary with asynchronous replicas refuses writes on the cut-off side, and its replicas give old reads. Ask about each operation, not for a label.
- **PACELC adds the normal day.** If there is a Partition, choose Availability or Consistency. Else, choose Latency or Consistency. The second half matters more often: a copy on another continent is either waited for, or behind.

## What it means in practice
1. **Climb in order.** Query and index, then a larger machine, then a replica or cache, then partitions, then shards. Each step costs more to run and to undo.
2. **Write down how old each screen may be.** A product page: a minute. A bank balance after a transfer: not at all. That list decides where replicas and caches are allowed.
3. **Practise the failover.** Do it on purpose, in office hours, and watch what the programs do.
4. **Explain it to a client like this.** "We keep a second set of books in another building. It is usually less than a second behind. If the first building burns, we continue from the second and may lose that last second, unless we pay for a slightly slower save."

## Check yourself
1. A user changes their address, reloads, and sees the old one. What is the likely cause?
   - [x] The page was read from a replica
   - [ ] The transaction was rolled back
   - [ ] The index is out of date
   Why: The replica had not yet repeated the change. Send that user's reads to the primary for a moment.
2. Your database cannot keep up with writes. What does another read replica do for that?
   - [x] Nothing, it repeats the same writes
   - [ ] It takes over about half of them
   - [ ] It delays them safely
   Why: Every copy holds all the data. Only splitting the data divides the writes.
3. You change a price. In which order do you act?
   - [x] Save to the database, then delete the entry
   - [ ] Delete the entry, then save to the database
   - [ ] Save to the cache only
   Why: If you delete first, a reader can store the old price again before your save.
4. When does the CAP choice apply?
   - [x] While copies cannot reach each other
   - [ ] On every request, all day long
   - [ ] When a disk is full
   Why: It is about a broken network. On a normal day the trade is delay against consistency.

## Go deeper
- [PostgreSQL: standby servers](https://www.postgresql.org/docs/current/warm-standby.html): replicas, and what synchronous really waits for
- [PostgreSQL: table partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html): when it helps, and its limits
- [Cache-aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside): the steps, and why the order matters
- [Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html): the strict meaning, by the author of DDIA
- [Consistency tradeoffs](https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf): the PACELC article, by Daniel Abadi
