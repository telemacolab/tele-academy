# Events and Messages
> Instead of calling another part and waiting, you can leave a message. The parts then need to know less about each other, and you need to know more about what happens when messages are late, doubled or out of order.

## Three kinds of message {beginner}
| Kind | Says | Expects |
|---|---|---|
| Command | "Print this receipt" | one receiver to do it |
| Event | "Order 71 was placed" | nothing |
| Query | "What is the price?" | an answer |
- **A command can be refused.** It is a request, in the form of an order: `PrintReceipt`.
- **An event is a fact.** It is named in the past: `OrderPlaced`. It cannot be refused, because it has already happened.
- **The difference is who decides.** The sender of a command knows what should happen next. The sender of an event leaves that to others.
- **A command in disguise.** If you publish `CustomerNeedsEmail` and rely on one receiver to act, it is a command. Send it as one, so that people can see the dependency.

## Queue or topic {beginner}
Both hold messages until someone is ready. They differ in who gets them.
<!-- play p-topic -->
- **Queue.** Each message goes to one worker. More workers empty it faster.
- **Topic.** Each subscriber gets its own copy. Adding a subscriber changes nothing for the sender.
- **Both together.** The usual set-up is a topic with one queue per kind of receiver, and several workers on each queue.
- **Broker.** The program in the middle that stores and passes on messages, such as RabbitMQ, Apache Kafka or a cloud service.
  Classic queues remove a message once it is handled. Kafka keeps messages in a log for a set time, so a new reader can start from the oldest one still kept. Since version 4.2 it can also share out single messages like a queue (share groups).

## Who leads: orchestration or choreography {intermediate}
An order needs payment, then cooking, then delivery. Who makes sure that it all happens?
<!-- play p-dance -->
- **Choreography.** No leader. Each service listens for an event, does its part and announces the result. Easy to extend, and hard to see as a whole.
- **Orchestration.** One service keeps the steps, sends commands and remembers how far each order is. Easy to follow, but it must know every step.
- **A rule of thumb.** Side effects that nobody waits for, such as statistics, fit choreography. A process that someone will ask about ("where is my order?") fits orchestration.
- **Other names.** A system without a leader is sometimes called broker topology, and one with a leader mediator topology.

## How much to put in an event {intermediate}
- **Notification.** "Order 71 was placed", and nothing more. Receivers ask for details. Events stay small, but every receiver calls back, and by then the order may have changed again.
- **Carried state.** The event contains what receivers need: items, address, total. They can work even if the orders service is down. In return, copies of the data live in many places and lag behind.
- **Contracts.** An event is a public promise, like an API. Add fields freely, do not rename or remove them, and say what each means.
- **Personal data.** An address in an event ends up in every subscriber and every log. Send only what is needed.

## Late, twice, or in the wrong order {advanced}
A receiver takes a message, does the work, and confirms it. If it crashes in between, the broker cannot know whether the work was done.
| Promise | Risk | How |
|---|---|---|
| At most once | may be lost | confirm, then work |
| At least once | may come twice | work, then confirm |
| Exactly once | narrow scope | extra machinery |
- **At least once is the usual choice.** So make receivers idempotent: handling the same message twice gives the same result as once. Chapter 9 shows how.
- **"Exactly once" has a border.** Kafka offers it for work that reads from Kafka and writes to Kafka. An email or a card payment outside needs its own protection.
- **Order holds only within a group.** Kafka keeps order within one partition, and messages with the same key go to the same one. Amazon SQS keeps it within a message group on FIFO queues, and standard queues promise only their best effort.
  So use the order number as the key. Then the events of one order stay in order, while different orders run side by side.
- **Retries break order.** If message 1 fails and is tried again later, message 2 may pass it. Put a version number in each event, and ignore older ones.

## When messages go wrong {advanced}
- **The poisonous message.** One that fails every time can block all others behind it. After a few attempts, move it to a separate place, a dead letter queue. Set an alarm on it and name an owner, or it becomes a graveyard.
- **Queues hide trouble.** A queue that grows looks calm from outside. Watch the age of the oldest message, more than the number.
- **A queue absorbs peaks, not a permanent lack of workers.** If more comes in than goes out all day, it fills up.
- **Loops.** A reacts to B, and B reacts to A. Give each chain an identifier and draw the flow, because the code does not show it.
- **Finding the thread.** Pass a correlation ID along in each message, so that you can collect all the steps of one order.

## What it means in practice
1. **Use a direct call when someone is waiting for the answer.** Use a message when the work can finish later.
2. **Name events in the past, and commands as orders.** If you cannot decide, you have not yet decided who is responsible.
3. **Test the ugly cases.** Send each message twice, and send two in the wrong order. Do this before launch.
4. **Explain it to a client like this.** "We leave a note on the counter and do not wait at the kitchen door. The kitchen can catch up after a busy hour, but we must handle a lost or doubled note."

## Check yourself
1. Which of these is an event?
   - [ ] `SendInvoice`
   - [x] `InvoiceSent`
   - [ ] `GetInvoice`
   Why: It states a fact in the past. The first is a command, the last a query.
2. Billing and Statistics must both see each order. Three Billing workers share the work. What fits?
   - [ ] One queue for all of them
   - [ ] One topic, with each worker as a subscriber
   - [x] A topic, with one queue per department
   Why: Each department gets a copy, and within Billing one worker takes each order. With each worker subscribed, orders would be billed three times.
3. A worker crashes after it charged a card, but before it confirmed the message. With at-least-once delivery, what follows?
   - [x] The message comes again
   - [ ] The message is lost
   - [ ] The payment is rolled back
   Why: The broker saw no confirmation. The worker must recognise that this payment was already made.
4. "Where is order 71 now?" is asked often. Which approach answers it more easily?
   - [ ] Choreography
   - [x] Orchestration
   - [ ] Neither can answer it
   Why: The orchestrator records the progress of each order. With choreography you must collect it from all services.

## Go deeper
- [What do you mean by "Event-Driven"?](https://martinfowler.com/articles/201701-event-driven.html): Martin Fowler separates four ideas that share one name
- [Event-driven architecture style](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven): broker and mediator, with their challenges
- [Choreography pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography): when to work without a leader, and what to watch
- [Kafka: message delivery semantics](https://kafka.apache.org/44/design/design): what is promised, and where the promise ends
- [DDIA, chapter 12](../designing-data-intensive-applications/12-stream-processing.html): streams, logs and time in depth
