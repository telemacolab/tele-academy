# Choosing, and Anti-patterns
> Knowing the patterns is half of it. The other half is seeing when one is needed, getting there in small steps, and noticing when a pattern has become the problem.

## From smell to pattern {beginner}
A code smell is a quick sign that something deeper may be wrong. It is a reason to look, not a verdict.
| You see | Consider | Try first |
|---|---|---|
| the same `if` on a type in many places | strategy, state | a dictionary |
| a supplier's names all over your code | adapter | one module |
| a subclass for every combination | decorator, bridge | arguments |
| a long constructor call | builder | keyword arguments |
| one event, a growing list of calls | observer | a plain list of functions |
| fields that all change each other | mediator | one function with the rules |
| loops that know how the data is stored | iterator | a generator |
| tests that need the real database | dependency injection | one argument |
Read the last column first. Often you can stop there.

## Walk towards a pattern {beginner}
Do not start with a pattern. Let the code show you that it needs one.
1. **Write the plain version.** One case, no layers. Cover it with tests.
2. **At the second case, wait.** Two examples rarely show what they really share.
3. **At the third, look again.** What is the same, what differs, and who asks for the changes?
4. **Refactor first, then add.** Change the structure without changing what it does. Then the new case is easy to put in.
5. **Stop when it is good enough.** A half pattern that solves the problem is a success.
```python
# before: the same question in many places
if kind == "sms": cost = 0.05
elif kind == "mail": cost = 0

# after: one home, no classes yet
COST = {"sms": 0.05, "mail": 0}
cost = COST[kind]
```

## Anti-patterns to know by name {intermediate}
An anti-pattern is a common answer that looks good and makes things worse.
- **God object.** One class knows and does nearly everything, and every change touches it.
  Move out one group of fields and the methods that use them, then the next. Do not rewrite it all at once.
- **Golden hammer.** You know one tool well, so every problem gets it. Signs are a queue between two functions, or a class with one method and no data.
- **Premature abstraction.** You build the general solution before you have seen two real cases, and guess wrong about what varies.
- **Speculative generality.** Hooks, settings and base classes for a future that never came. If tests are the only user, delete it.
  The name for the cure is YAGNI: you are not going to need it. It speaks about features you guess at. It is no excuse for code that is hard to change.
- **Pattern names as decoration.** `AbstractOrderStrategyFactoryManager` describes the parts and not the job. Name things after what they do for the business.

## The anemic model debate {intermediate}
An anemic domain model has classes with only data, while all the rules sit in services.
- **Against it.** Martin Fowler calls it an anti-pattern: you pay for mapping objects to tables, and get no help with the rules. Nothing stops a service from setting a wrong total.
- **For it.** Many systems have few rules. Plain data and functions are then easy to read, test and send. Functional programs separate data and behaviour on purpose.
- **A fair test.** Can the data get into a state that makes no sense, and who prevents it? If five services each check the same rule, move the rule next to the data.
- **A middle way.** Records that check themselves when they are created, and cannot change afterwards. The rules are functions beside them in the same module.

## Patterns in a functional style {advanced}
When functions can be passed around like values, many patterns shrink. Peter Norvig noted in 1996 that 16 of the 23 became simpler or disappeared in languages such as Lisp and Dylan.
| Pattern | Becomes |
|---|---|
| Strategy, command, factory | a function |
| Decorator | a function that returns a function |
| Template method | a function that takes functions |
| Iterator | a generator |
| Visitor | `match` on the type |
| Memento | immutable values |
| Singleton | a module, or one argument |
The idea does not go away. You still choose what may vary, and still pay for it.
<!-- play p-dp-grid -->
- **The expression problem.** Classes make a new kind cheap and a new job expensive. Functions with `match` do the opposite. Choose by what you expect to add.
- **Functional core, imperative shell.** Keep the decisions in pure functions, which depend only on their input. Do the reading, writing and sending around them. Much of the need for fakes in tests goes away.

## Talking about patterns in review {advanced}
- **Begin with the problem.** "When we add a third supplier, we must edit six files" opens a discussion. "Use a strategy here" closes it.
- **Ask what varies.** "What change does this layer make easier, and have we had that change?" It is a fair question for every abstraction.
- **Name the cost.** Each pattern adds a jump for the reader. Say that it is worth it, and why.
- **Do not argue about the label.** Whether it is a proxy or a decorator seldom matters. Whether the layer should be there does.
- **Removing is also design.** Taking out a pattern that no longer pays is good work. Fold a base class with one child back into the child.
- **Write down the large ones.** If a choice will be hard to undo, record it with the reasons. See [Choosing and Changing](../architecture-patterns/10-choosing-and-changing.html).

## What it means in practice
1. **Set a price.** Before you add a pattern, point to two real cases or one that is already planned.
2. **Read the history.** Files that change together again and again show where a boundary is missing or wrong.
3. **Remove one layer this month.** Choose an interface with one implementation and no test that replaces it.
4. **Explain it to a client like this.** "We could build for every country now. We suggest building for one, and keeping it easy to add the next. You pay for the second when you need it."

## Check yourself
1. You have one payment supplier and no plan for another. A colleague suggests a factory of strategies. What do you do?
   - [x] Keep one small module around the supplier
   - [ ] Build it, to be safe
   - [ ] Build it, but leave out the tests until it is used
   Why: One module already gives a change a single address. The rest is a guess about the future.
2. What is a code smell?
   - [x] A sign worth a closer look
   - [ ] A hidden bug
   - [ ] Proof that a pattern is missing
   Why: A long method can be fine. The smell tells you where to look, not what to find.
3. New kinds of product come often, and new operations almost never. What suits that?
   - [x] A class for each kind
   - [ ] One function with a `match` for each operation
   - [ ] A visitor per job
   Why: A new kind is then one new class. With functions or visitors, every one of them must change.
4. Which review comment helps the most?
   - [x] "A new supplier means edits in six files"
   - [ ] "This should be an abstract factory"
   - [ ] "This breaks the open/closed principle of SOLID"
   Why: It names a real cost that both of you can check, and leaves the solution open.

## Go deeper
- [Refactoring.Guru: code smells](https://refactoring.guru/refactoring/smells): the common signs, in groups
- [Catalog of refactorings](https://refactoring.com/catalog/): the small steps, from the book's own site
- [Anemic Domain Model](https://martinfowler.com/bliki/AnemicDomainModel.html): the case against it, by Martin Fowler
- [Yagni](https://martinfowler.com/bliki/Yagni.html): what building too early costs
- [Design Patterns in Dynamic Languages](https://norvig.com/design-patterns/): Peter Norvig's slides from 1996
- Refactoring, by Martin Fowler: how to change structure in safe steps
