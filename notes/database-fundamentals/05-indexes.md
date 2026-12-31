# Indexes
> An index is a second, sorted copy of a few columns, with a pointer back to each row. It makes some reads very fast, and every write a little slower.

## What an index is {beginner}
Think of the index at the back of a cookbook. You do not read 400 pages to find "lemon". You look in a short sorted list, and it gives you the page.
- **Without one.** The database reads the whole table and checks every row. This is a full scan (PostgreSQL calls it a sequential scan).
  For a small table that is fine, and often the fastest way.
- **With one.** It walks down a small tree to the right place, then jumps to the rows.
- **Primary key.** Gets an index by itself, because it must be unique and is looked up all the time.
- **Foreign key.** Does not always get one. PostgreSQL leaves it to you, and MySQL's InnoDB creates it.
```sql
CREATE INDEX orders_customer
  ON orders (customer_id);
```

## How a B-tree finds a row {beginner}
The usual kind of index. It is a wide, shallow tree of sorted pages.
<!-- play p-btree-look -->
- **Shallow.** One page can point to hundreds of others, so three or four steps reach any row among millions.
- **Sorted.** That is why one structure answers "equal to", "less than", "between" and "in this order".
- **Not for the middle of a word.** `LIKE 'lem%'` can use the order. `LIKE '%mon'` cannot, just as you cannot find words that end in "mon" in a dictionary.
  In PostgreSQL the first form also depends on the collation, or needs an index made for patterns.

## More than one column {intermediate}
A composite index is sorted by the first column, then by the second inside it, like a phone book: surname, then first name.
<!-- play p-composite -->
- **Order matters.** An index on `(customer_id, ordered_at)` is ideal for one customer's latest orders. It helps little if you only know the date.
  Some databases can jump from one first value to the next (skip scan). PostgreSQL has done this since version 18. It pays only when the first column has few different values.
- **Equal first, range second.** Put columns you compare with `=` before the one you compare with `>` or sort by.
- **One can replace another.** With `(a, b)` you rarely need a separate index on `(a)`.
- **Covering index.** If the index holds every column that the query needs, the table may not be opened at all.
```sql
CREATE INDEX orders_recent
  ON orders (customer_id, ordered_at DESC)
  INCLUDE (total);
```

## Why your index is ignored {intermediate}
The database guesses the cost of each way and takes the cheapest. It is usually right.
- **Too many rows match.** If half the orders are "paid", reading the whole table is cheaper than jumping about. How small a share of the rows a condition picks is its selectivity.
- **The column is wrapped.** `WHERE lower(email) = 'ana@x.org'` cannot use an index on `email`. Index the expression `lower(email)` instead.
- **The types differ.** Comparing a text column with a number can force a conversion on every row.
- **The statistics are old.** After a large import, the guess is based on yesterday's table. Run `ANALYZE`.
- **The table is tiny.** One page is read faster than an index.

## Other kinds of index {advanced}
| Kind | Good for | Example |
|---|---|---|
| B-tree | equal, ranges, sorting | orders by date |
| Hash | equal only | a session key |
| GIN | many values in one field | tags, JSON, words in text |
| GiST | shapes and overlap | nearby places, room bookings |
| BRIN | huge tables in natural order | sensor readings by time |
| HNSW, IVFFlat | nearest in meaning | similar documents |
The names are PostgreSQL's. The last row comes from its pgvector extension. Other databases have similar kinds under other names.
- **Partial index.** Only some rows, for example only open orders. Small, and quick to keep up to date.
- **Unique index.** Also a rule: two bookings for the same seat are refused, even when they arrive at the same moment.
- **Clustered.** In MySQL's InnoDB, and by default for primary keys in SQL Server, the table itself is stored in key order. PostgreSQL keeps rows in a heap, and every index is separate.
  So in InnoDB a long or random primary key makes every other index larger too.

## What indexes cost {advanced}
- **Every write does more work.** An insert must add an entry to each index on the table. In PostgreSQL, an update that changes one indexed column usually adds an entry to all of them.
- **Space.** All the indexes together can be larger than the table.
- **Unused ones.** They still cost, so look for them. PostgreSQL counts the use of each in `pg_stat_user_indexes`. Check the copies you read from as well before you drop one.
- **Building one can block writes.** On a busy PostgreSQL table use `CREATE INDEX CONCURRENTLY`. It is slower, but lets people keep working.

## What it means in practice
1. **Start from the query, not the table.** List the slow and frequent queries, then index what they filter, join and sort by.
2. **Measure before and after.** Use `EXPLAIN (ANALYZE, BUFFERS)` on data of real size. On your laptop with 100 rows, every plan looks good.
3. **Add few and remove old ones.** Each index is a small tax on every write, for as long as it exists.
4. **Explain it to a client like this.** "We are adding a table of contents, so that the search no longer reads the whole book. Saving becomes slightly slower."

## Check yourself
1. You often run `WHERE customer_id = 7 ORDER BY ordered_at DESC`. Which index fits best?
   - [x] `(customer_id, ordered_at)`
   - [ ] `(ordered_at, customer_id)`
   - [ ] One index on each column
   Why: It goes straight to one customer, and the orders there are already sorted by date.
2. 60% of the rows have `status = 'paid'`. You index `status`, and the database ignores it for that value. Why?
   - [x] Reading the whole table is cheaper
   - [ ] The index is broken
   - [ ] Text cannot be indexed
   Why: Jumping back and forth for most of the table costs more than reading it once from start to end.
3. What gets slower when you add an index?
   - [x] Inserts, and updates that touch it
   - [ ] Every read
   - [ ] Nothing
   Why: The index is a copy that must stay correct, so writes must change it too.
4. Which index suits "find articles that contain these three tags"?
   - [x] GIN
   - [ ] Hash
   - [ ] BRIN
   Why: GIN stores each tag separately with the list of rows that have it.

## Go deeper
- [Use The Index, Luke](https://use-the-index-luke.com/): a free guide to indexes for developers, by Markus Winand
- [PostgreSQL: index types](https://www.postgresql.org/docs/current/indexes-types.html): what each kind can answer
- [PostgreSQL: multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html): the exact rule for column order
- [DDIA, chapter 4](../designing-data-intensive-applications/04-storage-and-retrieval.html): how B-trees and log-structured storage work inside
