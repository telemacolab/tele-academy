# Where Data Lives
> Programs come and go in the cloud, but data stays. So where you put it decides most of the cost, most of the risk, and how hard it is to move later.

## Three kinds of storage {beginner}
| Kind | Like | Good for |
|---|---|---|
| Block | a disk in one computer | databases, system disks |
| File | a shared folder | several servers, old apps |
| Object | a cloakroom with numbered tickets | photos, backups, logs, data lakes |
- **Block.** Fast, and usually attached to one machine at a time. You choose the size and pay for all of it, full or not.
- **File.** Many machines open the same folder. Easy to use, dearer per gigabyte, and slower when there are many tiny files.
- **Object.** You store a whole object under a name and get it back over the web. You replace it as a whole and do not edit the middle. It grows almost without limit and is the cheapest of the three to keep.
- **The disk inside the machine.** Some servers also offer a very fast local disk. It is emptied when the machine goes away. Use it for scratch work only.
The names: AWS has EBS, EFS and S3. Azure has Disk Storage, Files and Blob Storage. Google Cloud has Hyperdisk and Persistent Disk, Filestore and Cloud Storage.

## Safe is not the same as reachable {beginner}
Two words that sound alike:
- **Durability.** Will the data still exist next year? The large object stores are designed for eleven nines, 99.999999999% a year. With ten million objects you would expect to lose one in about 10,000 years.
- **Availability.** Can I read it now? The figure is much lower. Amazon S3 Standard is designed for 99.99% a year, which still leaves about 53 minutes.
- **What the nines leave out.** They are about broken hardware. They do not help when you delete the wrong folder, when a thief does, or when your program writes nonsense. For that you need versions and [backups](06-surviving-failure.html).

## Cheap shelves and dear visits {intermediate}
Object stores sell the same shelf in several classes. The less you pay to keep, the more you pay to read.
<!-- play p-cold-shelf -->
- **Minimum time.** Colder classes charge for at least 30, 90 or 180 days, or even a year, also if you delete sooner.
- **Waiting time.** In some archives you must ask for a file first and wait minutes or hours. Others answer at once. Check before you put a backup there: that wait is part of your recovery time.
- **Let rules do it.** A lifecycle rule moves files to a colder class after some days and deletes them later. Many tiny files can cost more to move than they save.

## Let somebody else run the database {intermediate}
With a managed database the provider installs it, updates it, makes backups and can switch to a standby. You still design the tables, write good queries, choose who gets in and test a restore.
- **What you give up.** Some settings, some extensions, a say in every update, and a higher price than the bare machine.
- **A cache.** A small, fast copy in memory in front of the database. It must be allowed to vanish. If the site falls over when the cache is empty, it was never only a cache. See [copies, shards and caches](../database-fundamentals/09-copies-shards-and-caches.html).
- **Which kind.** That is a topic of its own: [types of databases](../database-fundamentals/02-types-of-databases.html).

## Queues and streams {intermediate}
Both let one program hand over work without waiting for the other.
- **Queue.** A list of tasks. One worker takes each task, confirms it, and it is gone. Good for "send this mail".
- **Stream.** A log of events, kept for days or longer. Many readers follow it, each at its own place, and can read it again. Good for "everything that happened to this order".
- **What they give.** A rush becomes a longer queue, not an outage. What they cost: answers come later, and there is one more thing to watch.
Most queues promise at-least-once delivery. Try what that means.
<!-- play p-redeliver -->
- **Choose the time limit well.** If it is shorter than the work, a second worker starts while the first is still busy.
- **A place for bad messages.** After a few failed tries, move the message to a dead-letter queue and tell somebody. Otherwise one broken message can come back for ever.

## Data has weight {advanced}
Large data is slow and dear to move, so programs settle near it. People call this data gravity.
- **Getting in is free, getting out is not.** The large clouds usually charge nothing for data that comes in and a price per gigabyte for data that leaves (egress). At a flat 0.09 dollars per gigabyte, sending 50 terabytes costs about 4,500 dollars.
- **Inside also counts.** Traffic between regions costs money. Between zones it depends: AWS charges for much of it, Azure does not.
- **Time.** Over a line of 1 gigabit per second, 100 terabytes take more than nine days, even at full speed.
- **The law helps a little.** In the European Union, the Data Act forbids charges for switching provider from 12 January 2027, including the egress for that move. Daily egress and a fair fee for leaving a fixed contract early are still allowed.
- **So decide early.** Which region holds the main copy, which programs sit beside it, and which data may leave at all.

## Which copy do you read? {advanced}
The cloud makes copies easy, and every copy raises the question of how old it is.
- **Object stores.** Amazon S3 shows the new version to every read that starts after a successful write. Copies in another region follow later.
- **Read replicas.** They are usually a little behind. Somebody saves a form, the next page reads from the replica, and the change is not there. Read your own changes from the main copy.
- **A zone can be the limit.** A cloud disk often lives in one zone. If that zone is down, the disk cannot be attached elsewhere, unless you chose a kind that is copied across zones.
More in [DDIA, chapter 6](../designing-data-intensive-applications/06-replication.html).

## What it means in practice
1. **Write one line for each data set.** Size, how often it is read, how long you must keep it, and what happens if it is lost.
2. **Make every message handler safe to repeat.** Keep the order number and check it. Assume that each message may come twice.
3. **Draw the arrows with sizes.** Gigabytes a month between regions, zones and the outside. The surprise on the bill is usually one of these arrows.
4. **Explain it to a client like this.** "Keeping the old files costs almost nothing. Fetching all of them every month would cost more than the shelf. So we keep the busy ones close and the rest in the cellar."

## Check yourself
1. A colleague deletes a folder by mistake. The store promises eleven nines of durability. Is the data safe?
   - [ ] Yes, it is copied to three places
   - [x] Only if you had versions or a backup
   - [ ] Yes, but it takes some hours
   Why: The delete is carried out on every copy. Durability protects against broken hardware, not against orders.
2. Which work suits a stream better than a queue?
   - [ ] Resize one uploaded photo
   - [ ] Send one reminder mail to a customer
   - [x] Let three teams follow all orders
   Why: A stream keeps events, so several readers can each follow at their own speed and start again.
3. Backups go to a class where reading takes up to twelve hours. What must you check?
   - [x] That the business can wait that long
   - [ ] That the backup is compressed
   - [ ] That the class has enough nines
   Why: The wait is part of the recovery time, before the restore itself even starts.
4. Your worker needs 90 seconds per message. The queue hides a message for 30 seconds. What will you see?
   - [ ] Messages that get lost
   - [x] The same work done several times
   - [ ] An empty queue
   Why: After 30 seconds the queue thinks the worker has failed and gives the message to another one.

## Go deeper
- [Amazon S3: storage classes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html): durability, availability and minimum times in one table
- [Google Cloud: storage classes](https://docs.cloud.google.com/storage/docs/storage-classes): the same idea with other numbers
- [Amazon SQS: visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html): how a queue hides a message and shows it again
- [European Commission: Data Act explained](https://digital-strategy.ec.europa.eu/en/factpages/data-act-explained): the rules on switching provider
