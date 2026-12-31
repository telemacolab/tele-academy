# Creating Objects
> Making an object is easy. Deciding which one, with which parts, and how many, is where code gets tangled. Five classic patterns move that decision to one place.

## Factory: ask for it, do not build it {beginner}
- **Problem.** Forty places create a mail sender directly. Then a customer wants text messages.
- **Idea.** One function decides what to create. The rest of the code asks for "a sender" and uses the promise.
- **Use it when.** The choice depends on settings, input or place, or creation takes several steps.
- **Cost.** One more jump for the reader. For one kind of object, call the class.
```python
SENDERS = {
    "mail": MailSender,
    "sms": SmsSender,
}

def make_sender(kind: str):
    if kind not in SENDERS:
        raise ValueError(f"no sender: {kind}")
    return SENDERS[kind]()
```
This is often called a simple factory. It is useful and common, but it is not one of the 23 patterns.

## Factory method {beginner}
- **Problem.** A base class does the whole job, but one step must create something that only the subclass knows.
- **Idea.** Put that step in a method, and let subclasses override it.
- **Use it when.** You write a framework that others extend. Django does this: `FormView` handles the request, and your class may override `get_form()`.
- **Cost.** A new subclass just to change one object. In Python you can often pass the class or a function as an argument instead.
```python
class Report:
    def make_writer(self):
        return TextWriter()

    def save(self, rows):
        writer = self.make_writer()
        for row in rows:
            writer.write(row)

class PdfReport(Report):
    def make_writer(self):
        return PdfWriter()
```

## Abstract factory {intermediate}
- **Problem.** Several objects must match each other, such as currency, tax and date format for one country.
- **Idea.** One factory makes the whole family. Change the factory, and every part changes with it.
- **Use it when.** Mixing parts from two families would be a mistake. In .NET, a `DbProviderFactory` makes connections, commands and parameters that fit one database.
- **Cost.** A new kind of part means a new method in every factory.
  In Python, a module with functions, or an object that holds a few classes, usually does the same with less code.
<!-- play p-dp-family -->

## Builder {intermediate}
- **Problem.** An object needs many steps or many optional parts, and must not be used half finished.
- **Idea.** A builder collects the steps, then gives you the finished object.
- **Use it when.** The steps have an order, or the same steps can give different results. Java's `StringBuilder` is one small relative. Query builders such as SQLAlchemy's `select()` borrow the style: each call adds a part.
- **Cost.** A second class that mirrors the first.
  If the only problem is a long list of optional arguments, Python's keyword arguments already solve it.
```python
@dataclass(frozen=True)
class Booking:
    who: str
    room: str = "any"
    coffee: bool = False

b = Booking("Ana", coffee=True)
```

## Prototype {intermediate}
- **Problem.** You need many objects that are nearly the same, and setting one up is slow or fiddly.
- **Idea.** Keep one that is ready, copy it, and change what differs.
- **Use it when.** People design templates while the program runs, such as shapes in a drawing tool or a standard invoice.
- **Cost.** Copies can share parts by accident. `copy.copy` copies only the outside, so both objects point to the same inner list. `copy.deepcopy` copies the inside too, and may copy far more than you want.
```python
from dataclasses import replace

usual = Booking("Ana", room="Blue")
friday = replace(usual, coffee=True)
```
JavaScript's prototypes share the name but do something else: an object looks up missing properties in another object.

## Singleton, and why it is disputed {advanced}
- **Problem.** There must be exactly one of something, and everyone must reach it.
- **Idea.** The class creates its only object itself, and hands it out on request.
- **Two promises in one.** "Only one exists" can be a real rule. "Reachable from everywhere" makes it a global variable with a nicer name.
- **What it hides.** A function that uses it does not say so. You find out when a test fails because another test ran first.
- **What it cannot do.** It gives one object per process. Four worker processes have four, so it will not make a number unique across a system. That is a job for the database.
- **Threads.** If the object is created on first use, two threads can both create one unless you lock.
<!-- play p-dp-single -->

## One object without the pattern {advanced}
- **Create it once, pass it in.** Make one connection pool when the program starts, and give it to whoever needs it. There is still only one, and tests can use another. See [dependency injection](07-patterns-for-applications.html).
- **A Python module.** Its code normally runs once per process, on first import. An object at the top level of `settings.py` is shared by all who import it. It is still global, but nobody is surprised.
- **"Singleton" in a framework.** In Spring it means one object per container and name. The class itself does not enforce it, so you can still create a second one in a test.
- **When a global is fine.** Constants, and things with no state that anyone would notice. Loggers are a common, accepted exception: `logging.getLogger("shop")` returns the same object each time.

## What it means in practice
1. **Count the kinds.** One kind: call the class. Two or more, chosen by a setting: a dictionary and a function. A matching family: one object that makes them all.
2. **Keep choice at the edge.** Decide which sender to use where the program starts, not deep inside a calculation.
3. **Replace a singleton in small steps.** Add a parameter whose default is the old global, pass it from the callers, then remove the default.
4. **Explain it to a client like this.** "All settings for Norway now come from one place. Adding Denmark means filling in one new set, not searching the whole program."

## Check yourself
1. Which of these is not in the Gang of Four book?
   - [x] Simple factory
   - [ ] Abstract factory
   - [ ] Factory method
   Why: The simple factory is a handy habit with a common name. The other two are among the 23.
2. A Python class has nine optional settings. What do you reach for first?
   - [x] Keyword arguments
   - [ ] A builder with nine methods
   - [ ] An abstract factory
   Why: The language solves this already. A builder earns its place when there are steps or an order.
3. You run a singleton counter in four worker processes. How many counters are there?
   - [x] Four, one in each process
   - [ ] One
   - [ ] One, as long as each process uses a lock
   Why: Each process has its own memory. The pattern cannot see beyond it.
4. You `copy.copy` an order and add a line to the copy. The original changed too. Why?
   - [x] They share the inner list
   - [ ] The copy failed and returned the original object
   - [ ] Lists cannot be copied
   Why: A shallow copy makes a new outer object whose fields point to the same things.

## Go deeper
- [Refactoring.Guru: factory comparison](https://refactoring.guru/design-patterns/factory-comparison): six things people call "factory", side by side
- [Python Patterns: singleton](https://python-patterns.guide/gang-of-four/singleton/): why a module-level object is usually clearer
- [Python Patterns: abstract factory](https://python-patterns.guide/gang-of-four/abstract-factory/): the same job with plain callables
- [Python docs: copy](https://docs.python.org/3/library/copy.html): shallow, deep and `copy.replace`
- Head First Design Patterns, by Eric Freeman and Elisabeth Robson: a slow and friendly route through the factories
