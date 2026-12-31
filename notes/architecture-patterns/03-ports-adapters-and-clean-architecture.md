# Ports, Adapters and Clean Architecture
> Keep the rules of the business in the middle, and let the database, the web and the mail server plug in from outside. Then you can test and change each without the others.

## The problem it solves {beginner}
In plain layers, the business rules sit on top of the data access. So the rules know about SQL. If you want to test "a full day takes no more bookings", you first need a database.
- **The idea.** Turn that last arrow around. The rules say what they need, in their own words. The database code fits itself to that.
- **Think of a wall socket.** The house defines the shape of the socket. A lamp, a kettle or a tester can be plugged in, and the wiring in the wall stays as it is.
- **Inside.** What would still be true if you used paper: prices, limits, who may cancel.
- **Outside.** What is there because of technology: HTTP, SQL, queues, files, the clock.

## Ports and adapters {beginner}
- **Port.** A conversation with a purpose, described by the inside. "Where bookings are kept" is a port. In code it is often an interface.
- **Adapter.** The piece that translates between a port and one technology. One port can have many adapters: PostgreSQL, a file, a list in memory.
- **Driving side.** Things that start the conversation: a web page, a command line, a test.
- **Driven side.** Things that the application calls: a database, a mail service, a payment provider.
<!-- play p-socket -->
Alistair Cockburn described this under the name hexagonal architecture. The six sides mean nothing special. They leave room to draw several ports.

## What it looks like in code {intermediate}
The rule, and the port that it needs. Note what is missing: there is no SQL and no web framework.
```python
from typing import Protocol

class Bookings(Protocol):
    def count(self, day: str) -> int: ...
    def add(self, day: str, who: str): ...

def book(day: str, who: str, kept: Bookings):
    if kept.count(day) >= 8:
        raise ValueError("The day is full")
    kept.add(day, who)
```
An adapter for tests, and a test that needs no database:
```python
import pytest

class InMemory:
    def __init__(self):
        self.rows = []
    def count(self, day):
        days = [d for d, _ in self.rows]
        return days.count(day)
    def add(self, day, who):
        self.rows.append((day, who))

def test_a_full_day_is_refused():
    kept = InMemory()
    for n in range(8):
        kept.add("Mon", f"guest {n}")
    with pytest.raises(ValueError):
        book("Mon", "Ana", kept)
```
- **Who connects them?** One place at the edge, run at the start, creates the real adapter and hands it over. Handing a part what it needs is called dependency injection. It does not require a framework.
- **The PostgreSQL adapter.** It has the same two functions with SQL inside. It gets its own tests, against a real database.

## Hexagonal, onion, clean {intermediate}
Three names, one rule.
| Name | Who, when | Its emphasis |
|---|---|---|
| Hexagonal | Cockburn, 2005 | inside and outside |
| Onion | Palermo, 2008 | rings around the core |
| Clean | Martin, 2012 | rings with named roles |
- **The dependency rule.** Code in an inner ring does not mention anything from an outer ring: no import, no class name, no data format.
- **Calls can still go outward.** The rule calls the database while the program runs. But in the source code, the database adapter depends on the port. This is called dependency inversion.
- **Rings are not folders.** You can copy the four folder names from a blog and still have SQL in your rules. Look at the imports.

## Where it leaks {advanced}
- **Two people at once.** In the code above, two requests can both count 7, and both add. Now nine people are booked. The in-memory test did not find this.
  Put the promise in the port: one function `add_if_free(day, who, limit)`, which the adapter makes safe with a lock or a constraint. "Must happen as one step" is a business need, so the port should say it.
- **A fake is a claim.** Your list in memory may sort differently, accept duplicates or ignore upper case. Run one shared set of tests against both the fake and the real adapter.
- **Ports that copy the technology.** A port with `run_query(sql)` hides nothing. Name it after the need: `open_orders_for(customer)`.
- **Speed.** Loading 10,000 rows into tidy objects to add up one number is slow. Let the port offer `total_for(month)`, and let SQL do the sum.
- **Do not hide what matters.** A payment provider can be down for a minute. The inside must know that "no answer yet" exists.

## What it costs {advanced}
- **More pieces.** An interface, an adapter, often a second set of data classes, and code that copies between them. For a simple form over one table, that is mostly ceremony.
- **"We can swap the database" is a weak reason.** It happens rarely, and a real swap also changes data, speed and operations. The daily gain is in tests, and in rules that you can read in one place.
- **Where it pays.** Rules with many cases, a long life, several ways in, or outside services that change often.
- **Where it does not.** Reports, small admin screens, prototypes, or a service that only moves data from one place to another.
- **You can do half.** Use one port where it hurts, usually around the payment or mail service, and plain code elsewhere.

## What it means in practice
1. **Find one rule that you can only test with a database.** Move it into a function that takes what it needs as arguments. That is the first step, and it is often enough.
2. **Name ports after needs.** If the name contains a product, such as `RedisStore`, it is an adapter.
3. **Check imports in the build.** The inside may not import the web framework or the database library.
4. **Explain it to a client like this.** "Your rules are kept apart from the technology around them. If the payment company changes, we replace a plug and leave the wiring alone."

## Check yourself
1. Who should decide what a port looks like?
   - [x] The business rules that use it
   - [ ] The database behind it
   - [ ] The web framework
   Why: The inside says what it needs. If the database shapes the port, the database has leaked in.
2. A test calls `book()` directly. What is the test, in the words of this chapter?
   - [ ] A driven adapter
   - [x] Something on the driving side
   - [ ] A port
   Why: It starts the conversation, just as a web page would.
3. The rule calls the database at run time. Does that break the dependency rule?
   - [ ] Yes, the inside may not call out
   - [ ] Only if the database is slow
   - [x] No, the rule is about what the source code mentions
   Why: The inside knows only its own port. The adapter depends on the port, so the arrow in the code points inward.
4. Where is this structure most likely a waste?
   - [x] A screen that edits a list of postcodes
   - [ ] An insurance price calculation
   - [ ] Booking rules used by a site and an app
   Why: With hardly any rules, the extra pieces protect nothing.

## Go deeper
- [Hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture): Alistair Cockburn's original article
- [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html): Robert C. Martin's short post with the dependency rule
- [The Onion Architecture, part 1](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/): Jeffrey Palermo on coupling toward the centre
- [Wrapping objects](../design-patterns/03-wrapping-objects.html): the adapter as a design pattern, on a smaller scale
