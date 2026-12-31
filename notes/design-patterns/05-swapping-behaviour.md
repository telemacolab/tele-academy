# Swapping Behaviour
> The same request, handled in different ways. These four patterns take a decision out of a long `if` and give it a place of its own.

## Strategy: choose the way {beginner}
- **Problem.** A delivery price can be worked out in three ways, and the choice is an `if` in the middle of the order code.
- **Idea.** Give each way the same form, and hand the chosen one to the code that needs it.
- **Use it when.** There are several ways to do one step, and the choice comes from outside: a setting, a customer, a test.
- **Cost.** Somebody must still choose. With two short cases that rarely change, an `if` is easier to read.
```python
def flat(kilos): return 5
def by_weight(kilos): return 2 + 1.5 * kilos

def checkout(goods, kilos, delivery=flat):
    return goods + delivery(kilos)

checkout(40, 4, delivery=by_weight)
```
- **In Python a function is enough.** The book uses a class for each way. Where functions can be passed around like values, you seldom need one. Use a class when the way needs its own settings or several methods.
- **You already meet it.** `sorted(names, key=str.lower)` takes a strategy for comparing.

## Template method: fill in the steps {beginner}
- **Problem.** Several jobs have the same steps in the same order, and differ in one or two of them.
- **Idea.** A base class holds the order. Subclasses fill in the steps.
- **Use it when.** The order must not change, and others will add their own versions. This is how many frameworks work: do not call us, we call you.
- **Cost.** The subclass depends on the parent's hidden order of calls. If you must read the parent to write the child, the design leaks.
- **You already meet it.** In `unittest`, each test runs `setUp`, then the test, then `tearDown`. You write the parts and never call them.
```python
class Import:
    def run(self, path):
        for row in self.read(path):
            if self.valid(row):
                yield row

    def valid(self, row): return True
    def read(self, path):
        raise NotImplementedError
```
Strategy does the same with composition: pass `read` and `valid` in as functions.

## State: the answer depends on where you are {intermediate}
- **Problem.** An order can be new, paid or sent. Every method begins with the same chain of questions about the status.
- **Idea.** Each state decides what every action means, and which state comes next. The order holds its current state and asks it.
- **Use it when.** The behaviour really differs between states, and there are rules about the way from one to another.
- **Cost.** The whole picture is spread over many classes. Draw it.
<!-- play p-dp-state -->
If the states differ only in what may follow, a table is shorter and shows all the rules at once.
```python
NEXT = {
    ("new", "pay"): "paid",
    ("new", "cancel"): "cancelled",
    ("paid", "send"): "sent",
    ("paid", "cancel"): "cancelled",
}

def step(state, action):
    if (state, action) not in NEXT:
        raise ValueError((state, action))
    return NEXT[state, action]
```
A TCP connection is a classic example: "close" means different things while listening and while connected.

## Command: a request you can keep {intermediate}
- **Problem.** You want to queue an action, log it, repeat it, or undo it. A plain call is gone as soon as it is made.
- **Idea.** Turn the request into an object that holds all it needs to run later.
- **Use it when.** The one who asks and the one who does it are separated in time or place.
- **Cost.** A class or a record for each action.
- **You already meet it.** A task in a job queue such as Celery, an action in Redux, and a database migration with its way back.
  If you only need "run this later", a function with its arguments is enough: `functools.partial(save, order)`.

## Undo {intermediate}
Each command knows how to run and how to take itself back. Two stacks do the rest.
<!-- play p-dp-undo -->
```python
class Clear:
    def do(self, table):
        self.old = list(table)
        table.clear()

    def undo(self, table):
        table[:] = self.old
```
- **Remember what you destroy.** "Add" can be undone by removing. "Clear" can be undone only if it kept a copy.
- **A new action empties the redo stack.** The future you undid no longer fits.
- **Two ways to go back.** Run the opposite action, or restore a saved picture of the whole. The second is the [memento](06-passing-work-along.html).

## Strategy or state? {advanced}
The two have the same structure: an object holds another and passes the work on. They differ in who changes it.
| | Strategy | State |
|---|---|---|
| Who chooses | the caller | the object itself, as things happen |
| Knows the others | no | often, it names the next one |
| How often it changes | rarely, often once | many times in a life |
- **Illegal states.** The best state design makes a wrong combination impossible to write. A `Sent` class with a tracking number beats three fields that must agree.
- **Two requests at once.** State in memory does not stop two servers from sending the same order. Let the database decide: `UPDATE ... SET status = 'sent' WHERE id = 7 AND status = 'paid'`, then check that one row changed.
- **Strategies must agree.** If one returns euros and another cents, the swap compiles and the bill is wrong. Run the same tests on each.

## Commands in the real world {advanced}
- **Some things cannot be undone.** A sent mail and a paid invoice stay. You can only add a new action that makes up for it, such as a refund.
- **Commands as data.** To put a command in a queue, store its name and arguments, not a pickled object. The code may have changed before it runs, and loading a pickle from a stranger can run their code.
- **They may run twice.** Many queues deliver at least once. Give each command an id, and ignore one you have already done.
- **A word with two uses.** In [CQRS](../architecture-patterns/06-cqrs-and-event-sourcing.html) a command is a message that asks for a change. It is a relative of this pattern, with less in it: no `do` method.

## What it means in practice
1. **Find the repeated question.** If the same `if status ==` appears in four methods, you have a state machine that nobody has drawn.
2. **Start with a function or a table.** Move to classes when each case has data and several operations of its own.
3. **Draw the states with the client.** They often find the missing arrow: what if it is cancelled after it was sent?
4. **Explain it to a client like this.** "The rules for delivery prices are now separate cards. We can add a card for the holidays without opening the rest of the checkout."

## Check yourself
1. In Python, what is the simplest strategy?
   - [x] A function passed as an argument
   - [ ] An abstract base class with one subclass per case
   - [ ] A module you replace
   Why: A function already is a piece of behaviour that you can hand over.
2. What separates state from strategy?
   - [x] A state changes itself as things happen
   - [ ] A state must be a class, a strategy must not
   - [ ] A strategy holds no data
   Why: The structure is the same. A strategy is chosen from outside and usually stays.
3. You undo twice, then add something new. What happens to redo?
   - [x] It is emptied
   - [ ] It is kept
   - [ ] It runs the two steps before the new one
   Why: Those steps were made for a situation that no longer exists.
4. A command sends a mail. How do you undo it?
   - [x] You cannot, you can only send another
   - [ ] Restore a saved copy of the whole outbox
   - [ ] Remove the command from the stack
   Why: The effect has left the system. The best you can do is an action that makes up for it.

## Go deeper
- [Refactoring.Guru: strategy](https://refactoring.guru/design-patterns/strategy): the pattern and how it relates to its neighbours
- [Refactoring.Guru: state](https://refactoring.guru/design-patterns/state): when it helps and when it is too much
- [Refactoring.Guru: command](https://refactoring.guru/design-patterns/command): undo, queues and combined commands
- [Python docs: unittest](https://docs.python.org/3/library/unittest.html): a template method you use every day
- Head First Design Patterns, by Eric Freeman and Elisabeth Robson: opens with strategy
