# Modelling Data
> Modelling is deciding which facts you keep, where each one lives, and what makes a row unique. It outlives the program.

## Things and the links between them {beginner}
Take a library. Write down the nouns: member, book, loan. Those are entities, and each becomes a table.
| Link | Example | How to store it |
|---|---|---|
| One to many | a member has many loans | member number in the loan |
| Many to many | authors and books | a table in between |
| One to one | member and library card | a unique pointer |
```sql
CREATE TABLE book_authors (
  book_id   bigint REFERENCES books (id),
  author_id bigint REFERENCES authors (id),
  position  int NOT NULL,
  PRIMARY KEY (book_id, author_id)
);
```
- **The table in between is often a real thing.** A member borrows many copies, and a copy goes to many members. The link is a loan, with its own dates.
- **Not a list in a cell.** Authors as `"4, 9, 12"` cannot be checked by a foreign key and are awkward to search.

## What makes a row unique {beginner}
- **Natural key.** A value from real life, such as an ISBN. It has meaning, but it can be missing, mistyped, reused or changed.
- **Surrogate key.** A number or code with no meaning, made by the system. It has no reason to change. The usual choice for the primary key.
- **Use both.** A surrogate key does not stop duplicates by itself. Add a unique rule on the natural one.
```sql
CREATE TABLE members (
  id bigint GENERATED ALWAYS AS IDENTITY
     PRIMARY KEY,
  card_no text NOT NULL UNIQUE
);
```

## Numbers or UUIDs {intermediate}
A counter is small and quick, but one place must hand out the numbers, and `/orders/1042` tells a stranger how many you have. A UUID is 128 bits and can be made anywhere without asking.
<!-- play p-key-pages -->
- **Version 4** is random. New keys land all over the index, so many pages must be in memory and get changed.
- **Version 7** begins with the time in milliseconds. New keys land near each other, at the end. PostgreSQL has a `uuidv7()` function since version 18.
- **It shows when.** Anyone who sees a version 7 key can read when it was made. For a public link about something sensitive, use a separate random code.
- **Neither is a lock.** Hard to guess does not replace a check of who may see the row.

## One fact, one place {intermediate}
Normalising means splitting tables until each fact is stored once. Follow one order list through the steps.
<!-- play p-split -->
- **First normal form.** One value in each cell. No lists.
- **Second.** Each other column depends on the whole key. The key is order and product, but the product's name needs only the product.
- **Third.** No column depends on another that is not a key. The city belongs to the customer, not to the order.
- **Boyce-Codd (BCNF).** Whatever decides another column must itself be a key. Say each tutor teaches one subject, and a pupil has one tutor per subject. In the table (pupil, subject, tutor), the tutor decides the subject but is not a key.
  So "Dee teaches maths" is repeated for each pupil. Splitting cures that, but then a plain key can no longer enforce one tutor per subject.
- **A short test.** Every column says something about the key, the whole key, and nothing else.

## Types that bite later {intermediate}
- **Money.** Use an exact type, such as `numeric(12,2)`, or whole cents, and store the currency. A floating-point number cannot hold 0.10 exactly, and the errors add up.
- **Moments that happened.** Use `timestamptz` in PostgreSQL. Despite the name, it converts to UTC and does not keep the zone.
- **Appointments to come.** Store the local time and the zone's name, such as `Europe/Paris`. If a country changes its clock rules, "9:00 at the clinic" must stay 9:00.
- **Unknown.** Decide what empty means: not asked, not known, or none. If the difference matters, store it.

## Keeping the past {advanced}
- **A copy can be right.** The price on an old order is what was paid that day. It is a different fact from today's price, so store both.
- **History with dates.** Keep a row for each period, and forbid overlaps. Since version 18, PostgreSQL can do that in a key.
```sql
CREATE EXTENSION btree_gist;
CREATE TABLE prices (
  product_id bigint NOT NULL,
  price      numeric(10,2) NOT NULL,
  valid      daterange NOT NULL,
  PRIMARY KEY (product_id,
               valid WITHOUT OVERLAPS)
);
```
- **Two clocks.** When was it true, and when did we learn it? Insurance and health records may need both.
- **Soft delete.** A `deleted_at` column makes undo easy. The cost: every query must filter it, unique rules must skip deleted rows, and a legal request to erase is still not met.
  An archive table, or a real delete with an audit record, is often cleaner.

## Repeating on purpose {advanced}
Denormalising means storing a fact twice to make reading faster, for example an `order_count` on each customer.
- **Do it after measuring.** Try an index and a better query first.
- **Say who keeps it right.** The same transaction, a trigger, or a nightly job? Each has a cost: slower writes, hidden work, or an old number.
- **Prefer copies that you can rebuild.** A materialised view stores the result of a query, and you refresh it.
[DDIA, chapter 3](../designing-data-intensive-applications/03-data-models.html) compares splitting and nesting in depth.

## What it means in practice
1. **Start with real sentences.** "A member may borrow five books." Each noun, link and number becomes a table, a key or a rule. Check them with the people who do the work.
2. **Normalise to third form, then stop.** Go back only where a measured read needs it.
3. **Settle time, money and "deleted" on day one.** They are hard to repair once a million rows exist.
4. **Explain it to a client like this.** "We write each fact down once. When a customer moves, we change one line, and every screen is right."

## Check yourself
1. A student takes many courses, and a course has many students. Where does the grade go?
   - [x] In the table that links them
   - [ ] In the students table, as a list
   - [ ] In the courses table
   Why: A grade belongs to one student in one course, which is exactly one row of the link.
2. You use a generated number as primary key for members. What else do you need to avoid duplicates?
   - [x] A unique rule on the card number
   - [ ] A second generated number beside it
   - [ ] Nothing, the key does it
   Why: The generated number is new for every row, so it accepts the same person twice.
3. Why do random UUIDs slow down inserts into a very large table?
   - [x] They touch pages all over the index
   - [ ] They must be checked by a server
   - [ ] They are often duplicated
   Why: Each new key belongs in a different place, so few of the needed pages are already in memory.
4. The table is (order, product, quantity, product name), and the key is order and product. Which form does it break?
   - [x] Second
   - [ ] First
   - [ ] None
   Why: The product name depends on only a part of the key.

## Go deeper
- [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562.html): the UUID versions, and why time order helps an index
- [PostgreSQL: temporal tables](https://www.postgresql.org/docs/current/ddl-temporal-tables.html): keys and pointers that hold for a period
- [PostgreSQL: date and time types](https://www.postgresql.org/docs/current/datatype-datetime.html): what is stored, and what is thrown away
- Database Design for Mere Mortals, by Michael J. Hernandez: a patient guide from interviews to tables
