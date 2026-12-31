# Building Structures
> Three patterns for how many objects fit together: treat a group like a single thing, let two sides grow without multiplying, and share what is the same.

## Composite: a group acts like one {beginner}
- **Problem.** A gift box holds a tea and a smaller box. To find the price you must know which is which, and how deep it goes.
- **Idea.** The single thing and the group answer the same question. A group asks its children and combines the answers.
- **Use it when.** Your data is a tree of parts within parts, and callers should not care about the depth.
- **Cost.** Some operations make sense only for groups. Nobody can add a child to a tea bag.
<!-- play p-dp-tree -->
```python
@dataclass
class Item:
    cost: int
    def price(self) -> int:
        return self.cost

@dataclass
class Box:
    parts: list
    wrapping: int = 0
    def price(self) -> int:
        total = self.wrapping
        for part in self.parts:
            total += part.price()
        return total
```
Python needs no shared base class here. It is enough that both have `price()`. A `Protocol` lets a type checker confirm it.

## Trees you already use {beginner}
- **A web page.** The browser's DOM is a tree of nodes. Remove a `div`, and all that is inside goes too.
- **Tests.** In Python's `unittest`, a `TestSuite` holds tests and other suites, and is run the same way as one test.
- **User interfaces.** A React component is built from components. A window holds panels, which hold buttons.
- **Conditions.** Django's `Q` objects combine with `&` and `|`. The result is another `Q` that you can combine again.
- **Folders, almost.** A disk is a tree, but files and folders do not offer the same operations. You read a file and list a folder.

## Bridge: two sides that grow apart {intermediate}
- **Problem.** You have reminders and invoices, sent by mail or text message. One class for each pair gives four. A third channel gives six.
- **Idea.** Split it into two sides. The message knows what to say, the channel knows how to deliver, and the message holds a channel.
- **Use it when.** Two things vary for different reasons, and any mix should work.
- **Cost.** With one kind on either side, the split is only an extra file. The promise between the sides is also hard to change later.
<!-- play p-dp-bridge -->
```python
class Reminder:
    def __init__(self, channel):
        self.channel = channel

    def send(self, who, when):
        text = f"See you at {when}"
        self.channel.deliver(who, text)

Reminder(Sms()).send("Ben", "10:00")
```
- **You already meet it.** In Python's `logging`, loggers and handlers are separate, so any logger can write to a file, a screen or a server. JDBC in Java separates your code from the driver for each database.

## Flyweight: share what is the same {intermediate}
- **Problem.** A map shows 100,000 trees. Each object carries its own copy of the same picture, and memory runs out.
- **Idea.** Split the data. What is the same for many (the picture) is stored once and shared. What differs (the position) stays outside.
- **Use it when.** There are very many objects, much of their content repeats, and you have measured that memory is the problem.
- **Cost.** The shared part must not change, or it changes for everyone. The code is also harder to follow.
```python
from functools import lru_cache

@lru_cache(maxsize=None)
def picture(kind: str) -> Picture:
    return Picture(kind, load(kind))

trees = [(x, y, picture("oak"))
         for x, y in places]
```
- **You already meet it.** Java keeps ready-made objects for small whole numbers, and so does CPython. A font holds one drawing of the letter "a", used wherever the letter appears.
  Because of this, `is` can seem to work for small numbers in Python. Compare values with `==`.

## Hard questions in a composite {advanced}
- **Where does `add` live?** On both, and a single item must refuse it, which breaks the promise. Only on the group, and callers must know which they hold. Most code today chooses the second.
- **Loops.** If box A ends up inside box B inside box A, `price()` keeps calling itself until the program fails. Check when a part is added.
- **Shared parts.** The same box in two places makes the structure a graph. A total then counts it twice, which may or may not be right.
- **Depth.** Python stops a recursion at about 1,000 levels by default. If a stranger can send you the tree, limit the depth yourself.
- **Repeated work.** Asking for a total walks the whole tree. You can store the sum in each group, but then every change must clear the stored sums all the way up.
- **Trees in a database.** A table with a `parent_id` needs a recursive query. See [SQL and Joins](../database-fundamentals/04-sql-and-joins.html).

## Telling them apart {advanced}
- **Bridge or strategy.** In code they can be identical: an object holds another and asks it to work. A [strategy](05-swapping-behaviour.html) swaps one step. A bridge separates two whole families that both grow.
- **Bridge or adapter.** A bridge is planned before the parts exist. An adapter repairs a mismatch afterwards.
- **Composite or decorator.** Both hold something of their own kind. A decorator has one child and adds to it. A composite has many and combines them.
- **Flyweight or cache.** The mechanism is the same table of ready objects. A cache saves time and may forget. A flyweight saves memory, and needs its objects to be shared and unchanging.
- **Before a flyweight, try data.** Columns of plain numbers, as in NumPy, or a class with `__slots__`, often save more with less trouble.

## What it means in practice
1. **Look for "part of" in the domain.** Menus, bills of materials, organisations and permissions are natural trees. Say so, and the composite follows.
2. **Multiply before you subclass.** Write down how many kinds and how many channels. If the product is growing, split the two.
3. **Measure memory first.** In Python, `tracemalloc` shows where it goes. Share only what the numbers point to.
4. **Explain it to a client like this.** "Today every new channel means rewriting each message. After this change, a new channel is one piece of work, and all messages can use it."

## Check yourself
1. What makes a composite pleasant to use?
   - [x] A single item and a group answer the same call
   - [ ] Every item in the tree is stored only once in memory
   - [ ] Groups cannot contain other groups
   Why: The caller asks for `price()` and does not need to know what is inside.
2. You have 5 kinds of message and 4 channels. How many classes with a bridge?
   - [x] 9
   - [ ] 20
   - [ ] 5
   Why: Five on one side and four on the other. One class for each pair would need 20.
3. What must be true of the shared part in a flyweight?
   - [x] It does not change
   - [ ] It is small
   - [ ] It holds the position of each object
   Why: Many objects point to it. A change made for one would appear in all.
4. You add a wrapper so that an old library fits your code. Is it a bridge?
   - [x] No, it is an adapter
   - [ ] Yes, since two sides are now connected
   - [ ] Yes, a small one
   Why: It repairs a mismatch after the fact. A bridge is a split you plan.

## Go deeper
- [Refactoring.Guru: bridge](https://refactoring.guru/design-patterns/bridge): the pattern most people find hardest, with drawings
- [Python Patterns: composite](https://python-patterns.guide/gang-of-four/composite/): when equal treatment helps and when it misleads
- [Python Patterns: flyweight](https://python-patterns.guide/gang-of-four/flyweight/): why a function is clearer than a clever class
- [Python docs: unittest](https://docs.python.org/3/library/unittest.html): `TestSuite`, a composite you may have run today
