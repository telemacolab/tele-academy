# Before the Patterns: Good Design
> Most patterns serve three ideas: keep together what changes together, hide what may change, and depend on a promise instead of a detail. Learn these first and the patterns become easy to remember.

## Coupling and cohesion {beginner}
Good design makes the next change cheap. Two words describe how.
- **Coupling.** How much one part must know about another. If you change how prices are stored and nine files break, the coupling is high.
  Some coupling is needed, or the parts could not work together. Aim for little of it, and point it at things that rarely change.
- **Cohesion.** How well the things inside one part belong together. A module that sends mail, rounds prices and reads files has low cohesion.
- **Encapsulation.** A part offers a few operations and keeps its data and choices to itself. A clinic's front desk books a time for you. You do not write in its calendar.
- **Interface.** The promise a part makes to others: what you can ask, and what you get. What is behind it may change.
<!-- play p-dp-ripple -->

## What a pattern is, and is not {beginner}
A design pattern is a named solution to a problem that keeps coming back, together with when it fits and what it costs.
- **It is.** A shared word, a rough shape, and a warning about the price. "Put an adapter there" says in five words what would take a drawing.
- **It is not.** A library, finished code, or a mark of quality. Code with no patterns can be excellent.
- **Where the names come from.** The book *Design Patterns* (Gamma, Helm, Johnson and Vlissides, 1994) described 23. The authors are known as the Gang of Four, or GoF.
  Five are about creating objects, seven about putting them together, and eleven about how they work together.

## Composition over inheritance {intermediate}
Inheritance says "a B is an A". Composition says "a B has an A, and asks it to do the work".
```python
from typing import Protocol

class Sender(Protocol):
    def send(self, to: str, text: str): ...

class Booking:
    def __init__(self, sender: Sender):
        self.sender = sender

    def confirm(self, who: str):
        self.sender.send(who, "See you soon")
```
- **Why prefer it.** You can swap the sender while the program runs, and use a fake one in a test. A subclass is tied to its parent's insides, and a change there can break it.
- **When inheritance fits.** The child can stand in for the parent everywhere, and the parent was made to be extended. Framework base classes are the usual case.
- **What composition costs.** More small objects, and one more jump when you read the code.

## SOLID, and how each is misused {intermediate}
Five principles collected by Robert C. Martin. They are advice, not laws.
| Principle | Example | Misuse |
|---|---|---|
| Single responsibility: one source of change | pay rules and page layout in two modules | a class for each tiny function |
| Open/closed: add without editing | a new export format is a new class | hooks for changes nobody asked for |
| Liskov substitution: a subtype keeps the promise | a read-only list must not pose as a normal list | inheriting only to reuse code |
| Interface segregation: small promises | a report needs `read`, not `read` and `delete` | thirty one-method interfaces |
| Dependency inversion: depend on the promise | `Booking` knows `Sender`, not a mail server | an interface for every class |
- **"One reason to change" means people.** Martin explains it as who asks for the change. If the accountant and the designer both edit one file, split it.
- **Liskov is about behaviour.** If a caller relies on `append` working, a subtype that raises an error there breaks the promise, even though the method exists.

## DRY and the Law of Demeter {intermediate}
- **DRY: do not repeat yourself.** Each piece of knowledge has one home. A tax rate in the code, the database and a document is three chances to be wrong.
- **The trap in DRY.** Two functions can look the same and mean different things. If delivery and refunds both allow 14 days, that may be chance.
  Merge them and the next change adds a flag, then another. When that happens, undo the merge and let the two grow apart.
- **Law of Demeter.** Talk to your neighbours, not to their neighbours. `order.customer.address.city` ties you to three classes. `order.delivery_city()` ties you to one.
  It is about hidden structure, not about counting dots. A chain such as `text.strip().lower()` is fine, and so is reading plain data.

## Where the rules pull apart {advanced}
- **DRY against coupling.** A shared library removes repetition and ties every user of it to one release. Between two services, a little repetition is often cheaper.
- **Open/closed needs a guess.** You can be open to one kind of change, not to all. Wait until you have seen the change once or twice, then make room for it.
- **An interface moves the cost.** The detail behind it is now cheap to change, and the promise itself is expensive. A promise with one user and one implementation may only add a file.
- **Depth beats number.** A small interface over a lot of work hides much. A wide interface over little work hides nothing, and the reader pays for both.
- **Context decides.** A script used for one week needs none of this. A system that ten people will change for ten years needs most of it.
  See [Easy to Change](../non-functional-requirements/06-easy-to-change.html) for how to make that a requirement.

## What it means in practice
1. **Look at your last five changes.** Which files changed together? If they live far apart, that is coupling you pay for.
2. **Name the change before you add a layer.** "This lets us switch payment provider" is a reason. "It is cleaner" is not yet one.
3. **Prefer the plain version first.** A function is easier to turn into a pattern than a wrong pattern is to undo.
4. **Explain it to a client like this.** "We are putting the payment part behind a standard plug. It takes a few days now, and changing provider later will not touch the rest of the shop."

## Check yourself
1. You change how stock is stored, and only the stock module changes. What does that show?
   - [x] Low coupling to the stored form
   - [ ] High coupling between the modules and stock
   - [ ] Low cohesion in stock
   Why: The others depend on what the stock module promises, so its inside can change freely.
2. Two rules are word for word the same today, but belong to different departments. What is safest?
   - [x] Keep both, and note why they match
   - [ ] Merge them, as DRY asks
   - [ ] Merge them and add a flag for the difference
   Why: DRY is about knowledge, and here there are two pieces of it that happen to match.
3. A subclass of a list raises an error on `append`. Which principle does it break?
   - [x] Liskov substitution
   - [ ] Single responsibility
   - [ ] Interface segregation
   Why: Code that was promised a list will fail when it gets this one.
4. What is part of a pattern's description?
   - [x] When it fits and what it costs
   - [ ] A tested library to install
   - [ ] Proof that the code is well designed
   Why: A pattern is knowledge about a problem and a solution. You still write the code, and you may decide not to.

## Go deeper
- [Composition over inheritance](https://python-patterns.guide/gang-of-four/composition-over-inheritance/): the principle worked through in Python, by Brandon Rhodes
- [The Single Responsibility Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html): Robert C. Martin on what a "reason to change" is
- [The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction): Sandi Metz on when removing repetition makes things worse
- [Reducing Coupling](https://martinfowler.com/ieeeSoftware/coupling.pdf): a short article by Martin Fowler
- Design Patterns, by Gamma, Helm, Johnson and Vlissides: the first chapter is about design in general
