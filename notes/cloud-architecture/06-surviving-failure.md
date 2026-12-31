# Surviving Failure
> Disks break, zones lose power, people press the wrong button. You cannot prevent all of it, so decide in advance what may fail without your customers noticing, and practise the rest.

## What fails together {beginner}
A failure domain is a group of things that one event can take down.
| Domain | What takes it down | What helps |
|---|---|---|
| One server | a broken disk, a crash | more copies |
| One zone | power, cooling, network | copies in other zones |
| One region | a faulty central service | a second region |
| Everything you run | your own bad release | small steps, a way back |
| Your data | a wrong delete, a thief | backups kept apart |
Read the last two rows twice. More copies do not help there: a bad release reaches every copy, and a wrong delete is copied faithfully.

## Two questions for the business {beginner}
- **RTO, recovery time objective.** How long may it be down?
- **RPO, recovery point objective.** How much work may be lost, counted in time? With a backup every night, up to a day.
Ask for each system, not for the company. The till and the photo archive have different answers. "Zero" is a possible answer, and it has a price.

## The sum of the nines {intermediate}
- **In a row, chances multiply.** If your site needs three services and each is up 99.9% of the time, independently of the others, you get 0.999 x 0.999 x 0.999, about 99.7%. In a month of 30 days that is around two hours down instead of 43 minutes.
- **Side by side, the bad luck multiplies.** Take two copies that are each up 99%, where one is enough. Both must fail at once: 0.01 x 0.01, so you get 99.99%.
- **The small print.** That second sum is only true if the two fail for different reasons and the switch works. They often share something: the same release, the same login service, the same settings.
- **An SLA is a promise to pay, not a forecast.** If the provider misses it, you usually get a credit on the bill. It does not cover your lost sales.
So shorten the row. If the recommendations are down, show the page without them. More in [staying up](../non-functional-requirements/04-staying-up.html).

## Be ready before it happens {intermediate}
If a zone goes, the others must carry its work. You can start new servers at that moment, or have them running already.
<!-- play p-spare-zone -->
- **Static stability.** The system keeps working through the failure without having to change anything. You pay for spare servers all year.
- **Why not just scale up?** Starting servers is the job of the cloud's control plane, the part that makes changes. It is more complex than the part that keeps things running, so it fails more often. In the large AWS incident of October 2025, new servers in one region could not be started for hours.
- **Health checks.** A shallow check asks "do you answer?". A deep one also asks "can you reach the database?". If every server asks the deep question and the database hiccups, all of them report sick at once.
  So let a deep check take a server out of the load balancer, not restart it. Many load balancers send traffic to all servers when all look sick, which is called failing open.

## Trying again without making it worse {intermediate}
Many faults last a moment, so trying again is right. But each retry is extra work for something that may already be overloaded.
<!-- play p-retry-storm -->
```python
import random, time

def call(do, tries=4, base=0.2, cap=5):
    for n in range(tries):
        try:
            return do()
        except TimeoutError:
            if n == tries - 1:
                raise
            top = min(cap, base * 2 ** n)
            time.sleep(random.uniform(0, top))
```
- **Backoff.** Wait longer after each failure.
- **Jitter.** Add chance to the wait. Without it, a thousand programs that failed together come back together.
- **Only what is safe to repeat.** Reading is. Paying is only if you send a unique key, so that the other side can spot the second try.
- **Set a timeout first.** Without one, a slow service holds all your threads.
Circuit breakers and bulkheads are in [patterns for failure](../design-patterns/08-patterns-for-failure-and-concurrency.html).

## Four plans for a lost region {advanced}
| Plan | Ready in the second region | Back in |
|---|---|---|
| Backup and restore | backups only | hours, or more |
| Pilot light | live data, servers off | tens of minutes |
| Warm standby | a small working copy | minutes |
| Active/active | a full copy with users | close to zero |
The times are typical, not promised. Cost and effort rise from top to bottom.
- **Pilot light or warm standby?** A warm standby can answer requests right now, only fewer. A pilot light must first be switched on.
- **Copies between regions lag.** Over long distances most systems copy a moment later (asynchronously), so a sudden loss costs the last seconds of work. Waiting for the far copy brings the RPO to zero and makes every write slower.
- **Active/active is a data problem.** Two regions that both accept changes will meet conflicts. See [replication](../designing-data-intensive-applications/06-replication.html).
- **Who presses the button?** A false alarm also costs you data and calm. Many teams automate the steps and leave the decision to a person.

## Backups that work {advanced}
A backup is a hope until you have restored it.
- **Keep one copy out of reach.** Another account, and locked against deletion for a set time. A thief who takes over your main account must not be able to delete it.
- **Keep several points in time.** If wrong data was written on Monday and found on Thursday, last night's backup contains it too.
- **Restore on a schedule.** Bring it up in an empty place, start the app on it, count the rows, and use a stopwatch. That number is your real recovery time.
- **Back up the rest as well.** Settings, keys, DNS, and the code that builds everything. Data without its encryption key is noise.

## What it means in practice
1. **Get two numbers per system from the business.** RTO and RPO, signed by whoever pays. Then show what each step up the table costs.
2. **List what you need to stay up.** Login, DNS, payment, the build system. For each: what do people see when it is gone?
3. **Practise.** Turn off a zone in test, restore a backup, switch regions. Twice a year is a good start, and after each large change.
4. **Explain it to a client like this.** "We can be back in a day for a little, in minutes for more, and without a pause for a lot. What does one closed hour cost you? That tells us which one to buy."

## Check yourself
1. The database makes a backup at midnight. It is lost at 4 in the afternoon, and restoring takes 3 hours. Which is right?
   - [x] 16 hours of work lost, 3 hours down
   - [ ] 3 hours of work lost, 16 hours down
   - [ ] Nothing lost, 3 hours down
   Why: What was written after midnight is gone (RPO), and the restore is the time you are closed (RTO).
2. Data is copied to a second region within a second. Do you still need backups?
   - [ ] No, the copy is the backup
   - [x] Yes, mistakes are copied too
   - [ ] Only for the first year
   Why: A wrong delete arrives in the second region a second later. Only an older point in time helps.
3. You need 12 servers and use 3 zones. How many in each, to lose one zone without doing anything?
   - [ ] 4
   - [ ] 5
   - [x] 6
   Why: Two zones must carry all 12, so 6 each. You pay for 18, half as much again as you need.
4. A service is overloaded, and a thousand clients retry after exactly one second. What is missing?
   - [ ] A shorter timeout
   - [x] Longer, random waits
   - [ ] More tries per client
   Why: The same wait for all sends the same wave again. Longer and random waits spread it out.

## Go deeper
- [AWS: disaster recovery options](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html): the four plans in detail
- [Builders' Library: static stability](https://aws.amazon.com/builders-library/static-stability-using-availability-zones/): why spare servers beat quick scaling
- [Builders' Library: timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/): how retries make an outage worse, and how to stop that
- [Google SRE book: cascading failures](https://sre.google/sre-book/addressing-cascading-failures/): how one overloaded part takes down the rest
- [AWS: summary of the October 2025 event](https://aws.amazon.com/message/101925/): a real large failure, told by the provider
