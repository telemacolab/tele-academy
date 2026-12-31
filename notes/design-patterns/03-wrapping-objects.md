# Wrapping Objects
> Four patterns put one object around another. In code they look alike. What separates them is the reason: change the shape, make it simpler, add something, or control access.

## Adapter: make it fit {beginner}
- **Problem.** You have a part that does the job, but it speaks another language than your code.
- **Idea.** A thin wrapper translates, like a travel plug. The part inside does not change.
- **Use it when.** You use somebody else's library, or an old system, and want your own names in your own code.
- **Cost.** One more layer, and it can only translate what the inside can do.
```python
class PayCoSender:
    """PayCo wants cents. We use Decimal."""
    def __init__(self, client):
        self.client = client

    def charge(self, amount: Decimal):
        cents = int(amount * 100)
        self.client.make_payment(cents, "EUR")
```
- **You already meet it.** Python's `io.TextIOWrapper` makes a stream of bytes look like a stream of text. `functools.cmp_to_key` turns an old style comparison function into a sort key.

## Facade: make it simple {beginner}
- **Problem.** To do one common thing you must use six classes in the right order.
- **Idea.** One front door with a few clear operations. The rooms behind stay open for those who need them.
- **Use it when.** Most callers want the same simple path, or you want one place that touches a messy system.
- **Cost.** It can grow until it does everything. When that happens, split it by who uses it.
- **You already meet it.** `subprocess.run` is a simple door to `Popen`. The Requests library is a friendly face on urllib3.
  In Python, a facade is often a module with a few functions. It needs no class.

## Decorator: add something {intermediate}
- **Problem.** You want logging, compression or a discount on some objects, in any mix. A subclass for every mix would explode in number.
- **Idea.** A wrapper with the same interface as the thing inside. It calls the inside and adds its own part before or after. Since the shape is the same, you can wrap again.
- **Use it when.** The extras are independent, and you choose them while the program runs.
- **Cost.** Many small layers, and the order matters.
<!-- play p-dp-wrap -->
```python
class Discount:
    def __init__(self, inner, percent):
        self.inner = inner
        self.percent = percent

    def price(self):
        rest = 100 - self.percent
        return self.inner.price() * rest / 100

total = Discount(Delivery(Cake()), 10).price()
```
- **You already meet it.** In Python, `gzip.open` gives a file object that wraps another file. Django's middleware wraps your view in layers like an onion.

## Python's @ is related, not the same {intermediate}
The `@` line replaces a function with whatever another function returns, usually a wrapper. It happens once, when the function is defined.
```python
from functools import wraps

def logged(func):
    @wraps(func)
    def inner(*args, **kwargs):
        print("calling", func.__name__)
        return func(*args, **kwargs)
    return inner

@logged
def bake(cake): ...
```
- **The same idea.** Wrap, keep the shape, add a part. For a single function this is the pattern with less writing.
- **The difference.** The GoF pattern wraps an object, and you can choose the layers for each object. `@` changes the function for all who call it.
- **Not every @ wraps.** `@app.route` in Flask writes the function down in a list, and returns it unchanged.

## Proxy: control access {intermediate}
- **Problem.** The real object is slow, far away, expensive to load or not for everyone.
- **Idea.** A stand-in with the same interface decides if, when and how the real one is used.
- **Use it when.** You need one of the usual kinds:
  Virtual loads the real thing on first use. Protection checks rights. Remote hides a network. Caching keeps the last answer.
- **Cost.** A plain call may now take a second, fail, or give an old answer, and the code does not show it.
<!-- play p-dp-proxy -->
- **You already meet it.** An ORM can load `order.customer` from the database only when you touch it. Flask's `request` is a proxy to the current request. An RPC client stub is a remote proxy.

## Same shape, different reason {advanced}
| Pattern | Interface | Why it is there |
|---|---|---|
| Adapter | changed | so that two things fit |
| Facade | new and smaller | so that it is easy |
| Decorator | the same | to add behaviour |
| Proxy | the same | to control access |
- **Who holds the strings.** The caller usually builds the decorator stack and gives the inner object. A proxy often finds or creates the real object itself.
- **It can be both.** A wrapper that caches is called a caching proxy by some and a caching decorator by others. Agree on what it does, and do not argue about the name.
- **Adapter against bridge.** An adapter is added later, to make existing things fit. A bridge is planned from the start. It comes in the [next chapter](04-building-structures.html).

## When wrapping bites {advanced}
- **Identity is lost.** `wrapped is original` is false, and `isinstance` checks can fail. Code that asks for the exact class will not accept your wrapper.
- **Calls inside skip the wrapper.** If the inner object calls its own method, it goes straight to itself. This surprises people who rely on proxies for transactions, as in Spring.
- **A remote call is not a local call.** A proxy that hides the network also hides delay, failure and retries. Make those visible in the name or the documentation.
- **Lazy loading in a loop.** One query for 100 orders, then one for each customer, makes 101. This is the N+1 problem. Ask for the customers together with the orders.
- **Order is meaning.** Compress, then encrypt. Encrypted data looks random and hardly shrinks. Check rights outside the cache, or one person may see another's answer.

## What it means in practice
1. **Wrap what you do not own.** Give a supplier's library one adapter in your own words. A change of supplier then has one address.
2. **Say why in the name.** `CachedPrices` and `PayCoAdapter` tell more than `PriceWrapper`.
3. **Keep the stack visible.** Build all the layers in one place, so that the order can be read from top to bottom.
4. **Explain it to a client like this.** "We put a standard socket between our system and the payment company. If you change company, we replace the plug and not the wiring."

## Check yourself
1. A class turns a supplier's `make_payment(cents)` into your own `charge(amount)`. What is it?
   - [x] An adapter
   - [ ] A proxy
   - [ ] A decorator
   Why: The interface is different on the two sides. The job is to make them fit.
2. Which two patterns keep the interface of the object inside?
   - [x] Decorator and proxy
   - [ ] Adapter and facade
   - [ ] Facade and proxy, because both hide something
   Why: That is why they can stand in for the original. One adds, the other controls.
3. What does `@logged` above a Python function do?
   - [x] Replaces the function with what `logged` returns
   - [ ] Wraps one chosen object each time the program calls it
   - [ ] Creates a subclass of the function
   Why: It runs once, at definition, and every caller then gets the wrapped version.
4. A page lists 100 orders and is slow. The log shows 101 queries. What is the likely cause?
   - [x] Lazy loading in a loop
   - [ ] A missing facade
   - [ ] Too many decorators around each order object
   Why: A virtual proxy fetches each customer on first touch, one at a time.

## Go deeper
- [Refactoring.Guru: decorator](https://refactoring.guru/design-patterns/decorator): structure, and how it differs from its neighbours
- [Refactoring.Guru: proxy](https://refactoring.guru/design-patterns/proxy): the usual kinds and when each helps
- [Python Patterns: the decorator pattern](https://python-patterns.guide/gang-of-four/decorator-pattern/): wrapping objects in Python, with the awkward parts
- [Django: middleware](https://docs.djangoproject.com/en/stable/topics/http/middleware/): the onion of layers in a real framework
