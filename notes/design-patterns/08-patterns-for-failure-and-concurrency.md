# Patterns for Failure and Concurrency
> Other systems will be slow, and many things will happen at once. These patterns keep a small fault small, and keep shared data right.

## Timeout: do not wait for ever {beginner}
- **Problem.** A service you call has stopped answering. Your program waits, and soon every worker is waiting.
- **Idea.** Decide how long an answer is worth waiting for, then give up.
- **Use it when.** On every call that leaves your process. Check the default: Python's Requests library waits without limit unless you set one.
- **Cost.** A choice. Too short, and you give up on good answers. Too long, and it does not protect you.
  Start from measurements. If 99.9% of answers arrive within 300 ms, a limit a little above that is a fair first guess.
- **A timeout is not a "no".** The work may have been done, and only the answer was lost.

## Retry, with patience {beginner}
- **Problem.** Many faults last a moment: a lost packet, a restart.
- **Idea.** Try again a few times. Wait longer each time (backoff), and add chance to the wait (jitter), so that a thousand clients do not come back at the same second.
- **Use it when.** The fault is likely to pass, and it is safe to do the thing twice. An operation is idempotent if doing it twice has the same effect as doing it once.
- **Cost.** More load, just when the other side is weak.
```python
def retry(call, tries=4, base=0.2, cap=5):
    for n in range(tries):
        try:
            return call()
        except TimeoutError:
            if n == tries - 1:
                raise
            top = min(cap, base * 2 ** n)
            time.sleep(random.uniform(0, top))
```
- **Retry in one layer only.** With three tries in each of five layers, one click can become 243 calls at the bottom (3 × 3 × 3 × 3 × 3).
- **Do not retry a mistake.** "Not found" and "not allowed" will not improve. If the answer has a `Retry-After` header, respect it.

## Circuit breaker {intermediate}
- **Problem.** The other side is down for minutes. Every call still waits for its timeout, and adds load.
- **Idea.** Count the failures. After too many, refuse at once for a while (open). Then let a few calls through as a test (half-open). If they work, go back to normal (closed).
- **Use it when.** Faults last longer than a few retries.
- **Cost.** One more thing with a state. It can also cut off users whose calls would have worked, if one breaker covers many servers.
  Amazon's engineers point out that this switching is hard to test, and prefer to limit retries.
<!-- play p-dp-breaker -->

## Bulkhead, rate limiter and fallback {intermediate}
- **Bulkhead.** Named after the walls that divide a ship. Give each dependency its own small pool of threads or connections, so that a slow report service cannot take them all.
  Cost: some capacity stands idle in one pool while another is full.
- **Rate limiter.** Refuse or delay calls above an agreed rate. On the web the usual answer is status 429, "too many requests".
  A token bucket allows short bursts: each call takes a token, and tokens return at a steady pace.
- **Fallback.** Offer something simpler when the real thing fails, such as yesterday's exchange rate, marked as old.
  Cost: a path that seldom runs, and so may be broken when you need it. Practise it, or use a second copy of the real thing.
<!-- play p-dp-bucket -->

## Producer-consumer and thread pool {intermediate}
- **Producer-consumer.** One side puts work in a queue, the other takes it out. Each runs at its own speed.
  Give the queue a limit. `queue.Queue(maxsize=100)` makes a fast producer wait. Without a limit, the memory takes the blow.
- **Thread pool.** A fixed number of workers share a list of tasks. You avoid the cost of new threads, and you control how much runs at once.
```python
with ThreadPoolExecutor(8) as pool:
    pages = list(pool.map(fetch, urls))
```
- **What it is good for.** Waiting: network, disk, databases. In standard Python, one thread at a time runs Python code, so heavy calculation needs processes instead, or separate interpreters since Python 3.14. There is also a separate build of Python without this lock.
- **Traps.** The waiting list in `ThreadPoolExecutor` has no limit. And a task that waits for another task in the same full pool can wait for ever.

## Future and async {advanced}
- **Future.** An object for a result that is not here yet. You can start several, do other things, and collect the answers. JavaScript calls it a promise.
- **Async.** One thread handles many waiting tasks by switching at each `await`. It suits thousands of connections. One slow calculation blocks them all.
```python
async with asyncio.timeout(2):
    async with asyncio.TaskGroup() as group:
        a = group.create_task(stock())
        b = group.create_task(price())
print(a.result(), b.result())
```
- **Keep tasks in a group.** If one fails, `TaskGroup` cancels the others and passes the error on. A lone `create_task` can fail in silence, and may even be removed before it is done if you keep no reference.
- **Cost.** `async` spreads: the callers must be async too.

## Sharing without breaking {advanced}
Two threads read 5, both add 1, both write 6. One addition is lost. There are three cures.
- **Lock, and read-write lock.** A lock lets one in at a time. A read-write lock lets many read together, or one write.
  It pays only when reads are many and not very short. Java has `ReentrantReadWriteLock`. Python's `threading` module has none. A steady stream of readers can starve the writer.
- **Immutable data.** What never changes can be shared without a lock. Make a new version and swap the reference.
  `@dataclass(frozen=True)` is shallow: a list inside it can still change. Cost: copies.
- **Actor.** Each actor owns its data, has a mailbox, and handles one message at a time. Nobody else touches the data, so there is nothing to lock. Erlang and Akka are built on this.
  Cost: errors travel as messages, a mailbox can grow without limit, and two actors that wait for each other still stop.
- **Between machines.** None of these reach beyond one program. There you need the database or a careful protocol. See [Transactions and Locks](../database-fundamentals/07-transactions-and-locks.html).

## What it means in practice
1. **Search for calls without a timeout.** It is often the cheapest gain in reliability you will find.
2. **Combine in this order.** A timeout on each try, few retries with jitter around it, and a breaker or a retry budget to stop the flood. Use a tested library, such as Polly in .NET or resilience4j in Java.
3. **Break it on purpose.** Slow down a dependency in a test, and watch what happens to the pages that do not need it.
4. **Explain it to a client like this.** "If the map service stops, the page opens without a map. Today it would stop the whole shop."

## Check yourself
1. Why add chance to the waiting time between retries?
   - [x] So that clients spread out
   - [ ] To save memory
   - [ ] So that the server can guess who is calling
   Why: Clients that failed together would otherwise return together, and knock the service over again.
2. The breaker is half-open. What does that mean?
   - [x] A few calls are let through as a test
   - [ ] Half of all calls are refused, at random
   - [ ] The service answers at half its speed
   Why: Their result decides whether the breaker closes or opens again.
3. A payment call times out. What do you know?
   - [x] Only that no answer came in time
   - [ ] That the payment was not made
   - [ ] That it is safe to send the payment again
   Why: The payment may have gone through. Send the same payment id again, so that the receiver can recognise it.
4. An actor needs no lock around its data. Why?
   - [x] It handles one message at a time
   - [ ] Its data is copied
   - [ ] Its messages are sent in a fixed order
   Why: Only the actor itself touches its data, and never for two messages at once.

## Go deeper
- [Timeouts, retries and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/): how Amazon does it, and why it is careful with breakers
- [Azure: circuit breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker): states, settings and pitfalls
- [Azure: bulkhead pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead): how to divide the pools
- [Python docs: tasks and task groups](https://docs.python.org/3/library/asyncio-task.html): timeouts, groups and cancellation
- Release It!, by Michael Nygard: made the circuit breaker and the bulkhead known in software
