# Patterns for Applications
> The classic patterns arrange a few objects. These arrange a whole business application: where the rules live, how data is saved, and how the screen is kept apart from both.

## Dependency injection: hand it over {beginner}
- **Problem.** A class creates its own database connection and mail sender. You cannot test it without both.
- **Idea.** Whoever creates the object gives it what it needs, most often through the constructor.
- **Use it when.** The thing talks to the outside world, or you need another version of it.
- **Cost.** Someone must put it all together. Do it in one place, where the program starts.
```python
class Checkout:
    def __init__(self, payments, orders):
        self.payments = payments
        self.orders = orders

    def buy(self, order):
        self.payments.charge(order.total)
        self.orders.add(order)

test = Checkout(FakePayments(), FakeOrders())
```
- **You need no framework.** Arguments are enough. A container, as in Spring or .NET, creates and connects the objects for you, and helps when there are hundreds.
- **You already meet it.** In FastAPI you write `Depends(get_db)`, and the framework supplies the result.

## Repository: a shelf for your objects {beginner}
- **Problem.** SQL for finding orders is spread over the whole program.
- **Idea.** One object acts like a collection: `add`, `get`, `late_orders()`. How it stores them is its own business.
- **Use it when.** The rules are complex, or the same queries appear in many places.
- **Cost.** A layer to maintain. An ORM (a library that maps objects to tables) already gives you much of this, and a repository that only repeats its methods hides useful features.
  Do not return a half-built query from it. Then the database is back in the hands of every caller.

## Service layer: what the application can do {beginner}
- **Problem.** "Place an order" is written once for the web page, once for the app and once for the nightly job.
- **Idea.** One function or class per thing the application does. It loads, asks the objects to decide, saves, and controls the transaction. Every entrance calls it.
- **Use it when.** There is more than one way in, or one action touches several parts.
- **Cost.** For plain "show and save" pages it only passes calls on.

## Unit of work: all or nothing {intermediate}
- **Problem.** One action changes three things. If the program stops after the second, the data is wrong.
- **Idea.** Keep a list of what changed, and write it all in one transaction at the end.
- **Use it when.** Several objects change together. You rarely write it yourself.
- **Cost.** Changes are invisible to others until the end, and a long unit holds locks or meets conflicts.
<!-- play p-dp-uow -->
```python
with Session(engine) as session:
    with session.begin():
        stock = session.get(Stock, cake_id)
        stock.count -= 1
        session.add(order)
```
- **You already meet it.** SQLAlchemy's `Session` is a unit of work, and so is `DbContext` in Entity Framework. `begin()` commits at the end, or rolls back if there is an error.
- **Its limit.** It covers one database. A payment or a mail is not rolled back. See [Keeping Data Right Across Services](../architecture-patterns/09-keeping-data-right-across-services.html).

## Active record or data mapper {intermediate}
Two ways for an object to meet its table.
| | Active record | Data mapper |
|---|---|---|
| Saving | `order.save()` | `session.add(order)` |
| The object knows the database | yes | no, a mapper does |
| Fits | tables close to the objects | rules that differ from the tables |
| Examples | Django, Ruby on Rails | SQLAlchemy, Hibernate |
- **Active record** is quick to learn and to write. Tests of the rules tend to need a database, and the shape of the table leaks into the code.
- **Data mapper** keeps the rules clean. You pay with more to set up and more to understand when a query surprises you.

## MVC, MVP and MVVM {intermediate}
All three keep the screen apart from the rules. They differ in what sits in between.
- **MVC.** The controller takes the request and chooses what to do. The model holds data and rules. The view shows it.
  Web MVC differs from the original in Smalltalk, where the view watched the model and updated itself. Django calls its parts model, template and view, and its "view" is close to a controller.
- **MVP.** A presenter tells a very simple view exactly what to show. Easy to test, with much code in the presenter.
- **MVVM.** A view model holds what the screen shows, and the framework keeps the two in step (binding). Common in WPF and .NET MAUI.
  The cost is that updates happen out of sight and can be hard to trace.
- **The point they share.** Never put a business rule in the screen. There will be a second screen.

## DTO: only what crosses the border {advanced}
A data transfer object carries data over a border, such as an API, and has no behaviour.
- **Problem.** Each call over a network is slow, and your inner classes should not be your public contract.
- **Idea.** A plain record made for the receiver, with all it needs in one trip.
- **Why it matters.** Send your database object straight out, and one day a new `password_hash` column goes with it.
- **Cost.** Code that copies fields back and forth. Inside one program you seldom need it.
```python
@dataclass(frozen=True)
class OrderOut:
    number: int
    total: str

def to_out(order) -> OrderOut:
    total = f"{order.total:.2f}"
    return OrderOut(order.id, total)
```

## Specification: a rule with a name {advanced}
- **Problem.** "A good customer" is written three times: in a check, in a search and in a report.
- **Idea.** Make the rule an object that can say yes or no, and can be joined with `and`, `or` and `not`.
- **Use it when.** The business has names for its rules, and combines them.
- **Cost.** The same rule should also work as a database query, or you load a million rows to find ten. Two versions can drift apart.
- **You already meet it.** Django's `Q` objects can be named, stored and combined. In plain Python, small functions that return true or false go a long way.

## What it means in practice
1. **Start with the framework's own way.** In a small Django app, active record and a few service functions are enough. Add a repository when a real pain asks for it.
2. **Let transactions follow the action.** One action by a user is usually one unit of work. Keep slow calls to others outside it.
3. **Test rules without a database.** If you cannot, a dependency is created inside instead of being handed over.
4. **Explain it to a client like this.** "The rules for a discount live in one place. The website, the app and the shop till all ask the same place, so they cannot disagree."

## Check yourself
1. What is the core of dependency injection?
   - [x] The object receives what it needs
   - [ ] A container reads the settings from a file
   - [ ] Every class has an interface
   Why: A constructor argument is enough. Containers and interfaces are optional helpers.
2. The program stops halfway through a unit of work, before the commit. What is in the database?
   - [x] Nothing from this unit
   - [ ] The first changes
   - [ ] Everything, since the list is written later
   Why: The changes are sent in one transaction, and it was never completed.
3. Which one uses an active record?
   - [x] `order.save()` in Django
   - [ ] `session.add(order)` in SQLAlchemy
   - [ ] A repository
   Why: The object itself knows how to store itself.
4. Why not return your database object from a public API?
   - [x] A new field may leak out
   - [ ] Objects with methods cannot be turned into JSON
   - [ ] It is too slow
   Why: What you send becomes a contract, and inner changes would then change it.

## Go deeper
- [Catalog of Patterns of Enterprise Application Architecture](https://martinfowler.com/eaaCatalog/): one short page for each pattern
- [Inversion of Control Containers and Dependency Injection](https://martinfowler.com/articles/injection.html): the article that gave the pattern its name
- [GUI Architectures](https://martinfowler.com/eaaDev/uiArchs.html): how MVC and MVP came about
- [SQLAlchemy: session basics](https://docs.sqlalchemy.org/en/20/orm/session_basics.html): a unit of work in daily use
- Patterns of Enterprise Application Architecture, by Martin Fowler: the source of most names here
