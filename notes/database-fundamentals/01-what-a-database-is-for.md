# What a Database Is For
> A database is a program that keeps shared facts correct while many people read and change them at the same time.

## Why not a file or a spreadsheet {beginner}
A cafe keeps its stock in a file. It works well, until two people change it in the same minute.
<!-- play p-last-save -->
- **Sharing.** A file is usually saved as a whole, so the last save wins. A database changes one fact at a time and puts clashing changes in order.
  Online spreadsheets merge edits to different cells. Two people who change the same cell still overwrite each other.
- **Rules.** A cell accepts "twelve", "12 " or nothing at all. A database can refuse what does not fit.
- **Half-finished work.** If the power fails in the middle of a save, a file may be damaged. A database is built to come back with the work either done or not done.
- **Size.** One Excel sheet ends at 1,048,576 rows. Databases hold billions, and find one row without reading the rest.
- **When a file is enough.** One person, one writer, little data: settings, a quick list, a calculation. A database brings upkeep, so do not add one for its own sake.

## Tables, rows and keys {beginner}
Most databases are relational. They keep facts in tables that point to each other.
| Word | What it is | In the cafe |
|---|---|---|
| Table | one kind of thing | orders |
| Row | one of them | order 7 |
| Column | one fact about it | total |
| Primary key | the value that names a row | order number |
| Foreign key | a pointer to another row | customer number |
```sql
CREATE TABLE customers (
  id    bigint PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL UNIQUE
);
CREATE TABLE orders (
  id          bigint PRIMARY KEY,
  customer_id bigint NOT NULL
              REFERENCES customers (id),
  total numeric(10,2) NOT NULL
              CHECK (total >= 0)
);
```
The description of all tables and rules is the schema. Ana's name is written once, in `customers`. Her orders only point to it.

## Asking with SQL {beginner}
SQL is the language of relational databases. You say what you want, and the database works out how to get it.
```sql
SELECT name, total
FROM   orders
JOIN   customers
  ON   customers.id = orders.customer_id
WHERE  total > 20
ORDER  BY total DESC;
```
- **Four everyday verbs.** `SELECT` reads, `INSERT` adds, `UPDATE` changes, `DELETE` removes.
- **Mind the `WHERE`.** An `UPDATE` or `DELETE` without one touches every row in the table.
- **A standard, with dialects.** The basics work in most products. Dates, text functions and newer features differ.

## Rules the database keeps {intermediate}
A constraint is a rule in the schema. Every program that writes must obey it.
<!-- play p-refuse -->
- **Why not only in the program?** Two requests can both check "is this email free?", both hear yes, and both save. A unique rule in the database stops the second one.
- **Scripts count too.** Imports, repair scripts and next year's app do not run your app's checks. They do meet the constraints.
- **A gap to know.** A `CHECK` passes when its answer is unknown, so an empty value slips through. Add `NOT NULL` as well.
- **The cost.** Each rule adds a little work to a write, and some rules are hard to express. Keep friendly messages in the program, and the last line of defence in the database.

## Who talks to whom {intermediate}
- **Client and server.** The database usually runs as a server. Your program is the client. It opens a connection over the network, sends SQL and gets rows back.
- **Connections are not free.** Each one takes memory and some time to set up. Programs keep a few open and reuse them. That is a pool, explained in [chapter 9](09-copies-shards-and-caches.html).
- **Distance adds up.** At 1 ms per trip, 200 small queries one after another cost 200 ms of waiting alone. Ask for more in one go.
- **Embedded.** SQLite has no server. It is a library inside your program that reads and writes one file. It suits phones, small tools and tests. Only one writer can work at a time.

## Daily work and big questions {advanced}
Two kinds of work want opposite things from the same data.
| | Daily work (OLTP) | Big questions (OLAP) |
|---|---|---|
| Example | place one order | sales per month |
| Touches | a few rows | millions of rows |
| Needs | many small changes, correct | large scans, fast |
| Stored | row by row | column by column |
- **Why columns.** A yearly total needs one column out of thirty. A column store reads only that one, and similar values next to each other compress well. Changing one single row is the price.
- **Do not mix them by accident.** One heavy report can fill the memory and slow the checkout. First move reports to a copy. Later, consider a separate warehouse.
- **A copy is behind.** Data in a warehouse is as fresh as the last load. Agree on "how old may this number be?" before you pick the tool.
- **One source of truth.** For each fact, name the one place where it is changed. Everything else is derived and can be rebuilt. See [DDIA, chapter 1](../designing-data-intensive-applications/01-trade-offs.html).

## What it means in practice
1. **Ask who else writes.** One writer and little data: a file may do. Several writers, or facts you must not lose: use a database.
2. **Put the hard rules in the schema.** Keys, `NOT NULL`, unique and foreign keys first. They are cheap now, and hard to add once bad data is in.
3. **Keep heavy reports away from the checkout.** A read copy is the simplest first step.
4. **Explain it to a client like this.** "A spreadsheet is a sheet of paper that we pass around. A database is a clerk at a desk: everyone can ask at once, and the clerk refuses entries that break the rules."

## Check yourself
1. Ana and Ben both open the same file, change different lines and save. What is the usual result?
   - [x] The first save is overwritten
   - [ ] Both changes are kept
   - [ ] The file refuses the second save
   Why: Each save replaces the whole file with that person's copy, and the last one wins.
2. What does a foreign key protect you from?
   - [x] An order for an unknown customer
   - [ ] Two customers with the same email
   - [ ] A negative total
   Why: It demands that the row it points to exists. The other two need a unique rule and a check.
3. The app already checks that an email is free. Why add a unique constraint?
   - [x] Two requests can check at once
   - [ ] The app cannot compare emails well
   - [ ] It makes the check optional
   Why: Between the check and the save, another request can slip in. Only the database sees both.
4. Why do warehouses store data by column?
   - [x] Big questions need few columns
   - [ ] Single changes become much faster
   - [ ] It removes the need for SQL
   Why: They skip the columns that the question does not mention. Changing one row is slower, not faster.

## Go deeper
- [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html): tables, queries and joins from zero, by the makers
- [SQLBolt](https://sqlbolt.com/): short SQL lessons with exercises in the browser
- [When to use SQLite](https://www.sqlite.org/whentouse.html): an honest page about when a file on disk beats a server, and when not
- [PostgreSQL: constraints](https://www.postgresql.org/docs/current/ddl-constraints.html): every kind of rule, with examples
