# Types of Databases
> Each type makes some questions easy and others hard. Choose by the questions you will ask, and start with fewer than you think.

## Why there are so many {beginner}
A drawer of cards, a shelf of folders and a map all store facts. Each answers a different question fast.
- **Relational.** Facts in tables that point to each other. Flexible: you can ask questions nobody planned for. PostgreSQL, MySQL, SQL Server, Oracle.
- **NoSQL.** A loose name for most of the others. It says what they are not, so ask which kind.
- **No free win.** A type becomes fast at one thing by giving up something else: joins, strict rules, or cheap changes.

## The family at a glance {beginner}
| Kind | Good for | Examples |
|---|---|---|
| Relational | business facts, mixed questions | PostgreSQL, MySQL |
| Document | things read as a whole | MongoDB, Firestore |
| Key-value | one item by its key | DynamoDB, Redis |
| Wide-column | huge writes, known queries | Cassandra, Bigtable |
| Graph | many steps along links | Neo4j |
| Time-series | readings over time | InfluxDB, TimescaleDB |
| Search | words, typos, ranking | Elasticsearch, OpenSearch |
| Vector | nearest in meaning | pgvector, Qdrant |
| Warehouse | sums over billions of rows | BigQuery, Snowflake |
| In-memory | very quick, small data | Redis, Memcached |
| Embedded | data inside one program | SQLite, DuckDB |
The borders blur. PostgreSQL stores documents and vectors, DynamoDB also holds documents, and several products fit two rows.

## The shape decides what is easy {intermediate}
Below are the same six orders, stored in three ways.
<!-- play p-shape -->
- **Document.** One order, with its lines and address, is one JSON-like document. Good when you read and save the whole thing together. Facts shared by many documents get copied, and each copy must be kept right.
- **Flexible schema.** The database may not demand the same fields in each document. The rules still exist. They move into every program that reads.
- **Key-value.** The database may not look inside the value. Very quick and easy to spread over machines, as long as you know the key.
- **Wide-column.** You design one table per question, and copy data between tables. In Cassandra there are no joins, so a new question often means a new table.
- **Transactions.** Do not assume "NoSQL has none". MongoDB and DynamoDB both offer changes to several items as one unit. They cost more than a change to one item.

## The specialists {intermediate}
- **Graph.** Links are stored as first-class facts. It shines when the number of steps is large or unknown: "who is connected to whom, up to six steps away?" For two or three fixed steps, joins do well.
- **Time-series.** Readings arrive in time order and are rarely changed. The database groups them by time, compresses them, and drops old ones cheaply.
- **Search.** For each word, a list of the documents that contain it. It ranks results and forgives typos. It is nearly always a copy: Elasticsearch shows new documents about a second later by default.
- **Vector.** Text or images become long lists of numbers, and near means similar. Fast vector indexes are approximate: they may miss a close match, and you tune how often.
- **Warehouse.** Columns, not rows, on many machines. Excellent for large sums, poor for many small updates. You often pay by data read or time used.
- **In-memory.** Speed, because the disk is out of the way. Redis can also write to disk, but with snapshots alone the newest writes are lost in a crash.

## Start with one PostgreSQL {advanced}
For most new business systems, one relational database is the calm choice. PostgreSQL also covers many neighbours: `jsonb` for documents, full-text search, vectors through the pgvector extension, and a simple job queue.
```sql
CREATE TABLE products (
  id    bigint PRIMARY KEY,
  name  text NOT NULL,
  extra jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX ON products USING gin (extra);

SELECT name FROM products
WHERE  extra @> '{"vegan": true}';
```
- **What you gain.** One backup, one set of access rights, one thing to learn, and all changes in one transaction.
- **When it is not enough.** Writes beyond what one large machine can take. Reports over many terabytes. Search quality as a main feature of your product. A phone that must work offline. Users on several continents who all need fast writes.
- **When a managed key-value store fits first.** Huge or very uneven traffic, a few fixed questions, and a team that wants no servers to size.
- **Measure first.** "It will not scale" needs a number: rows, writes per second, gigabytes, and growth per year.

## Before you add a second one {advanced}
- **Two writes can part ways.** Save the order in one, crash, and the other does not know about it. Change one place, and let the second follow from a log of changes. See [keeping data right across services](../architecture-patterns/09-keeping-data-right-across-services.html).
- **Read the default.** Reads in DynamoDB may be slightly old unless you ask for strong ones. Other products let you choose for each query.
- **Can you leave?** Moving the rows is the easy part. The queries, habits and the shape of the data are hard to move.
- **Who gets up at night?** Every product needs upgrades, backups, alerts and someone who knows it.
- **The theory.** [DDIA, chapter 3](../designing-data-intensive-applications/03-data-models.html) compares the models. [Where data lives](../cloud-architecture/03-where-data-lives.html) covers the managed versions in the cloud.

## What it means in practice
1. **List the five main questions.** Write down what you look up, how often, and by which key. The type often follows from that list.
2. **Default to relational.** Ask for a reason to leave it, with numbers. "Modern" is not a reason.
3. **Call the second one a copy.** Search and warehouse are fed from the main database, and can be rebuilt from it.
4. **Explain it to a client like this.** "We start with one general store that does most things well. A specialist store comes when we can show what it saves, because each one needs its own care."

## Check yourself
1. A shop reads each order as a whole and rarely searches inside. Which type suits that habit best?
   - [x] Document
   - [ ] Graph
   - [ ] Warehouse
   Why: The whole order is one document, so one read returns everything.
2. You store carts by user number in a key-value store. Which request is awkward?
   - [x] All carts with a red mug
   - [ ] The cart of user 7
   - [ ] Replace the whole cart of user 7
   Why: The mug is inside the value and is not the key, so you may have to open every cart.
3. What does "approximate" mean for a vector index?
   - [x] It may miss a close match
   - [ ] It rounds the stored numbers
   - [ ] Its answers arrive late
   Why: It searches only part of the data to be fast. You trade some accuracy for speed.
4. A team wants search next to its main database. What is the safest design?
   - [x] Feed search from the main database
   - [ ] Let the app save to both every time
   - [ ] Move all data into search
   Why: With one source, a missed update can be repaired. With two separate saves, they slowly drift apart.

## Go deeper
- [PostgreSQL: JSON types](https://www.postgresql.org/docs/current/datatype-json.html): documents inside a relational database, and how to index them
- [Cassandra: data modelling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html): what "one table per question" looks like
- [NoSQL design for DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html): why you need the questions before the tables
- [pgvector](https://github.com/pgvector/pgvector): vector search in PostgreSQL, exact and approximate
- Seven Databases in Seven Weeks, by Luc Perkins, Eric Redmond and Jim Wilson: a hands-on tour of very different kinds
