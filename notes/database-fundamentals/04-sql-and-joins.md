# SQL and Joins
> SQL describes the result, not the steps. Learn the order in which it thinks, how joins match rows, and what NULL does.

## The order in which SQL thinks {beginner}
You write `SELECT` first, but it is worked out near the end.
| Step | Clause | What it does |
|---|---|---|
| 1 | FROM, JOIN | builds the rows |
| 2 | WHERE | drops rows |
| 3 | GROUP BY | makes groups |
| 4 | HAVING | drops groups |
| 5 | SELECT | works out the columns |
| 6 | DISTINCT | drops repeats |
| 7 | ORDER BY | sorts |
| 8 | LIMIT | cuts |
- **This explains an old puzzle.** `WHERE` cannot use a name that you give in `SELECT`, because that name does not exist yet. `ORDER BY` can.
- **It is the meaning, not the route.** The database may work in any order that gives the same answer.
- **No `ORDER BY`, no order.** Rows may seem sorted for months, then change after an update.

## How joins match rows {beginner}
A join puts two tables side by side and keeps the pairs that fit the condition.
<!-- play p-join -->
```sql
SELECT c.name, o.item
FROM   customers c
LEFT   JOIN orders o
  ON   o.customer_id = c.id;
```
- **Inner** keeps only pairs. **Left** also keeps every row from the first table. **Full** keeps every row from both.
- **Semi and anti** ask "is there a match?" and "is there none?". You write them with `EXISTS` and `NOT EXISTS`.
- **Rows can multiply.** Three orders give Ana three rows. That is correct, and it surprises people who add up afterwards.

## Grouping and counting {intermediate}
```sql
SELECT c.name, count(o.id) AS orders
FROM   customers c
LEFT   JOIN orders o
  ON   o.customer_id = c.id
  AND  o.paid
GROUP  BY c.id, c.name
HAVING count(o.id) < 5;
```
- **`count(*)` counts rows. `count(o.id)` counts values.** For a customer without orders the first says 1 and the second says 0.
- **A condition can undo a left join.** With `WHERE o.paid`, customers without orders vanish, because their `paid` is empty. Put the condition in `ON`, as above.
- **The double sum.** Join orders to their lines and to their payments at once, and each payment repeats for each line. Sum each side by itself first, then join the results.
- **`DISTINCT` as a plaster.** If you need it to remove odd duplicates, the join is probably wrong.

## NULL means unknown {intermediate}
Is an unknown number different from 5? You cannot say, so SQL answers "unknown". `WHERE` keeps only rows where the answer is true.
<!-- play p-not-in -->
- **Test with `IS NULL`.** `phone = NULL` finds nothing, in any row.
- **Compare safely.** `a IS DISTINCT FROM b` treats two empty values as equal. MySQL writes the opposite test as `<=>`.
- **Prefer `NOT EXISTS` to `NOT IN` with a subquery.** One NULL in the list, and `NOT IN` returns no rows, without an error.
```sql
SELECT c.name FROM customers c
WHERE  NOT EXISTS (
  SELECT 1 FROM blocked b
  WHERE  b.customer_id = c.id);
```
- **Sums skip it.** `avg(score)` leaves out empty scores. That is not the same as counting them as zero.
- **Empty text.** Oracle treats `''` as NULL. Most others keep them apart.

## Naming steps and seeing neighbours {advanced}
A common table expression (CTE) gives a step a name with `WITH`. A window function looks at other rows and keeps each row, where `GROUP BY` would fold them into one.
```sql
WITH ranked AS (
  SELECT customer_id, id, total,
         row_number() OVER (
           PARTITION BY customer_id
           ORDER BY ordered_at DESC, id DESC
         ) AS n
  FROM orders)
SELECT customer_id, id, total
FROM   ranked
WHERE  n <= 3;
```
This gives the last three orders of each customer.
- **Why the extra step.** Windows are worked out after `WHERE` and `HAVING`, so you filter on them one level up.
- **Running totals.** `sum(total) OVER (ORDER BY day)` adds as it goes. By default, days that tie are added together. Write `ROWS UNBOUNDED PRECEDING` to go row by row.
- **`lag` and `lead`** fetch the previous and the next row: growth since last month, or gaps in a series.
- **Is a CTE a wall?** PostgreSQL merges a plain one into the main query if it is used once. Since version 12, `MATERIALIZED` forces it to be worked out separately, and `NOT MATERIALIZED` allows merging.

## Queries that walk a tree {advanced}
Who reports to Ana, at any depth? A recursive CTE has a start, then a step that repeats until it finds nothing new.
```sql
WITH RECURSIVE team AS (
  SELECT id, name, 1 AS depth
  FROM   staff WHERE id = 1
  UNION ALL
  SELECT s.id, s.name, t.depth + 1
  FROM   staff s
  JOIN   team t ON s.boss_id = t.id
)
SELECT * FROM team;
```
- **Beware of circles.** If Ana reports to Ben and Ben to Ana, this runs on and on. PostgreSQL 14 and later has a `CYCLE` clause. A limit on `depth` also works.
- **Index the pointer.** Each round looks up `boss_id`, so without an index it reads the whole table each time.
- **Know when to stop.** One query of 200 lines is hard to test. Split it into views, or do a part in code.

## What it means in practice
1. **Say what one row means.** "One row per order line." Say it again after each join. Most wrong totals begin where that sentence changed unnoticed.
2. **Try the empty cases.** A customer with no orders, a NULL, a tie. Three rows of test data find most mistakes.
3. **Read before you change.** Run the `WHERE` of an `UPDATE` as a `SELECT` first, inside a transaction.
4. **Explain it to a client like this.** "The two reports disagree because one leaves out customers who bought nothing. Both are correct. We have to agree on which question we are asking."

## Check yourself
1. You want every customer, also those without orders. Which join, starting from customers?
   - [x] Left join
   - [ ] Inner join
   - [ ] Anti join
   Why: It keeps every row of the first table and fills the missing side with NULL.
2. You left join orders, then write `WHERE orders.paid`. What happens to customers without orders?
   - [x] They disappear
   - [ ] They stay, with a zero
   - [ ] The query fails
   Why: Their `paid` is NULL, which is not true, so the filter drops them.
3. `id NOT IN (2, NULL)`, for the row with id 1. What is the result?
   - [x] Unknown, so the row is dropped
   - [ ] True, because 1 is not in it
   - [ ] An error
   Why: 1 differs from 2, but nobody can say whether it differs from an unknown value.
4. You need each order next to the customer's average. What fits best?
   - [x] A window function
   - [ ] `GROUP BY` customer
   - [ ] `DISTINCT`
   Why: It works out the average and keeps every order. Grouping would leave one row per customer.

## Go deeper
- [PostgreSQL Exercises](https://pgexercises.com/): practice in the browser, from first query to recursion
- [PostgreSQL: window functions](https://www.postgresql.org/docs/current/tutorial-window.html): a short and clear introduction
- [PostgreSQL: WITH queries](https://www.postgresql.org/docs/current/queries-with.html): recursion, circles, and when a CTE is merged
- SQL Antipatterns, by Bill Karwin: common mistakes in queries and tables, and what to do instead
