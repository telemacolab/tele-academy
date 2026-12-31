# Many Machines
> One machine can be full, slow or broken. Using several solves that, and brings a new question: what do you do when they do not agree?

## Words for size and speed {beginner}
- **Node.** One machine, or one running copy of a program, that takes part.
- **Cluster.** A group of nodes that work as one.
- **Distributed system.** Programs on several nodes that work together by sending messages. Messages can be late or lost.
- **Latency.** How long one request takes, or one trip through the network.
- **Throughput.** How much is done in a period, such as 500 orders per minute.
  A lorry full of disks has great throughput and terrible latency.
- **Bandwidth.** The most that a connection could carry. Throughput is what really gets through.
- **Percentile (p99).** p99 = 2 seconds means that 99 of 100 requests took 2 seconds or less. An average hides the slow ones.

## Growing and copying {beginner}
- **Scale up (vertical) or out (horizontal).** Up is a bigger machine. Easy, until there is no bigger one. Out is more machines, which goes further and is harder to run.
- **Replica.** A node with a copy of the same data. If one is lost, others go on.
- **Leader and follower.** The leader takes the changes, and followers copy them. Also called primary and standby. Older texts say master and slave.
- **Failover.** Another node takes over from one that has failed.
- **Shard.** A part of the data that lives on its own node: customers A to M here, N to Z there.
  Replicas hold the same data. Shards hold different data. Large systems use both.
- **Hot spot.** One shard gets most of the work, while others rest.

## Talking without waiting {intermediate}
- **Message.** Data that one program sends to another, without having to wait for it.
- **Queue.** A place where messages wait. Usually each one is handled by one worker, and then it is gone.
- **Event.** A message that says something has happened: "order 17 was paid". A command says that something should happen.
- **Publish and subscribe (pub/sub).** A sender publishes to a topic, and every subscriber gets a copy.
- **Broker.** The server in the middle that keeps and passes on messages, such as RabbitMQ or Kafka.
- **Consumer lag.** How far a reader is behind. If it keeps growing, the reader is too slow.
- **Fan-out.** One request or message causes many others. If one page asks 50 services, it is as slow as the slowest.
- **At most once, at least once.** At most: a message may be lost, and does not come twice. At least: it is not lost, and may come twice. The second is common, so make handling it twice harmless.
- **Exactly once.** Usually this means that the effect happens once, inside one system. Ask where the promise ends. An email that was sent stays sent.
- **Dead letter queue.** Where messages go that failed again and again. Someone must look at it.

## When things go wrong {intermediate}
- **Timeout.** How long you wait before you give up. It does not tell you whether the work was done.
- **Retry with backoff.** Trying again, and waiting longer each time. A little chance in the wait (jitter) keeps clients from returning all at once.
  Without it you may get a retry storm: everybody tries again, and a system in trouble gets even more work.
- **Backpressure.** The slow side tells the fast side to slow down. Without it, queues grow until something breaks.
- **Circuit breaker.** After many failures, stop asking for a while and answer at once with an error or a simpler result. See [patterns for failure](../design-patterns/08-patterns-for-failure-and-concurrency.html).
- **Network partition.** Some nodes cannot reach others, though all are running.
  Many products also say partition for a shard, so check which is meant.

## Do they agree? {advanced}
- **Replication lag.** How far a follower is behind the leader.
- **Strong consistency.** After a change is confirmed, every read shows it, as if there were one copy. Experts call this linearizable.
- **Eventual consistency.** If changes stop, all copies become equal at some point. It does not say when.
<!-- play p-term-eventual -->
- **Read your own writes.** You see at least your own changes. This is often enough to keep people happy.
- **CAP theorem.** During a network partition, a system must give up one: consistency (always the latest) or availability (every node that runs still answers).
  "Pick two of three" misleads. Partitions happen whether you pick them or not, and CAP is silent about normal days.
  The C here is about copies. The C in ACID is about rules inside one database.

## Who is in charge? {advanced}
- **Heartbeat.** A regular "I am still here". When it stops, the node is dead, or only slow. You cannot be sure which.
- **Quorum.** How many must agree before something counts. Often a majority, so two groups cannot both have one.
- **Consensus.** Nodes agree on one value, and it stays, even if some of them fail. Raft and Paxos are ways to do it. With five nodes, two may fail.
- **Split brain.** Two nodes both think they are the leader, and both accept changes. A quorum helps to prevent it.
- **Fencing token.** A number that rises with each new leader. Storage refuses anything with an old number, so a late old leader does no harm.
- **Clock skew.** Clocks of different machines are not quite equal. So the later time does not prove the later event.
- **Logical clock.** A counter passed along with messages. If one event led to another, it gets the lower number.

## What it means in practice
1. **Stay on one machine while it suffices.** Each word in this chapter is something you must otherwise run and understand.
2. **Expect everything twice.** After a timeout you do not know, so you send again. Design for the repeat.
3. **Ask which reads must be fresh.** The bank balance, perhaps. The number of likes, hardly.
4. **Explain it to a client like this.** "All branches get the new price within seconds, and not in the same second. If one must be exact, we ask head office and wait a little longer."

## Check yourself
1. What is the difference between a replica and a shard?
   - [x] A replica holds the same data, a shard another part
   - [ ] A shard is a backup, a replica is in daily use
   - [ ] A replica is always slower
   Why: Copy to survive and to read more. Divide to store and write more.
2. A queue delivers at least once. What must your code handle?
   - [x] The same message twice
   - [ ] Lost messages only
   - [ ] Messages without an owner
   Why: If a confirmation is lost, the message is sent again.
3. The time limit passed without an answer. What do you know about the payment?
   - [x] Nothing certain
   - [ ] It failed at the bank
   - [ ] It succeeded
   Why: Perhaps the request was lost, perhaps only the answer.
4. A cluster of five uses majority consensus. Three nodes are cut off from the other two. Which side can go on?
   - [x] The side with three
   - [ ] Both, each by itself
   - [ ] Neither
   Why: Three of five is a majority. The two know they are not, so they must stop accepting changes.
5. The servers handle more orders per minute than ever, but each customer waits longer. Which words fit?
   - [x] High throughput, high latency
   - [ ] High throughput, low latency
   - [ ] Low bandwidth, low latency
   Why: Throughput counts how many are finished. Latency is how long one waits.
6. What does "eventually consistent" promise about time?
   - [x] No limit
   - [ ] Under one second
   - [ ] By the next day
   Why: Often it is quick. The word itself gives no number, so ask the supplier for one.

## Go deeper
- [Raft](https://raft.github.io/): consensus, with a small cluster you can play with
- [Consistency models](https://jepsen.io/consistency): a map of all the promises between weak and strong
- [Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html): what CAP really says
- [Timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/): how Amazon does it
- [DDIA, chapter 9](../designing-data-intensive-applications/09-trouble-with-distributed-systems.html): networks, clocks and pauses
