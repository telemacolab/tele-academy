# Running One Safely
> Most database disasters are ordinary: a change that locks a table, a password that can do too much, a backup nobody has restored. Each has a known cure.

## Give each program only what it needs {beginner}
If a program is broken into, the attacker can do whatever its account can do. So make that little.
```sql
CREATE ROLE shop_app LOGIN;
GRANT USAGE ON SCHEMA shop TO shop_app;
GRANT SELECT, INSERT, UPDATE
  ON shop.orders TO shop_app;
CREATE ROLE reports LOGIN;
GRANT USAGE ON SCHEMA shop TO reports;
GRANT SELECT ON shop.sales TO reports;
```
- **Separate accounts.** One for the app, one for reports, one that may change tables. The app does not own its tables.
- **People have their own names.** With a shared "admin" login, nobody can say who did it. Give strong rights for an hour, not for good.
- **No open door.** The database sits in a private network. Passwords live in a secret store and not in the code.

## Text that turns into commands {beginner}
SQL injection happens when a program glues user input into a query.
```python
# Wrong: the input becomes part of the SQL
db.execute("SELECT * FROM users "
           "WHERE email = '" + email + "'")

# Right: the input travels separately
db.execute(
  "SELECT * FROM users WHERE email = %s",
  (email,))
```
Someone types `' OR '1'='1` as an email, and the first version returns every user. The second looks for a person with that odd address and finds nobody.
- **Placeholders work for values only.** For a column to sort by, choose from a fixed list in your code.
- **ORMs help, until you write raw SQL.** Check those lines in review.

## Changing a table while people use it {intermediate}
During a release, old and new versions of a program run side by side. Both must be able to use the table.
<!-- play p-two-versions -->
This is called expand and contract, or parallel change.
- **Expand.** Add the new column, empty. Old code does not notice.
- **Move.** Write to both. Copy the old rows in small batches. Then read from the new one.
- **Contract.** Drop the old column in a later release, when nothing uses it. This is the step you cannot undo.
- **Scripts in version control.** Each change is a numbered file, tested on a copy of realistic size, and run by the pipeline.

## The queue behind a lock {intermediate}
Most forms of `ALTER TABLE` need the table to themselves, even for a millisecond. If a long query is running, the `ALTER` waits, and everyone who comes later waits behind it.
<!-- play p-lock-queue -->
```sql
SET lock_timeout = '2s';

ALTER TABLE orders ADD CONSTRAINT orders_cust
  FOREIGN KEY (customer_id)
  REFERENCES customers (id) NOT VALID;

ALTER TABLE orders
  VALIDATE CONSTRAINT orders_cust;
```
- **Give up early.** With a short `lock_timeout`, your change fails and the shop goes on. Try again a little later.
- **Two steps for a new rule.** `NOT VALID` checks new rows only, so it is quick. `VALIDATE` reads the old rows and lets writes continue. Since PostgreSQL 18 this also works for `NOT NULL`.
- **What is quick.** Adding a column, even with a fixed default. **What is not.** Most changes of type rewrite the whole table.
- **Undo differs.** PostgreSQL can roll back most table changes inside a transaction. In MySQL they generally cannot be rolled back.

## What to watch {intermediate}
| Watch | Because |
|---|---|
| Slow and frequent queries | users feel them first |
| Connections in use | at the limit, nobody gets in |
| Oldest open transaction | it holds locks and dead rows |
| Replica lag | old answers, more loss at failover |
| Free disk space | a full disk stops everything |
| Age of the last tested restore | the rest is hope |
In PostgreSQL, start with `pg_stat_activity` for now, `pg_stat_statements` for the total, and `idle_in_transaction_session_timeout` to end forgotten sessions. Alert on what users notice. Look at the rest when you search for the cause.

## One database, many customers {advanced}
Row-level security adds a filter to every query, inside the database. One forgotten `WHERE` in the app no longer shows clinic A the patients of clinic B.
```sql
ALTER TABLE visits
  ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits
  FORCE ROW LEVEL SECURITY;
CREATE POLICY own_clinic ON visits
  USING (clinic_id = current_setting(
    'app.clinic')::bigint);
```
- **Set the value for each transaction,** with `SET LOCAL app.clinic = '7'`. With a shared pool, a setting that outlives the transaction would leak to the next user.
- **Who is exempt.** Superusers and roles with `BYPASSRLS`, always. The table's owner too, unless you add `FORCE`.
- **It is a second lock, not the only one.** If an attacker can run any SQL, they can also change the setting. Index the column, because it is now in every query.

## Protecting sensitive data {advanced}
Health data needs special care. In the EU, the GDPR forbids using it unless one of a set of exceptions applies. Other places have their own rules. This is general information, so ask a specialist about your case.
- **Keep less.** Data you never stored cannot leak. Set an end date for each kind, and delete it then.
- **Encrypt on the way and at rest.** On the way: use `sslmode=verify-full`, because PostgreSQL's default does not check who is answering. At rest: this helps against a stolen disk or backup. It does not help against someone who logs in.
- **Encrypt single fields in the program** when even the database's administrators must not read them. You lose searching and sorting on those fields.
- **Log who read what,** and store the log where those people cannot edit it. Keep personal data out of ordinary logs.
- **No real patients in test systems.** Removing names is often not enough: a birth date, a postcode and a rare illness can identify one person. Invent data instead.
- **Think of the copies.** Backups, replicas, search and warehouse hold the same people, and need the same care. More in [security and privacy](../non-functional-requirements/05-security-and-privacy.html).

## What it means in practice
1. **Set timeouts before you need them.** Lock, statement and idle transaction. Put `lock_timeout` in the migration script, not in the settings for all.
2. **Make each change in small, separate releases.** If it cannot be undone, wait a week before you do it.
3. **Restore for practice, and time it.** Include access rights and secrets, because those are what people forget. See [chapter 8](08-storage-and-recovery.html).
4. **Explain it to a client like this.** "We change the shelves while the shop stays open: put up the new one, move the goods, and take the old one down last. It takes three small steps, and nobody has to close the doors."

## Check yourself
1. Why can a one-millisecond `ALTER TABLE` stop a shop for minutes?
   - [x] It waits, and others wait behind it
   - [ ] It copies the whole table twice
   - [ ] It empties the cache
   Why: Its request for the whole table stands in the queue, and later queries may not pass it.
2. You rename a column in one step, while old servers are still running. What happens?
   - [x] The old version fails until it is replaced
   - [ ] The database keeps both names for a while
   - [ ] Nothing, the change is instant
   Why: The old code asks for a name that no longer exists. Being quick does not help.
3. How do you let users choose the sort column safely?
   - [x] Map their choice to a fixed list
   - [ ] Put the name in a placeholder
   - [ ] Remove the quotes from it
   Why: A placeholder carries a value, not a column name. A fixed list allows only what you wrote.
4. The disk is encrypted. Which attack does that stop?
   - [x] Someone steals the disk
   - [ ] Someone guesses the app's password
   - [ ] SQL injection
   Why: To anyone who logs in, the database shows readable data.

## Go deeper
- [OWASP: SQL injection prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html): the cures, in order
- [Parallel change](https://martinfowler.com/bliki/ParallelChange.html): expand, migrate, contract, on Martin Fowler's site
- [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html): which change takes which lock
- [PostgreSQL: row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): policies, and who is exempt
- [GDPR, article 9](https://gdpr-info.eu/art-9-gdpr/): the text on health and other special data
