# Storage and Recovery
> A database works in memory, writes a log to stay safe, and tidies up later. Knowing that order explains most speed problems and all recovery.

## Pages and memory {beginner}
- **Pages.** Tables and indexes are cut into blocks of fixed size: usually 8 kB in PostgreSQL, 16 kB in MySQL's InnoDB. To read one row, the database fetches its whole page.
- **The buffer cache.** Pages in use stay in memory. Memory is far quicker than a disk, so the best sign of a healthy system is that the busy part of the data fits.
- **Dirty pages.** A change is made in memory first. The page on disk is now out of date, and is written later, together with others.
That raises a question: what if the power fails before "later"?

## The log comes first {beginner}
Before a change counts, it is written at the end of a log. This is the write-ahead log, or WAL. Other products say redo log or transaction log.
<!-- play p-pull-plug -->
- **Why it is quick.** Adding to the end of one file is cheaper than changing pages all over the disk.
- **After a crash.** The database takes the pages as they are on disk, and repeats what the log says was changed.
- **Checkpoint.** From time to time all dirty pages are written out, so that the replay can start there. In PostgreSQL this happens at least every five minutes by default, if there is work.
- **`fsync`.** A write may still sit in the memory of the operating system. `fsync` asks for it to be really stored. That wait is most of the time of a small commit.

## Trading safety for speed {intermediate}
| PostgreSQL setting | You gain | You risk |
|---|---|---|
| `synchronous_commit = off` | quicker small commits | losing the last moments |
| `fsync = off` | fast loading | a damaged database |
- **The first is a fair trade in some places.** After a crash the data is whole, only a little older. You can set it for one transaction: yes for page views, no for payments.
- **The second is not a trade.** Use it only for data you can throw away.
- **Batch instead.** 1,000 inserts in one transaction wait for the disk once, not 1,000 times. That is often all the speed you need.

## Old versions pile up {intermediate}
In PostgreSQL an update writes a new row version, and the old one stays in the table. `VACUUM` marks the space of dead rows as free, for new rows to use.
- **Autovacuum** does this in the background. Do not turn it off. For large busy tables, make it run more often.
- **Bloat.** If dead rows pile up faster than they are cleaned, tables and indexes swell, and each scan reads more air.
- **The usual cause is an old transaction.** Rows that died after the oldest open transaction began cannot be removed. One left open over lunch can be enough.
- **Giving space back.** Plain `VACUUM` rarely shrinks the file. `VACUUM FULL` does, but locks the table completely. PostgreSQL 19 adds `REPACK (CONCURRENTLY)`, which lets work go on.
- **Wraparound.** Transaction numbers have 32 bits and are reused. Vacuum also makes that safe. If it cannot run for a very long time, the database stops accepting writes to protect the data.
- **Others do it differently.** InnoDB and Oracle keep old versions in a separate undo area. Long transactions hurt there too.

## Backups and going back in time {intermediate}
- **Logical backup.** `pg_dump` writes the tables out as SQL or an archive. It can be loaded into a newer version. Slow to restore when the data is large.
- **Physical backup.** A copy of the files. Together with a saved log, you can go back to any moment that the log covers.
<!-- play p-rewind -->
- **Two numbers to agree on.** RPO: how much work may we lose? RTO: how long may we be down? The first decides how you save the log. The second decides the kind of backup and how you practise.
- **A replica is not a backup.** It repeats the mistaken `DELETE`, often within a second.
- **Restore next to the live one.** Then copy the lost rows back. New orders since the mistake stay in place.
- **Keep one copy out of reach.** Use another account, where the server's own password cannot delete it. Attackers look for backups first.

## Two ways to organise a disk {advanced}
| | B-tree | LSM tree |
|---|---|---|
| A change | goes to its page | goes to memory, then a new sorted file |
| Reading | one path | may look in several files |
| Tidying | splits, vacuum | merges files (compaction) |
| Found in | PostgreSQL, InnoDB | RocksDB, Cassandra |
- **LSM** suits heavy writing: it writes in large, orderly pieces and compresses well. The price is background merging, which competes with your queries, and more places to look when reading.
- **Bloom filters** help an LSM tree: a small summary says "certainly not in this file" for most of them.
- **Your own data decides.** Both can be fast. [DDIA, chapter 4](../designing-data-intensive-applications/04-storage-and-retrieval.html) goes deeper.

## Can you trust the disk? {advanced}
- **Checksums.** Each page carries a check value, so silent damage is found when it is read. New PostgreSQL clusters have this on by default since version 18. Older ones, upgraded, may not.
- **Torn pages.** A crash can leave half of an 8 kB page written. After each checkpoint, PostgreSQL logs the full page at its first change. That is why the log grows right after a checkpoint.
- **A broken page can be backed up too.** Test by restoring and reading everything, not by looking at the size of the file.
- **A full disk stops the database.** The log is not deleted while something still needs it: a failed archive job, or a replica that has gone away. Alert on it early.

## What it means in practice
1. **Restore on a schedule.** Each month, restore the latest backup, run a few checks and write down how long it took. Do not promise an RTO below that number.
2. **Watch four things.** Age of the oldest transaction, dead rows, free disk space, and time since the last saved log.
3. **Commit in batches when you load.** It is the cheapest speed-up in this chapter.
4. **Explain it to a client like this.** "We keep a nightly photo and a diary of every change since. If someone deletes the wrong thing at 14:30, we can go back to 14:29. We practise it, so we know how long it takes."

## Check yourself
1. The power fails just after "committed". The page on disk is still old. Is the change lost?
   - [x] No, the log has it
   - [ ] Yes, pages must be written first
   - [ ] Only if there is no replica
   Why: The log was stored before the answer was given. At restart it is replayed.
2. Someone deletes a table by mistake. What gets it back?
   - [x] A backup plus the saved log
   - [ ] The replica in another city
   - [ ] A checkpoint
   Why: The replica has already repeated the mistake. The log can be replayed up to just before it.
3. A table keeps growing although old rows are deleted. What do you check first?
   - [x] A transaction left open for hours
   - [ ] The number of indexes on the table
   - [ ] The checkpoint interval
   Why: Dead rows cannot be removed while an old transaction might still need to see them.
4. For which data is `synchronous_commit = off` reasonable?
   - [x] Page view counts
   - [ ] Payments
   - [ ] Signed consent forms
   Why: Losing the last few moments of counts does no harm. The other two must survive.

## Go deeper
- [PostgreSQL: write-ahead logging](https://www.postgresql.org/docs/current/wal-intro.html): the idea in one page
- [PostgreSQL: point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html): how to save the log and rewind
- [PostgreSQL: routine vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html): dead rows, statistics and wraparound
- [Google SRE book: data integrity](https://sre.google/sre-book/data-integrity/): why the restore matters more than the backup
- Database Internals, by Alex Petrov: B-trees, LSM trees and recovery in detail
