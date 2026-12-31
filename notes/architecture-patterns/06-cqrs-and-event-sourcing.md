# CQRS and Event Sourcing
> Two ideas that are often sold together. CQRS uses one model to change data and another to read it. Event sourcing keeps every change, and works out the present from the past. You can use either alone.

## Two models: CQRS {beginner}
The letters stand for command query responsibility segregation. In short: writing and reading get different code, and sometimes different storage.
- **An everyday example.** A cafe kitchen works from order slips. The board on the wall shows "ready: 14, 15, 17". Both are about the same orders, arranged for different people.
- **Write side.** Checks the rules: is the table free, is the amount right?
- **Read side.** Answers questions fast, in the shape that the screen needs. It checks nothing and changes nothing.
- **Why split?** One model that must do both can become slow and tangled, when the rules are complex and the screens want something quite different.

## Every change is kept: event sourcing {beginner}
A bank does not store only your balance. It keeps each deposit and withdrawal, and the balance is the sum.
- **Event sourcing.** The stored truth is a list of events: `Baked 6`, `Sold 2`, `ThrownAway 1`. Nothing in the list is changed or removed. The present state is calculated.
- **The usual way.** Store only the present state, "3 left", and overwrite it. That is simpler, and the reasons are gone.
- **What you gain.** A complete history, answers about any past moment, and new views built from old facts.
- **Correct a mistake with a new event.** As in bookkeeping, you add `CountCorrected`, and do not touch the old line.
<!-- play p-replay -->

## CQRS in steps {intermediate}
CQRS has degrees. Take the smallest one that solves your problem.
1. **Separate code, same tables.** Commands go through the rules. Queries are plain SQL straight to the screen. This costs little and is often enough.
2. **Same database, extra read tables.** A table or materialized view that is kept for one screen.
3. **Separate read store.** For example a search index, filled by events. Reads and writes scale apart, and the read side lags behind.
- **The lag is visible.** Ben changes his address and sees the old one. Show the new value from the answer to his command, or tell him that it is being processed. Chapter 9 has more on this.
- **You do not need events for steps 1 and 2.** And no step requires event sourcing.

## Event sourcing in steps {intermediate}
- **Stream.** The events of one thing, such as one order or one kind of bun, in order.
- **To decide, replay.** Load the stream, work out the state, check the rule, add a new event.
```python
def left(events):
    n = 0
    for kind, count in events:
        if kind == "Baked":
            n += count
        elif kind in ("Sold", "ThrownAway"):
            n -= count
    return n
```
- **Projection.** A view made by reading events and keeping the result: "buns left", "waste per week". You can throw it away and build it again.
- **Snapshot.** For a long stream, save the state at event 5,000 and replay only what came after. It is a shortcut that you may delete, never the truth. Many streams are short enough to do without.
- **Why the two ideas meet.** A list of events is poor at questions such as "all open orders in Leeds". So event sourcing nearly always needs projections, and that is CQRS. The reverse does not hold.

## Two at once, and events that age {advanced}
- **Two writers.** Ana and Ben both see one bun left and both sell it. Give each event a number within its stream, and make the pair unique:
```sql
CREATE TABLE events (
  stream   text,
  version  int,
  kind     text,
  body     jsonb,
  PRIMARY KEY (stream, version)
);
```
Both try to write version 8. The second is refused, loads the stream again and sees that nothing is left. This is optimistic concurrency.
- **Rules over many streams are hard.** "Each email address only once" cannot be checked inside one stream. You need a separate table with a unique index, or a check afterwards and a correction.
- **Events live longer than code.** An event from five years ago must still be readable. Add only optional fields where you can. For bigger changes, put a version in the event and convert old ones as you load them (upcasting).
- **A trap when you read by number.** In PostgreSQL a sequence gives out its number before the transaction commits. So event 102 can become visible before 101, and a projection that remembers "I am at 102" misses 101 for good. A good event store product handles this for you. If you build your own, you must.
- **Replaying must not repeat side effects.** Rebuilding a view may not send all the emails again. Keep views apart from actions.

## Personal data, and when not to {advanced}
- **"Never delete" meets the right to be forgotten.** Keep names and addresses outside the events, and refer to them by an ID. Then you can delete them there.
- **Crypto-shredding.** Another way is to encrypt personal fields with one key per person, and destroy the key on request. Whether that counts as deletion is a question for your lawyers. Remember projections, snapshots and backups too.
- **Where event sourcing fits.** Money, stock, bookings, claims: places where the history is part of the business, and people ask "why is it like this?".
- **Where it does not.** Settings, profiles, simple lists. An audit table next to normal tables often gives enough history for much less work.
- **Use it in one area, not for a whole system.** Leaving it later is hard, because every reader depends on the events.
- **CQRS can hurt too.** If the read and write models look nearly the same, you maintain everything twice.

## What it means in practice
1. **Try the cheap version first.** Write queries for your busiest screen as plain SQL, apart from the rules. Measure before you add a second store.
2. **Ask whether the business wants the history.** If nobody can name a question that needs it, store the present state.
3. **Practise a rebuild.** Delete a projection in a test environment and time how long it takes to come back.
4. **Explain it to a client like this.** "We keep the bank statement, not only the balance. It is more work, and it means that we can always show how we got to a number."

## Check yourself
1. Can you use CQRS without event sourcing?
   - [x] Yes, it is only separate models for reading and writing
   - [ ] No, the read side needs events
   - [ ] Only in a NoSQL database
   Why: The first two steps in this chapter use ordinary tables and no events.
2. A projection has a bug and shows wrong totals. What do you do?
   - [ ] Correct the events
   - [ ] Add events that cancel the difference
   - [x] Fix the code and rebuild the view
   Why: The events were right. Only the calculation was wrong, and it can be run again.
3. What does a snapshot change?
   - [ ] What is true
   - [x] How long loading takes
   - [ ] How long events are kept
   Why: It saves replay time. Delete it, and you get the same state from the events.
4. For which of these does event sourcing fit best?
   - [ ] The colour theme of each user
   - [x] Refunds and payments of a clinic
   - [ ] A list of countries
   Why: With money, people ask how a balance came about. The other two have no interesting history.

## Go deeper
- [CQRS](https://martinfowler.com/bliki/CQRS.html): Martin Fowler, with a clear warning about using it too widely
- [Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html): his longer explanation, with the difficult cases
- [Event Sourcing pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing): versions, snapshots and personal data, with advice on when not to use it
- [CQRS pattern](https://microservices.io/patterns/data/cqrs.html): Chris Richardson on read views over several services
