# How Services Talk
> Every call over a network can be slow, fail or get no answer at all. This chapter covers the ways to call, the things that stand in between, and the habits that keep one slow service from stopping the rest.

## Wait, or leave a message {beginner}
- **Synchronous.** You call and wait, like a phone call. Simple to follow, and you know the result at once. Both sides must be available.
- **Asynchronous.** You leave a message and carry on, like a letter. The other side can be away for a while. The result comes later, or not at all, so you need a way to find out.
<!-- play p-ring -->
- **Chains add up.** If A waits for B, and B waits for C, their times add up, and A fails when either does.
- **Three outcomes.** A function returns or throws. A network call can also stay silent. Then you do not know whether the work was done.

## Ways to call {beginner}
| Way | Strong at | Watch out for |
|---|---|---|
| REST | public APIs, caching | many small calls |
| gRPC | fast internal calls | browsers |
| GraphQL | screens with varied needs | heavy queries |
| Webhook | "tell me when" | it may come twice |
- **REST.** Things have addresses, and you use HTTP's own verbs on them: `GET /orders/71`. Any tool can speak it.
- **gRPC.** You describe functions and messages in a file, and tools generate the code for both sides. It sends compact binary messages over HTTP/2 and can stream both ways. A browser cannot use it directly, and needs gRPC-Web, usually with a proxy in between.
- **GraphQL.** The client names exactly the fields it wants and gets them in one answer. The server must guard against very costly questions, and against one database call for each item in a list (the N+1 problem).
- **Webhook.** You give a partner an address, and they call it when something happens. Verify the signature, answer quickly, do the work afterwards, and expect repeats.

## What stands at the door {intermediate}
- **API gateway.** One entrance for all clients. It checks who you are, limits how often you may call, and passes the request to the right service. Keep business rules out of it, or it becomes the monolith that everyone waits for.
- **Backend for frontend (BFF).** One small backend for each kind of client. The phone gets one short answer, the desktop site a rich one. It suits teams that own both the screen and its backend. The price is some duplicate code.
- **Collecting answers.** Both can call five services at once and combine the results. Decide what to show if one is missing.

## How they find each other {intermediate}
Copies of a service come and go, and their addresses change.
- **Service discovery.** A list of which copies are alive now. Either the caller looks it up, or it calls one fixed name and a load balancer picks a copy. Kubernetes gives you the second kind.
- **Service mesh.** A layer of proxies that carries all traffic between services. It can encrypt, retry, measure and shift traffic without changes in the application code.
  The proxy used to sit next to every copy, as a sidecar. Istio now also offers ambient mode, with shared proxies.
- **Do you need one?** With five services, a library and the platform's own tools usually do. A mesh is one more system that you must understand at three in the morning.

## Timeouts and retries {intermediate}
- **Always set a timeout.** Many libraries wait very long by default, and gRPC sets no deadline unless you do. While you wait, you hold memory and a connection.
- **Choose it from measurements.** For example a little above the time within which 99% of normal calls finish.
- **Pass on what is left.** If the user waits at most 2 seconds and 1.5 are gone, the next call gets 0.5.
- **Retry with care.** Only for errors that may pass, only if repeating is safe, a few times, with growing pauses and some randomness (jitter) so that not everyone returns together.
<!-- play p-retry -->
- **Stop calling what is broken.** A circuit breaker refuses calls for a while after many failures. See [patterns for failure](../design-patterns/08-patterns-for-failure-and-concurrency.html).

## Changing a contract {advanced}
- **Add, do not alter.** A new optional field breaks nobody, provided that readers ignore what they do not know. Agree on that rule early.
- **Expand, move, contract.** Offer the new field next to the old one. Let callers move. Remove the old one when measurements show that nobody uses it.
- **A new version is a last resort.** `/v2` means that you run and repair both for as long as the slowest caller needs.
- **Meaning can break too.** If `total` starts to include tax, the format is the same and every caller is wrong.
- **Contract tests.** The caller writes down which request it sends and which parts of the answer it uses. The provider runs these examples in its own build. Both find a break before release, without starting all services together. Pact is a well-known tool.
  They check the form of the conversation. They do not replace a few tests of the whole chain.

## Fewer conversations {advanced}
- **Chatty borders.** If one screen needs 30 calls to another service, the border may be in the wrong place. Ask for a list in one call, or keep a copy of what you often need.
- **A copy beats a call, if it may be a bit old.** Listen to `PriceChanged` and keep the price yourself. Then Orders works even when Prices is down.
- **Trust.** Being inside the network is not proof of identity. Let services prove who they are, for instance with certificates on both sides (mutual TLS), and pass on which user they act for.
- **Tail latency.** If a page needs 20 calls in parallel, and each is slow 1% of the time, about 18% of pages are slow. Each extra call makes the rare case common.

## What it means in practice
1. **List every outgoing call with its timeout, its retries and its fallback.** Empty cells are your next outage.
2. **Use the plain option by default.** REST for the outside, one way of calling inside, and messages for what can wait.
3. **Agree on who retries.** One place in the chain, written down.
4. **Explain it to a client like this.** "Each service that we wait for can keep your customer waiting too. So we wait for few of them, with a time limit, and have an answer ready if one is silent."

## Check yourself
1. You call a payment service and get a timeout. What do you know?
   - [ ] The payment failed
   - [x] Nothing certain about the payment
   - [ ] The payment succeeded, but slowly
   Why: The request, the work or the answer may have been lost. Ask for the status, or repeat with an idempotency key (chapter 9).
2. Each of three levels tries up to 3 times. The database at the bottom is down. How many calls can one click cause there?
   - [ ] 3
   - [ ] 9
   - [x] 27
   Why: They multiply: 3 × 3 × 3. A struggling database gets the most traffic at the worst moment.
3. A phone app and a large desktop site need very different answers. What fits?
   - [x] A backend for each frontend
   - [ ] A service mesh
   - [ ] Longer timeouts
   Why: Each gets an API shaped for it. A mesh is about traffic between services.
4. What do contract tests check?
   - [ ] That the provider is fast enough
   - [x] That both sides agree on requests and answers
   - [ ] That the business rules are right
   Why: They compare what callers rely on with what the provider returns.

## Go deeper
- [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/): Marc Brooker of Amazon on how retries help and harm
- [gRPC: deadlines](https://grpc.io/docs/guides/deadlines/): why there is no default, and how a deadline travels along
- [Backends For Frontends](https://samnewman.io/patterns/architectural/bff/): Sam Newman on how many, and who owns them
- [API gateway pattern](https://microservices.io/patterns/apigateway.html): the choices, with drawings
- [Pact: introduction](https://docs.pact.io/): contract tests step by step
