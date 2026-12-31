# Keeping Data Right Across Services
> With one database, a transaction keeps everything in step. With several, you need other means: steps that can be undone, messages that cannot get lost, and receivers that can handle a repeat.

## What you lose when you split {beginner}
A cafe takes an order: take the money, reserve the cake, tell the kitchen. In one database that is one transaction, and either all of it happens or none of it.
- **With three services** each has its own database. The first can succeed and the third fail. Now the money is taken and there is no cake.
- **Eventual consistency.** For a moment the parts disagree, and later they agree again. "Later" is not automatic. Someone must build the part that repairs.
- **The best trick is to avoid it.** If two facts must always agree, keep them in one service. Many problems in this chapter come from a border in the wrong place.

## The dual write {beginner}
The most common mistake: save to the database, then send a message, as two separate actions.
<!-- play p-outbox -->
- **Crash after saving.** The order exists, and nobody hears about it.
- **Turn it around, and it is no better.** Send first, and then the save fails: the kitchen bakes for an order that does not exist.
- **You cannot see it in tests.** It needs a crash in the wrong millisecond. With many orders a day, that day comes.

## Outbox and inbox {intermediate}
Write the message into a table, in the same transaction as the data. A separate process, the relay, sends it afterwards.
```sql
BEGIN;
INSERT INTO orders (id, total)
  VALUES (71, 12.50);
INSERT INTO outbox (id, kind, body)
  VALUES (gen_random_uuid(), 'OrderPlaced',
          '{"order": 71}');
COMMIT;
```
- **Now both exist, or neither.** The message can be late, but it is not lost.
- **It may be sent twice.** The relay can crash after sending and before noting it down. So the receiver must cope with repeats.
- **Inbox.** The receiver stores the ID of each message it has handled, in the same transaction as the work. A known ID is skipped.
- **How to relay.** Ask the table for new rows every second, which is easy, or follow the database's change log, as Debezium does. Clear out old rows either way.

## Saga: undo step by step {intermediate}
A saga is a chain of small transactions, one for each service. If a step fails, the finished steps are undone, usually in reverse order.
<!-- play p-saga -->
- **Compensation.** An action that makes up for an earlier one: a refund, a cancelled reservation. The past is not erased. The customer sees a charge and a refund.
- **Not everything can be undone.** An email has been read, and a cake has been eaten. Put such steps last.
- **The point of no return.** Before it, each step needs a compensation. After it, steps must be repeated until they succeed. In our cafe that point is when the kitchen accepts the order and starts.
- **Compensations can fail too.** They must be repeatable, and someone must be told if they keep failing.
- **Led or not.** An orchestrator can run the saga, or services can react to each other's events (chapter 5). For more than three or four steps, a leader is easier to follow.

## Idempotency keys {intermediate}
Dee presses "Pay", sees nothing and presses again. One payment, or two?
- **The key.** The client makes up one unique ID for this payment and sends it with each attempt. The server remembers the key and the answer, and repeats the answer.
- **The key belongs to the intention, not to the attempt.** A new key for every retry protects nothing.
- **Store it with the work.** Key and payment in one transaction, with a unique index, so that two attempts at the same moment cannot both pass.
- **Some actions need no key.** "Set the status to paid" can be repeated. "Add 10 to the balance" cannot.
- **Check the content.** The same key with a different amount is an error, not a repeat.

## Two-phase commit {advanced}
There is a way to have one transaction over several databases. A coordinator asks everyone to prepare. If all say yes, it tells them to commit.
- **The weak spot.** After "yes", a participant must wait for the verdict and hold its locks. If the coordinator disappears, they stay locked. PostgreSQL warns against leaving prepared transactions open for long, and suggests switching the feature off unless a transaction manager looks after them.
- **Support.** All participants must speak it. Many message brokers and web APIs do not.
- **Where it lives on.** Inside one product. Many distributed databases use a form of it internally, with copies of the coordinator's decision, so that one failure does not block it. More in [DDIA, chapter 8](../designing-data-intensive-applications/08-transactions.html).

## Sagas have no isolation {advanced}
Others can see the half-finished state. The table is reserved, and the payment has not happened yet.
- **Mark it.** Give records a status such as `pending`, and make other code respect it (a semantic lock).
- **Check again at the end.** Before the last step, confirm that what you read at the start still holds.
- **Prefer changes that work in any order.** "Subtract 2" survives another change in between, and "set to 7" does not. But "subtract 2" is unsafe to repeat, so it needs the inbox.
- **Reconcile.** Compare the systems every night and report the differences. Banks do this as well. It finds the bugs that none of the patterns prevented.

## Honest screens {advanced}
- **Say what is true.** "We have received your order" is true at once. "Your order is confirmed" may not be yet.
- **Show the user their own change.** Use the answer of the command, and do not read a copy that may be behind.
- **Ask how long is acceptable.** Statistics can be an hour old. Stock at the till cannot. The business can answer this, and the answer decides the design.
- **Give people a way out.** A page with the status and a number to call prevents a second order.

## What it means in practice
1. **Search for the dual write.** Look for each place that saves and then sends or calls. Those are your candidates for an outbox.
2. **For each step, write down the compensation, before you build it.** If there is none, it goes at the end.
3. **Make receivers safe to repeat from the first day.** Then retries, relays and replays all become harmless.
4. **Explain it to a client like this.** "If a step fails, we refund and cancel, as a shop does. For a few seconds two screens may differ, and we show 'in progress' in that time."

## Check yourself
1. What does an outbox guarantee?
   - [ ] That the message arrives exactly once
   - [x] That the message is stored if, and only if, the data is
   - [ ] That the receiver has handled the message
   Why: Both are in one transaction. The relay may still send it twice, so the receiver must recognise repeats.
2. In a saga, step 3 of 4 fails. What happens to steps 1 and 2?
   - [x] New actions make up for them
   - [ ] The database rolls them back
   - [ ] They stay as they are
   Why: They were committed long ago in their own databases. Only a new action can offset them.
3. Where does the idempotency key come from in a payment?
   - [ ] The server creates one for each request it gets
   - [ ] The app creates one for each attempt
   - [x] The app creates one for each payment, and reuses it
   Why: The server can recognise the second attempt only if it carries the same key.
4. Which step belongs at the end of a saga?
   - [ ] Reserving a table
   - [x] Sending a ticket by email
   - [ ] Blocking an amount on a card
   Why: You cannot take back an email that has been read. The other two are easy to release.

## Go deeper
- [Saga](https://microservices.io/patterns/data/saga.html): Chris Richardson's description, with both ways to lead it
- [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html): the problem, the solution and what it leaves to you
- [Saga design pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga): compensable, pivot and retryable steps, and ways to live without isolation
- [Stripe: idempotent requests](https://docs.stripe.com/api/idempotent_requests): how a large payment API treats repeats
- [Your coffee shop doesn't use two-phase commit](../software-architect-elevator/17-your-coffee-shop-doesnt-use-two-phase-commit.html): the same subject, seen from the counter
