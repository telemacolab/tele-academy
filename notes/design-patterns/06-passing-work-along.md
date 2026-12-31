# Passing Work Along
> Who tells whom, who handles it, and who walks through the data? Seven patterns for how objects work together without knowing too much about each other.

## Observer: tell those who asked {beginner}
- **Problem.** When an order is placed, mail, stock and reports must know. The order code should not have to list them.
- **Idea.** Others sign up. The order announces what happened, and each listener does its own thing.
- **Use it when.** The number of listeners changes, or belongs to other people.
- **Cost.** You can no longer read what happens next. The order of the calls, and what to do when one fails, are now your problem.
<!-- play p-dp-observer -->
```python
class Orders:
    def __init__(self):
        self.listeners = []

    def place(self, order):
        for tell in list(self.listeners):
            tell(order)
```
- **You already meet it.** `addEventListener` in the browser, signals in Django. Django's own documentation advises a direct call where you can, because signals are hard to follow.
- **Across systems.** With a broker in between it is called publish/subscribe. See [Events and Messages](../architecture-patterns/05-events-and-messages.html).

## Iterator: one at a time {beginner}
- **Problem.** You want to go through a collection without knowing if it is a list, a tree or a file.
- **Idea.** A small object remembers where you are and gives you the next item.
- **Use it when.** In Python, all the time: `for` is built on it. A generator writes the iterator for you.
- **Cost.** An iterator is used up after one pass. If the collection changes during the walk, the result may be wrong or an error.
```python
def lines_with(path, word):
    with open(path) as file:
        for line in file:
            if word in line:
                yield line
```
Only one line is in memory at a time, so the file can be larger than the memory.

## Chain of responsibility: who can take it? {beginner}
- **Problem.** A request may be handled by one of several, and the sender should not know which.
- **Idea.** Put the handlers in a line. Each one handles the request or passes it on.
- **Use it when.** The handlers or their order come from settings.
- **Cost.** A request can reach the end with no answer. Decide what happens then.
<!-- play p-dp-chain -->
- **You already meet it.** A click in a web page moves up from the button to its parents. Web middleware is a close relative: each layer can answer, or pass the request on.
  In Python a list of functions and a loop is often all you need.

## Mediator: meet in the middle {intermediate}
- **Problem.** Ten form fields all change each other. Each knows nine others.
- **Idea.** They talk only to one object in the middle, which knows the rules. Planes talk to the tower, not to each other.
- **Use it when.** The rules are about the group, not about one member.
- **Cost.** The middle collects all the difficulty, and can become a god object (chapter 9).
- **Observer or mediator.** An observer's sender does not care who listens. A mediator knows its members and tells them what to do. A mediator is often built with observers.

## Memento: a saved moment {intermediate}
- **Problem.** You want to go back to an earlier state, without opening the object's private parts to everybody.
- **Idea.** The object hands out a sealed snapshot. Others can keep it and give it back, but not look inside.
- **Use it when.** A full copy is small, or undoing step by step is hard.
- **Cost.** Memory, for each saved moment. Data outside the object is not restored.
```python
@dataclass(frozen=True)
class Draft:
    title: str
    words: tuple[str, ...] = ()

history = [Draft("Menu")]
history.append(replace(history[-1],
                       words=("soup",)))
now = history[-2]
```
With immutable data the object is its own memento, and nothing needs to be copied to keep the old one. A savepoint in a database is the same idea.

## Visitor: a new job for old classes {advanced}
- **Problem.** You have a fixed set of classes, such as the parts of a document, and new jobs keep coming: print, count, check, export.
- **Idea.** Put each job in its own visitor, with one method for each class. In the original form each class has an `accept` method that calls the right one.
- **Use it when.** The classes rarely change and the jobs often do.
- **Cost.** A new class means a change in every visitor.
- **In Python.** `functools.singledispatch` or `match` picks the right code by type, and the classes need no `accept`.
```python
@singledispatch
def words(node):
    raise TypeError(type(node))

@words.register
def _(node: Text):
    return len(node.text.split())

@words.register
def _(node: Page):
    return sum(words(p) for p in node.parts)
```
- **You already meet it.** `ast.NodeVisitor` walks Python source code. Many linters work in a similar way.

## Interpreter: a small language {advanced}
- **Problem.** Users want to write rules themselves: "over 50 and in Oslo".
- **Idea.** Turn the rule into a small tree, and give each kind of node a way to work itself out.
- **Use it when.** The language is tiny and changes slowly. For anything larger, use a parser library or a language that exists.
- **Cost.** You now own a language: error messages, documentation and limits.
```python
def holds(rule, order):
    match rule:
        case ("and", a, b):
            return (holds(a, order)
                    and holds(b, order))
        case ("over", amount):
            return order["total"] > amount
        case ("city", name):
            return order["city"] == name
    raise ValueError(rule)
```
- **Never use `eval` on what users write.** It runs any Python code, not only your rules.
- **You already meet it.** Regular expressions, SQL and page templates. Some modern lists, such as the one at Refactoring.Guru, leave this pattern out.

## What it means in practice
1. **Prefer the direct call.** If there is one listener and you own both sides, call it. Use observers when you do not know who is listening.
2. **Decide what an error means.** Must the order fail if the mail fails? If not, send the mail later from a queue.
3. **Remove listeners.** A listener that is never taken away keeps its object alive. This is a common memory leak in long-running programs.
4. **Explain it to a client like this.** "When an order arrives, the system rings a bell. New departments can listen for the bell, and we do not need to change how orders work."

## Check yourself
1. Placing an order crashes because the report listener failed. What went wrong in the design?
   - [x] A listener's error reached the sender
   - [ ] Too many listeners
   - [ ] The report should have been a mediator
   Why: In a plain observer the calls run one after another in the same place. An error stops them unless you catch it.
2. New jobs come every month, and the classes have been the same for years. Which pattern fits?
   - [x] Visitor
   - [ ] Memento
   - [ ] Chain of responsibility
   Why: Each job is one new visitor, and the classes stay as they are.
3. You loop over the same generator twice. What does the second loop give?
   - [x] Nothing at all
   - [ ] All items
   - [ ] An error about a changed collection
   Why: A generator remembers its place, and it is already at the end. Create a new one.
4. A request passes every handler in a chain and nobody takes it. What should happen?
   - [x] Something you decided beforehand
   - [ ] The first handler gets it again
   - [ ] The pattern makes sure that this cannot occur
   Why: It is the known weakness of a chain. Put a last link there that gives a clear answer.

## Go deeper
- [Refactoring.Guru: observer](https://refactoring.guru/design-patterns/observer): structure and examples in many languages
- [Django: signals](https://docs.djangoproject.com/en/stable/topics/signals/): a real observer, and a warning about using it
- [Python Patterns: iterator](https://python-patterns.guide/gang-of-four/iterator/): what `for` does behind the curtain
- [Python docs: singledispatch](https://docs.python.org/3/library/functools.html): choosing a function by type
- [Refactoring.Guru: visitor](https://refactoring.guru/design-patterns/visitor): the original form, with `accept`
