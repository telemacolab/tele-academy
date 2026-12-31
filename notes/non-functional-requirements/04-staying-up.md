# Staying Up
> Things break. The question is how often people notice, how long it lasts, and what is lost. Each of these is a number that you can choose, and each has a price.

## Four words that people mix up {beginner}
Think of a village library.
- **Availability.** Is it open when you come? The share of time, or of requests, that work.
- **Reliability.** Does it do its job without failing, over a period? A service that drops for one second every minute is about 98% available and very unreliable.
- **Durability.** Are the books still there? The chance that stored data survives. A library can be closed for a week and lose nothing.
  Cloud storage shows the gap: Amazon S3 Standard is designed for 99.999999999% durability and 99.99% availability over a year.
- **Resilience.** Does it cope with trouble and recover? A burst pipe closes one room, and the rest stays open.
None of them replaces a backup. If someone deletes the wrong table, every copy deletes it too, very reliably.

## Counting nines {beginner}
| Availability | Down per 30 days | Down per year |
|---|---|---|
| 99% | 7.2 hours | 3.7 days |
| 99.5% | 3.6 hours | 1.8 days |
| 99.9% | 43 minutes | 8.8 hours |
| 99.95% | 22 minutes | 4.4 hours |
| 99.99% | 4.3 minutes | 53 minutes |
| 99.999% | 26 seconds | 5.3 minutes |
- **Each nine costs much more.** At 99.99% no person can wake up, log in and fix it in time. Recovery must be automatic.
- **Count requests where you can.** "99.9% of bookings succeed" is fairer than time. Ten minutes down on Monday morning hurts more than ten on Sunday night.
- **Say what counts.** Does planned maintenance count? A page that opens after 30 seconds? Who measures, and from where?

## Chains and spares {intermediate}
Parts that are all needed multiply their weaknesses. Spares multiply their strengths.
<!-- play p-chain -->
- **All needed (in series).** Multiply. Five parts at 99.9% give 0.999^5, about 99.5%. The whole is worse than any part.
- **Any one is enough (in parallel).** Multiply the chances of failure. Two at 99% give 1 - 0.01 x 0.01 = 99.99%.
- **Real life is worse than the second sum.** It assumes that failures are independent and that switching is instant and works. A bad release, an expired certificate or a power cut hits both at once.
- **Make a part optional.** If the booking still works when the map does not load, the map is no longer in the chain. This is graceful degradation, and it is often cheaper than a spare.
- **MTBF and MTTR.** Mean time between failures and mean time to recover. Availability is roughly MTBF / (MTBF + MTTR).
  So halving the recovery time helps about as much as doubling the time between failures, and it is usually easier.

## Promises: SLI, SLO, SLA {intermediate}
| Term | Is | Example |
|---|---|---|
| SLI (indicator) | what you measure | share of bookings that succeed |
| SLO (objective) | your own target | 99.9% over 30 days |
| SLA (agreement) | a contract with consequences | 99.5%, or 10% of the fee back |
- **Keep the contract looser than your own target.** Then you notice trouble before you owe money.
- **Error budget.** 100% minus the SLO. At 99.9% of a million requests, 1,000 may fail. Budget left: release and experiment. Budget gone: work on stability first.
- **It ends an old fight.** The people who ship and the people who keep it running look at the same number.
- **Do not aim for 100%.** It is out of reach, and the user's own phone and network fail more often than that.
- **Small numbers mislead.** With 200 bookings a month, 99.9% allows no failure at all. Use a longer period or a looser target.

## After a disaster {intermediate}
Ask two questions about the bad day.
- **RPO, recovery point objective.** How much recent work may be lost? Measured in time.
- **RTO, recovery time objective.** How long may it be down?
<!-- play p-rpo -->
Both are targets that the business sets. Backups every 24 hours cannot meet an RPO of one hour, whatever the document says. [Cloud Architecture](../cloud-architecture/06-surviving-failure.html) shows the usual setups and what they cost.

## Alarms and rehearsals {advanced}
- **Alert on the budget.** Burn rate is how fast you spend it. A rate of 1 uses it up exactly at the end of the period. At a rate of 10, a 30-day budget is gone in 3 days.
  Google's workbook suggests, as a start, to wake someone when 2% of a 30-day budget goes in one hour (a rate of 14.4). Slower leaks can wait for a ticket.
- **Dependencies set your ceiling.** Google's rule of thumb is that a critical dependency should have one more nine than you promise. If it does not, cache its answers or make it optional.
- **Retries can finish the job.** When a service struggles, everyone tries again, and three attempts each can triple the load. Limit the retries, wait longer each time, and add some randomness.
- **Chaos test.** Predict what happens when one part stops, then stop it on purpose, small and with a way back. If you were wrong, you found it on a quiet Tuesday.
  Start in a test environment. Do not run it if you already know that it would fail. Fix that first.
- **Rehearse the restore.** A backup that nobody has restored is a hope. Time the restore, with a copy of real size, and compare it with the RTO.

## What it means in practice
1. **Set the target for each journey, not for "the system".** Booking may need 99.9% while the monthly report is happy with 99%.
2. **List what booking truly needs.** Multiply the numbers. If the result is below the promise, remove a link or add a spare.
3. **Practise recovery twice a year.** Write down the measured hours beside the promised ones.
4. **Explain it to a client like this.** "99.9% means up to 43 minutes of trouble in a month. The next step, 4 minutes, needs a second site and people on call. Is that worth the price to you?"

## Check yourself
1. A booking needs three services, each up 99.9% of the time and failing independently. What can you expect?
   - [x] About 99.7%
   - [ ] About 99.9%
   - [ ] About 99.99%
   Why: All three are needed, so multiply: 0.999 x 0.999 x 0.999.
2. Backups run each night at 1. The database dies at 5 in the afternoon. What is lost, and which target is that?
   - [x] 16 hours of work, the RPO side
   - [ ] 16 hours of work, the RTO side
   - [ ] Nothing, because there is a backup
   Why: RPO is about lost data. RTO is about how long it takes to be back.
3. Which of these is an SLA?
   - [x] Below 99.5% the client gets money back
   - [ ] The team aims for 99.9% each month
   - [ ] The share of requests under 1 second
   Why: An agreement has consequences. The second is an objective and the third is an indicator.
4. Two servers at 99% promise 99.99% together. Why do you see less?
   - [x] They share a cause, such as a bad release
   - [ ] The two numbers should be multiplied
   - [ ] Two servers fail half as often as one
   Why: The sum assumes independent failures. The same release, network or certificate takes both down at once.

## Go deeper
- [Google SRE book: service level objectives](https://sre.google/sre-book/service-level-objectives/): SLI, SLO and SLA from the people who made them popular
- [Google SRE book: availability table](https://sre.google/sre-book/availability-table/): every nine for every period
- [Google SRE workbook: alerting on SLOs](https://sre.google/workbook/alerting-on-slos/): burn rates step by step
- [The Calculus of Service Availability](https://queue.acm.org/detail.cfm?id=3096459): dependencies and the extra nine
- [Principles of Chaos Engineering](https://principlesofchaos.org/): the method on one page
