# Transactions and Locks
> A transaction makes several changes count as one. How well it protects you from other people's changes depends on a setting that few teams have read.

## All of it or none of it {beginner}
Move 50 from Ana's account to Ben's. That is two changes. A crash in between must not lose the money.
```sql
BEGIN;
UPDATE accounts SET balance = balance - 50
WHERE  id = 1;
UPDATE accounts SET balance = balance + 50
WHERE  id = 2;
COMMIT;
```
The promises are known as ACID:
- **Atomic.** All changes happen, or none. `ROLLBACK` undoes the ones made so far.
- **Consistent.** The declared rules hold at the end. This is partly your job: the database cannot know a rule that nobody wrote down.
- **Isolated.** Work that runs at the same time does not get mixed up. How strictly depends on the level.
- **Durable.** After "committed", it survives a crash. [Chapter 8](08-storage-and-recovery.html) shows how.
Without `BEGIN`, most databases treat each statement as its own transaction.

## Two people at the same moment {beginner}
Five tickets are left. Ana sells 1 and Ben sells 2, at two desks.
<!-- play p-two-tills -->
| Problem | What you see |
|---|---|
| Dirty read | a change that is later undone |
| Non-repeatable read | the same row, twice, with two values |
| Phantom | new rows in the same search |
| Lost update | your save wipes out mine |
| Write skew | two correct changes that together break a rule |
Write skew is the sneaky one. The rule: one doctor must stay on call. Two are. Each sees the other's name and signs off at the same moment. Each changed only their own row, and now nobody is on call.

## Ways to stop a lost update {intermediate}
- **Let the database do the sum.** Read and write are one step:
```sql
UPDATE events SET free = free - 2
WHERE  id = 9 AND free >= 2;
```
Then check how many rows changed. Zero means there were not enough.
- **Lock the row first (pessimistic).** `SELECT ... FOR UPDATE` makes others wait until you finish. Good when clashes are common and the work is short.
- **Check a version (optimistic).** Good when a person thinks for minutes. No lock is held:
```sql
UPDATE events
SET    free = 3, version = 18
WHERE  id = 9 AND version = 17;
```
Zero rows means someone was faster. Load it again, and decide what to do.

## Isolation levels, product by product {intermediate}
The names come from the SQL standard. What they do differs.
| Product | Default | Good to know |
|---|---|---|
| PostgreSQL | Read committed | fresh view per statement |
| MySQL (InnoDB) | Repeatable read | can still lose an update |
| SQL Server | Read committed | readers and writers may block |
| Azure SQL | Read committed | readers do not wait |
| Oracle | Read committed | top level still allows write skew |
| SQLite | Serializable | one writer at a time |
- **Snapshot.** You see the data as it was at the first query of your transaction. PostgreSQL calls this level repeatable read.
- **Serializable.** The result is as if the transactions had run one after another. It also stops write skew.
- **Stricter levels say no more often.** PostgreSQL ends a transaction with error 40001 when it cannot keep the promise. Your program must run the whole transaction again, with its reads.

## Versions and locks {intermediate}
- **Many versions (MVCC).** An update writes a new version of the row and keeps the old one for a while. In PostgreSQL, readers do not block writers, and writers do not block readers.
- **Writers still wait for each other.** Two changes to the same row: the second waits until the first commits or rolls back.
- **Keep it short.** No emails, no calls to other systems and no waiting for a person inside a transaction. Locks stay until the end, and old versions cannot be cleaned up.

## Waiting in a circle {advanced}
Ana holds row 1 and wants row 2. Ben holds row 2 and wants row 1. This is a deadlock.
<!-- play p-lock-order -->
- **The database steps in.** PostgreSQL, MySQL and SQL Server notice the circle and end one of the transactions.
- **Prevent it.** Take locks in one fixed order, such as lowest number first. Sort the rows before you update them.
- **Expect it anyway.** Catch the error, wait a short random time and run the transaction again.

## A job queue in a table {advanced}
Several workers take jobs from one table, and no two should take the same one.
```sql
UPDATE jobs
SET    state = 'busy',
       lease_until = now() + interval '5 min'
WHERE  id = (
  SELECT id FROM jobs
  WHERE  state = 'new'
     OR (state = 'busy'
         AND lease_until < now())
  ORDER  BY id
  LIMIT  1
  FOR UPDATE SKIP LOCKED)
RETURNING *;
```
- **`SKIP LOCKED`** passes over rows that another worker is taking. Without it, the workers queue for the same first row. PostgreSQL, MySQL 8 and Oracle have it.
- **The lease.** If a worker dies, its job comes back after five minutes. So a slow job may run twice. Make jobs safe to repeat.
- **One commit for both.** Save the order and its "send email" job in one transaction, and neither exists without the other. A separate queue product cannot do that by itself.
- **Limits.** Done jobs leave dead rows, so clear them out. For very high volume, or many different readers, use a real broker.
Across several databases you need other tools. See [DDIA, chapter 8](../designing-data-intensive-applications/08-transactions.html).

## What it means in practice
1. **Look up your isolation level today.** Then find each place that reads a value, thinks, and writes it back. Those are the risky ones.
2. **Write rules as constraints where you can.** A unique rule or an exclusion rule stops double bookings at any level.
3. **Retry whole transactions.** Deadlocks and 40001 are normal under load, not signs of a broken system.
4. **Explain it to a client like this.** "Two clerks could sell the last seat at the same second. We make the second one wait or try again, so you never have to call a guest to apologise."

## Check yourself
1. Two programs read stock 5, subtract their sale and write the result. One sale vanishes. What is this called?
   - [x] A lost update
   - [ ] A phantom
   - [ ] A deadlock
   Why: The second write is based on an old value and covers the first one.
2. A user edits a form for ten minutes. How do you protect the row?
   - [x] A version number, checked on save
   - [ ] A row lock for as long as they type
   - [ ] A longer timeout
   Why: A lock held for ten minutes blocks everyone else. The version finds the clash only when there is one.
3. Two transfers deadlock again and again. What removes the cause?
   - [x] Lock the accounts in the same order
   - [ ] Allow more connections at a time
   - [ ] Use a faster disk
   Why: If everybody starts at the lowest number, no circle can form.
4. Which level also prevents write skew?
   - [x] Serializable in PostgreSQL
   - [ ] Repeatable read in PostgreSQL
   - [ ] Read committed
   Why: A snapshot lets both see the old state and change different rows. Serializable notices the dependency.

## Go deeper
- [PostgreSQL: transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html): what each level allows, with worked cases
- [PostgreSQL: explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html): row locks, table locks and deadlocks
- [MySQL: isolation levels](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html): how InnoDB reads and locks
- [Jepsen: MySQL 8.0.34](https://jepsen.io/analyses/mysql-8.0.34): an independent test that shows what repeatable read lets through
