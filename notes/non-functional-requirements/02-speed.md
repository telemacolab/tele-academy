# Speed
> Speed is two things: how long one person waits, and how much work gets done. Measure both, and look at the slow visits, because the average hides them.

## Waiting and getting through {beginner}
Picture the counter of a cafe.
- **Latency.** The time that one request takes, from asking to answer. "My coffee took three minutes."
  Many people also say response time. Strictly, response time is what the person sees, including time in the queue and on the network.
- **Throughput.** How much is finished in a period. "Eighty coffees an hour", or 200 requests a second.
- **They are linked, but not the same.** A second barista doubles the throughput, and your own coffee still takes three minutes to make. Only the queue gets shorter.
- **What people feel.** Jakob Nielsen's old limits still help: about 0.1 seconds feels immediate, 1 second keeps your train of thought, and after 10 seconds you lose the person.

## The average lies {beginner}
Twenty people open the booking page. The average looks fine, and three of them have left.
<!-- play p-mean -->
- **Percentile.** Sort all the times. p95 is the value that 95% of them do not exceed. p50, the median, is the middle.
- **Ask for p95 or p99.** They describe the slow visits. The average describes nobody in particular.
- **Know its blind spot.** p95 says nothing about the worst 5%. With few visits a high percentile is mostly luck: p99 of 50 requests is just the slowest one.
- **Never average percentiles.** The p95 of two servers is not the middle of their two p95 values. Keep the raw times or a histogram, and combine those.

## A budget for every step {intermediate}
Say the page may take 800 ms. Then every step gets a share, like money.
<!-- play p-spend -->
- **Find the big step first.** Measure with a trace or a profiler. Guesses about slow code are often wrong.
- **Then choose a cure.** Do less (an [index](../database-fundamentals/05-indexes.html), a smaller picture), do it earlier (a cache), do it at the same time, or do it later in the background.
- **Every cure costs something.** A cache can show old data. Doing things in parallel puts more load on everything behind it.
- **For web pages there are shared targets.** Google's Core Web Vitals count a page as good when 75% of visits meet each limit, for phones and computers separately:
| Metric | Measures | Good |
|---|---|---|
| LCP | when the main content shows | 2.5 s or less |
| INP | how soon it reacts to a tap | 200 ms or less |
| CLS | how much the page jumps | 0.1 or less |
INP replaced an older metric, FID, in March 2024. CLS is a score, not a time.

## Prove it with a load test {intermediate}
A page that is quick for one tester can fail at a hundred. A load test plays many visitors at once.
| Test | Load | Finds |
|---|---|---|
| Smoke | a few users | a broken script or page |
| Average load | a normal day | whether you meet the target |
| Stress | above the peak | what bends first |
| Spike | a sudden rush | slow scaling, full queues |
| Soak | normal, for hours | leaks, disks filling up |
| Breakpoint | more until it fails | the real limit |
Put the requirement in the test, so that it passes or fails by itself. This is k6:
```js
export const options = {
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.01'],
  },
};
```
Use data of real size. A test on an empty database proves little.

## The slow tail grows {advanced}
- **One page, many calls.** If each call is slow 1 time in 100, a page that waits for 100 calls is slow for about 63% of visits (1 - 0.99^100). With 10 calls it is about 10%.
  This assumes the calls are slow independently. If they share one slow disk, they are slow together.
- **What helps.** Ask fewer services, set a time limit and show the page without the late part, or send a second copy of a request that is late and take the first answer.
  That last trick is a hedged request. Use it only for requests that are safe to repeat, and only for the slowest few, or you add load at the worst moment.
- **Your test can hide it.** If each virtual user waits for an answer before asking again, a slow system receives fewer requests, and the numbers look better than life. This is called coordinated omission.
  Real visitors do not wait for each other. Use a test that starts requests at a fixed rate (an open model).

## Two laws worth knowing {advanced}
- **Little's law.** Things in progress = arrival rate x time each one stays. With 50 requests a second at 0.2 seconds each, 10 are in progress on average.
  If they slow down to 2 seconds, it is 100, and a pool of 20 database connections runs dry. This is how one slow query takes a whole site down.
  It holds for long-run averages in a system that is keeping up.
- **Amdahl's law.** Speeding up one part helps only as much as that part weighs. If a step is 75% of the time and you make it 10 times faster, the total becomes about 3.1 times faster, not 10.
  Even at infinite speed the rest remains, so the limit here is 4 times.
- **Together.** Amdahl tells you which part deserves work. Little tells you how much room to keep.

## What it means in practice
1. **Write targets as a percentile, a limit and a load.** "p95 under 800 ms at 60 requests a second" can be tested. "Under 800 ms" cannot.
2. **Measure real visitors as well as the test.** Your office network and new laptop are the best case.
3. **Fix the largest step, measure again, and stop at the target.** Speed beyond what anyone notices costs money and makes code harder to change.
4. **Explain it to a client like this.** "On average it is quick, but one visitor in twenty waits five seconds. We want to promise something about those people, not about the average."

## Check yourself
1. The average is 0.6 s and p95 is 5 s. What do you know?
   - [x] At least 1 visit in 20 takes 5 s or more
   - [ ] Half of the visits take about 0.6 s
   - [ ] The measurement must be wrong
   Why: p95 marks the edge of the slowest 5%. The average does not tell you where the middle is.
2. You add a second identical server. What improves for certain when nobody was queueing?
   - [x] Only the room for more visitors
   - [ ] The time each visitor waits
   - [ ] Both, by about half
   Why: One request takes as long as before. More servers shorten the queue, and there was none.
3. A step takes 10% of the total time. You make it 100 times faster. What happens to the total?
   - [x] About 10% less at best
   - [ ] About 100 times faster
   - [ ] About half
   Why: Amdahl's law. The other 90% is untouched.
4. Requests arrive at 100 a second and each stays 0.5 s. How many are in progress on average?
   - [x] 50
   - [ ] 200
   - [ ] 100
   Why: Little's law: 100 x 0.5 = 50.

## Go deeper
- [web.dev: Web Vitals](https://web.dev/articles/vitals): the current metrics and limits
- [Grafana k6: load test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/): when to run each test and for how long
- [The Tail at Scale](https://research.google/pubs/the-tail-at-scale/): Google's paper on slow requests in large systems
- [Marc Brooker on Little's law](https://brooker.co.za/blog/2018/06/20/littles-law.html): what it says about systems under stress
- [NN/g: response time limits](https://www.nngroup.com/articles/response-times-3-important-limits/): the 0.1, 1 and 10 second limits explained
