# Query Plans and Tuning
> The database guesses how many rows each step will give, and picks a route from that guess. Most slow queries are a wrong guess, or a question asked too often.

## What a plan is {beginner}
You ask for a result. A part of the database called the planner compares several routes, puts a price on each, and takes the cheapest. `EXPLAIN` shows its choice.
```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders
WHERE  customer_id = 7;
```
```text
Index Scan using orders_customer
  (cost=0.42..12.60 rows=10)
  (actual time=0.03..0.05
   rows=9.00 loops=1)
  Buffers: shared hit=12
```
- **`cost`** is the planner's own unit, not milliseconds. The second number is the cost to the last row.
- **Compare the two `rows`.** The first is the guess, the second is what happened. Here 10 and 9, which is fine.
- **`loops`** says how often the step ran. Time and rows are averages for one loop, so multiply.
- **`Buffers`** counts pages: `hit` came from PostgreSQL's memory, `read` from outside it. Since version 18, `ANALYZE` shows them by itself.
- **`ANALYZE` really runs the query.** For a `DELETE`, wrap it in `BEGIN` and `ROLLBACK`.

## Ways to read a table {beginner}
| In the plan | What it does | Good when |
|---|---|---|
| Seq Scan | reads every page | many rows match |
| Index Scan | walks the tree, fetches rows | few rows match |
| Index Only Scan | answers from the index | all columns are in it |
| Bitmap Scan | lists pages first, then reads them in order | something in between |
A sequential scan is not a mistake by itself. Look for one that reads a million rows and keeps ten: `Rows Removed by Filter` tells you. The cure is usually an [index](05-indexes.html).

## The same small question, 200 times {beginner}
Often every single query is fast, and there are far too many. The program loads 200 orders, then asks for each customer. That is 1 + 200 trips, the N+1 problem.
- **It hides.** Tools that turn rows into objects (ORMs) may load the linked row when you touch it. The loop looks innocent.
- **Find it.** Count the queries per page, or look for one statement with a huge number of calls.
- **Fix it.** Join, or fetch all at once: `WHERE id = ANY(...)`. Most ORMs have a setting for loading links in advance.

## Three ways to join {intermediate}
- **Nested loop.** For each row on the left, look up its partners on the right. Superb for a few rows and an index. Terrible for many.
- **Hash join.** Read one side into a table in memory, then run the other side past it. Good for large sets, and only for "equal to".
- **Merge join.** Walk through two sorted lists side by side. Good when both are already in order.
<!-- play p-wrong-guess -->
None is best. The choice depends on the number of rows, and before the query runs that number is a guess.

## Where the guess comes from {intermediate}
The database keeps statistics from a sample: how many different values, which are common, how the rest is spread.
- **Old.** After a large load, run `ANALYZE`. A background job does it too, but maybe not before your next query.
- **Linked columns.** It assumes that conditions are independent. City "Paris" and country "France" together look far rarer than they are. PostgreSQL can learn the link:
```sql
CREATE STATISTICS addr_city_country
  (dependencies, mcv)
  ON city, country FROM addresses;
ANALYZE addresses;
```
- **Hidden from view.** A function around a column, or a value from another table, leaves only a rough default.
- **Errors multiply.** Wrong by 10 in one step and by 10 in the next is wrong by 100 after the join. Read a plan from the inside out, and find the first step where guess and reality part.

## Page 500 of a long list {intermediate}
`OFFSET 9980 LIMIT 20` reads 10,000 rows and throws 9,980 away.
<!-- play p-next-page -->
Keyset pagination remembers the last row that was shown, and starts right after it.
```sql
SELECT id, ordered_at, total
FROM   orders
WHERE  (ordered_at, id) < ($1, $2)
ORDER  BY ordered_at DESC, id DESC
LIMIT  20;
```
- **It needs a full order.** Add the primary key at the end, so that two orders in the same second cannot swap places. Index both columns.
- **What you lose.** No jump to page 37, only "next". `OFFSET` is fine for a short list that people do want to jump in.
- **Counting is work too.** "Page 1 of 48,213" makes the database count everything that matches. "More" is often enough.

## Memory for sorting and hashing {advanced}
In PostgreSQL, `work_mem` is the memory for one sort or one hash. The default is 4 MB, and a hash may take twice that. What does not fit goes to disk, which is slower.
- **The sign.** `Sort Method: external merge  Disk: 96000kB` in the plan, or a hash with more than one `Batches`.
- **Careful with the big knob.** The limit holds for each operation, not for each user. With 100 connections, 3 sorts each and 64 MB, the worst case is about 19 GB.
- **Raise it for one job.** `SET LOCAL work_mem = '256MB';` inside the transaction of the nightly report.
- **Or avoid the sort.** An index in the right order needs no sorting at all.

## Plans that change overnight {advanced}
- **Same query, different value.** A customer with 3 orders and one with 3 million need different routes. For prepared statements, PostgreSQL may switch to one general plan after five runs, if it looks about as cheap. `plan_cache_mode` can stop that.
- **The `LIMIT` trap.** For "newest 10 with a rare status", it may walk the date index and hope to meet ten soon. If they are all old, it reads nearly everything. An index on `(status, ordered_at)` ends the gamble.
- **Look at the total.** The `pg_stat_statements` extension adds up time for each kind of query. A 5 ms query that runs a million times a day costs more than a nightly one of ten minutes.
- **Hints.** Oracle, MySQL and SQL Server let you steer the planner. PostgreSQL 19 adds an extension for it, `pg_plan_advice`. It helps in an emergency, and it stays behind when the data has changed.
- **Percentiles and load.** How to judge "fast enough" is in [non-functional requirements, chapter 2](../non-functional-requirements/02-speed.html).

## What it means in practice
1. **Sort by total time, then start at the top.** A few statements usually cause most of the load.
2. **Read the plan before you change anything.** Find the step where the guess is wrong, or where most rows are thrown away. Change one thing, then measure again.
3. **Test on real sizes.** Copy the volume and the spread, with invented people in place of real ones. Small tables hide every problem in this chapter.
4. **Explain it to a client like this.** "The database is like a driver with an old map. We do not need a bigger car. We need to update the map, and to stop making 200 trips where one would do."

## Check yourself
1. A plan says `rows=1`, and the actual count is 80,000 in a nested loop. What do you look at first?
   - [x] The statistics behind the guess
   - [ ] The memory and size of the server
   - [ ] The network
   Why: It chose that route for one row. With a better guess it would probably have picked another.
2. A page runs 201 queries of 1 ms each. What helps most?
   - [x] Fetch the linked rows in one query
   - [ ] An index on every column of both
   - [ ] More memory for sorting
   Why: Each query is already quick. The number of trips is the problem.
3. Why is `OFFSET 100000` slow, even with an index?
   - [x] It must walk past all the skipped rows
   - [ ] The index cannot be used for sorting
   - [ ] It locks the skipped rows
   Why: The number tells it how many to skip, not where to begin.
4. You set `work_mem` to 1 GB for everyone. What is the danger?
   - [x] Many sorts use up the memory
   - [ ] Queries stop using indexes
   - [ ] Writes are no longer saved safely
   Why: The limit is per operation, and one query can have several.

## Go deeper
- [PostgreSQL: using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html): how to read a plan, step by step, by the makers
- [Fetching the next page](https://use-the-index-luke.com/sql/partial-results/fetch-next-page): offset against keyset, with several databases compared
- [Nested loops and the N+1 problem](https://use-the-index-luke.com/sql/join/nested-loops-join-n1-problem): how ORMs cause it, and how to see it
- [PostgreSQL: statistics used by the planner](https://www.postgresql.org/docs/current/planner-stats.html): what it knows about your data
