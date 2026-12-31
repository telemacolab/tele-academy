# Data
> One group of words is about keeping today's facts correct. The other is about asking questions of years of them. Much confusion comes from mixing the two.

## Tables {beginner}
- **Database.** An organised store of data, with software that lets many people read and change it safely.
- **Table.** Data of one kind in rows and columns. One row is one thing, such as an order. One column is one fact about it.
- **Schema.** The plan: which tables and columns exist, and which values they accept.
  In PostgreSQL a schema is also a folder for tables, inside a database.
- **Primary key.** The column, or columns, that identify a row. No two rows share it.
- **Foreign key.** A column that points to a row in another table. The database can refuse a value that points nowhere.
- **NULL.** Nothing is known here. It is different from zero and from an empty text.

## Asking questions {beginner}
- **Query.** A question to the database, or an order to change something.
- **SQL (Structured Query Language).** The language of most table databases. You say what you want, and the database works out how.
- **Join.** Putting rows from two tables together where they match.
```sql
SELECT c.name, o.total
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.id = 17;
```
- **Index.** A sorted extra copy of some columns that makes finding rows fast, and writing a little slower. See [Indexes](../database-fundamentals/05-indexes.html).

## Keeping it correct {intermediate}
- **Transaction.** Several changes that count as one. Money leaves one account and arrives in the other, or neither happens.
- **Commit and rollback.** Make the changes of a transaction final, or undo them all.
  A database commit is not the same as a Git commit.
- **ACID.** Four promises about transactions. Atomic: all or nothing. Consistent: the rules still hold. Isolated: others do not disturb it. Durable: once confirmed, it survives a crash.
- **Isolation level.** How far a transaction is shielded from others at the same moment. Many databases do not use the strictest by default. See [transactions](../database-fundamentals/07-transactions-and-locks.html).
- **Normalisation.** Storing each fact in one place, so that it cannot contradict itself.
- **Denormalisation.** Copying facts on purpose to read faster. Now you must keep the copies equal.
- **Migration.** A scripted change to the schema, kept with the code. It also means moving data to another system, so ask which.

## Databases and code {intermediate}
- **ORM (object-relational mapping).** A library that turns rows into objects of your program. It saves typing, and hides the queries it sends.
- **N+1 problem.** One query fetches a list, and then one more runs for each item. With 100 orders that is 101 queries. ORMs make this easy to do by accident.
- **Relational database.** Tables with keys and joins, such as PostgreSQL or MySQL.
- **NoSQL.** A loose name for everything else: documents, key-value pairs, wide columns and graphs.
  Several of them have transactions, and some even speak a kind of SQL. Ask what a product promises, not which family it is in.
- **Cardinality.** How many different values there are. An email column has high cardinality, a yes or no column low.
  In a data model it means something else: how many of one belong to how many of the other, as in one-to-many.

## Two kinds of work {intermediate}
- **OLTP (online transaction processing).** Many small reads and writes that run the business: place an order, change an address.
- **OLAP (online analytical processing).** Fewer, large questions over a lot of history: sales by month and shop.
<!-- play p-term-olap -->
- **Data warehouse.** A separate database for analysis, filled from the others, with tidy tables.
- **Data lake.** Cheap file storage for data in any form. You decide what it means when you read it.
  Without owners and descriptions, it is often called a data swamp.
- **Lakehouse.** Files in a lake, with table features on top, such as transactions.
- **ETL (extract, transform, load).** Take the data out, clean it, then put it in the warehouse.
- **ELT (extract, load, transform).** Put it in raw first, and clean it there. The original stays, so you can do it again.
- **Batch and stream.** Handling data in portions, for example each night, or piece by piece as it arrives.

## Where data comes from and goes {advanced}
- **Fact and dimension.** In a warehouse, fact tables hold events and amounts. Dimension tables say who, what, where and when. Together they form a star schema.
- **CDC (change data capture).** Passing on every change of a database as it happens, usually from its log.
- **Lineage.** The path of a number: from which sources, through which steps. You need it when someone says that the report is wrong.
- **Source of truth.** The one system that is right when copies disagree.
- **Data contract.** An agreement between the team that produces data and those who use it: fields, meaning and how fresh it is.
- **Personal data (PII, personally identifiable information).** Data about a person who can be identified. PII is the American term, and the European "personal data" covers more.
- **Pseudonymised.** Names replaced by codes, with a key kept elsewhere. Under the European GDPR it stays personal data for whoever can use that key.
  For someone who cannot reasonably find out who it is, it may count as anonymous. Ask a lawyer before you rely on that.

## Finding by meaning {advanced}
- **Vector.** A list of numbers. Think of it as a place on a map with hundreds of directions.
- **Embedding.** A vector that a model makes from a text or picture, so that similar meanings lie close together.
  Vectors from two different models cannot be compared.
- **Vector search.** Finding the nearest vectors. To be fast, it usually accepts that it may miss a few.
- **RAG (retrieval-augmented generation).** First look up fitting texts, then give them to a language model with the question. The answer is only as good as what was found.

## What it means in practice
1. **Ask what the data is for.** Running the business and studying it pull a design in opposite directions.
2. **Name the source of truth.** For each important fact, one system. All others are copies.
3. **Ask "which migration?"** Changing a table and moving to another database differ by months.
4. **Explain it to a client like this.** "The till and the bookkeeper need different desks. We copy the sales over, so that a big report cannot hold up the queue."

## Check yourself
1. "Average basket per shop over three years." What kind of work is this?
   - [x] OLAP
   - [ ] OLTP
   - [ ] CDC
   Why: It reads a lot of history and changes nothing.
2. What is the difference between ETL and ELT?
   - [x] Where and when the data is cleaned
   - [ ] Whether it comes in batches or streams
   - [ ] ETL has no transformation
   Why: Same three steps. In ELT the raw data is loaded first, and cleaned inside the target.
3. A page shows 50 orders, and the log shows 51 queries. What happened?
   - [x] An N+1 problem
   - [ ] A missing primary key
   - [ ] A rollback
   Why: One query for the list, and one for each order. A join, or loading them together, fixes it.
4. A clinic replaces names by codes, and keeps the list in a safe. Is the data still personal data for the clinic, under the GDPR?
   - [x] Yes, it is pseudonymised
   - [ ] No, the names are gone
   - [ ] Only if it leaves the clinic
   Why: The clinic holds the list, so it can identify people again.
5. Which word means "all of it or nothing"?
   - [x] Atomic
   - [ ] Durable
   - [ ] Isolated
   Why: Durable is about surviving a crash, and isolated is about others at the same time.

## Go deeper
- [PostgreSQL glossary](https://www.postgresql.org/docs/current/glossary.html): database words, defined exactly
- [OLTP and OLAP compared](https://aws.amazon.com/compare/the-difference-between-olap-and-oltp/): a table of the differences, by AWS
- [pgvector](https://github.com/pgvector/pgvector): vector search in PostgreSQL, with examples
- [Database fundamentals](../database-fundamentals/01-what-a-database-is-for.html): the whole guide
- [DDIA, chapter 1](../designing-data-intensive-applications/01-trade-offs.html): warehouse, lake and source of truth
