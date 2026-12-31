# The Web and APIs
> On the web, one side asks and the other answers. Most of these words name a part of that question, a part of the answer, or a way to avoid asking again.

## Who talks to whom {beginner}
- **Client.** The side that asks: a browser, a phone app, or another program.
- **Server.** The side that answers. The word means the program, and also the machine it runs on.
- **Front end and back end.** The part people see, and the part behind it that holds the rules and the data.
- **IP address.** The number of a machine on the network. A port is the number of one door on that machine.
- **Domain name.** A name for people, such as `example.org`.
- **DNS (Domain Name System).** The service that turns a domain name into an IP address. Answers are kept for a set time, so changes take a while to reach everybody.
- **URL (uniform resource locator).** A full web address: how to connect, which server, and which thing on it.
- **HTML, CSS and JavaScript.** The content of a page, its look, and what it does.

## One question, one answer {beginner}
- **HTTP (Hypertext Transfer Protocol).** The rules for asking and answering on the web.
- **HTTPS.** HTTP through an encrypted connection, so that nobody on the way can read or change it.
  It shows that the connection is private. It does not show that the shop is honest.
- **Method.** What you want: GET reads, POST sends something to be processed, PUT replaces, PATCH changes a part, DELETE removes.
- **Header.** Extra facts about the message, such as its language or type. The body carries the content itself.
- **Status code.** Three digits that say how it went.
| Code | Meaning | In plain words |
|---|---|---|
| 200 | OK | here you are |
| 301 | Moved Permanently | it lives there now |
| 401 | Unauthorized | who are you? |
| 403 | Forbidden | not for you |
| 404 | Not Found | nothing here |
| 429 | Too Many Requests | slow down |
| 500 | Internal Server Error | we broke |
| 503 | Service Unavailable | not right now |
- **Round trip.** There and back once. Distance sets a lower limit, and a page may need several before anything appears.
<!-- play p-term-request -->

## Offering an API {intermediate}
- **Endpoint.** One address of an API that does one thing, such as `/orders/17`.
- **JSON (JavaScript Object Notation).** A plain text format for data. Most languages can read it.
```json
{ "order": 17, "paid": true,
  "items": ["tea", "cake"] }
```
- **REST (Representational State Transfer).** A style where addresses name things, and HTTP methods act on them.
  In daily speech "a REST API" often means no more than JSON over HTTP.
- **GraphQL.** The client says exactly which fields it wants, in one query. Flexible, but harder to cache and to limit.
- **gRPC.** Calls a function on another machine, using a compact binary format. Common between services, rare straight from a browser.
- **Pagination.** Giving a long list in parts, with a way to ask for the next.
- **Rate limit.** How many requests you may send in a period. Above it, you often get a 429.
- **Polling.** Asking again and again whether something has changed.
- **Webhook.** The other way round: they call an address of yours when it happens.
  An API is a phone you call. A webhook is when they call you, so you must be there to answer.
- **WebSocket.** A connection that stays open, where both sides can speak at any time. Used for chat and games.

## Who are you again? {intermediate}
- **Stateless.** Each request stands by itself, and the server need not remember the last one. HTTP is like this.
- **Cookie.** A small piece of data that a server gives to the browser, which sends it back with later requests.
- **Session.** What the server remembers about a visit. The cookie usually holds only its number.
- **Token.** Proof of access that you send along. Whoever holds a bearer token can use it, so treat it like cash.

## Where the page is made {intermediate}
- **SPA (single-page application).** One page is loaded once, and JavaScript changes its content. Smooth after a heavier start.
- **SSR (server-side rendering).** The server sends finished HTML. Something is visible sooner. Many sites combine both.
- **CDN (content delivery network).** Servers in many places that keep copies close to users.
- **TTL (time to live).** How long a copy may be used before you must ask again. Long is fast, short is fresh.

## Rules that surprise people {advanced}
- **Origin.** Scheme, host name and port together. `http://a.org` and `https://a.org` are two origins.
- **Same-origin policy.** A script on one origin may not freely read answers from another. Browsers enforce it.
- **CORS (Cross-Origin Resource Sharing).** Headers with which a server allows certain other origins to read its answers.
  It loosens a rule for browsers. It does not protect your API from other programs.
- **Preflight.** A question the browser asks first, with OPTIONS: may I send this? Plain requests go without it.
- **Safe method.** Meant only to read, such as GET. Search engines follow links, so a GET that deletes is an accident waiting to happen.
- **Idempotent.** Doing it twice has the same intended effect as once. PUT and DELETE are defined so. POST is not.
- **Idempotency key.** A unique number that you send with a request. If the server sees it again, it does not repeat the work. Payment services use it.
- **Reverse proxy.** A server that stands in front of others and passes requests on. It can also handle encryption and caching.
- **502 and 504.** The one in front speaks: the server behind gave a bad answer, or none in time. Look behind it.

## What it means in practice
1. **Read the first digit.** With 4 the caller should change something. With 5 the server has a problem, and trying again later may help.
2. **Make a retry harmless.** Networks lose answers. Without an idempotency key, "try again" can mean "pay twice".
3. **Cut round trips before you buy servers.** Reuse connections, and keep copies near the people.
4. **Explain it to a client like this.** "Your customers in Asia wait for the distance. We will keep copies closer to them, so that most of the page does not have to travel."

## Check yourself
1. You are logged in, and open a page that only managers may see. Which code fits?
   - [x] 403
   - [ ] 401
   - [ ] 500
   Why: They know who you are, and the answer is still no. 401 means that valid proof of identity is missing.
2. How does a webhook differ from polling?
   - [x] They call you when something happens
   - [ ] They answer faster when you ask
   - [ ] It keeps the connection open
   Why: With polling you keep asking. With an open connection it would be a WebSocket.
3. Your API refuses calls from other origins in the browser. Can a script on a server still call it?
   - [x] Yes, CORS concerns browsers
   - [ ] No, CORS blocks everyone
   - [ ] Only with GET
   Why: Browsers enforce the rule. For other callers you need authentication.
4. A payment request timed out. When is it safe to send it again?
   - [x] When both carry the same idempotency key
   - [ ] When the first one was sent with POST
   - [ ] When a minute has passed
   Why: Perhaps only the answer was lost. The key lets the server recognise the repeat.
5. What does the browser usually keep in a session cookie?
   - [x] The number of the session
   - [ ] The password
   - [ ] The contents of the basket and all user data
   Why: The data stays on the server. The cookie only says which session it is.

## Go deeper
- [MDN glossary](https://developer.mozilla.org/en-US/docs/Glossary): short definitions of hundreds of web terms
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html): the standard for methods and status codes
- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS): the whole exchange, step by step
- [How services talk](../architecture-patterns/08-how-services-talk.html): choosing between these styles
- [Computer Networking, chapter 2](../computer-networking/02-application-layer.html): HTTP and DNS inside
