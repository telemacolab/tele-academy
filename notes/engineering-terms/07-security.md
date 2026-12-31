# Security
> Security asks who you are, what you may do, who else can read this, and what happens when someone lies. Most of its words belong to one of these questions.

## Who are you, and may you? {beginner}
- **Authentication (authn).** Checking who you are.
- **Authorisation (authz).** Checking what you may do.
  At a hotel, the desk checks your passport. Your key card then opens some doors and not others.
- **Credential.** What you prove it with: a password, a key, a card.
- **MFA (multi-factor authentication).** Proof of at least two kinds: something you know, have, or are. A password and a PIN are both "know", so they count once.
- **Phishing.** Tricking people into giving away their credentials, often with a copy of a real page.
- **Passkey.** A pair of keys instead of a password. The secret one stays with you, on your device or in your password manager. It works only for the site it was made for, so a fake page gets nothing.
- **SSO (single sign-on).** You sign in once and can use many systems. The system that checks you is the identity provider.
- **Least privilege.** Give each person and program only the rights they need, for as long as they need them.

## Keeping things secret {beginner}
- **Encryption.** Making data unreadable, so that only someone with the key can turn it back.
- **At rest and in transit.** Encrypted where it is stored, and encrypted while it travels. You want both, and they protect against different thieves.
- **Hash.** A short fingerprint of data. The same input gives the same one, and there is no practical way back.
- **Encoding.** Writing data in another form, such as Base64. Anybody can undo it. It protects nothing.
- **Salt.** A random value added to each password before hashing, so that equal passwords look different.
<!-- play p-term-thief -->
For passwords, use a slow hash made for the job, such as Argon2id. A fast one, such as SHA-256 alone, lets a thief try huge numbers of guesses.

## Keys and trust {intermediate}
- **Symmetric encryption.** One key locks and unlocks. Fast. The problem is how both sides get the key.
- **Asymmetric encryption.** A pair: what the public key locks, only the private key unlocks. Slower, and used to begin a conversation.
- **Digital signature.** Made with the private key, checked with the public one. It shows who approved the data, and that nothing was changed.
  Signing does not hide anything.
- **Certificate.** A signed statement that a public key belongs to a name, such as `example.org`. A certificate authority (CA) signs it.
- **TLS (Transport Layer Security).** What protects HTTPS: the server shows its certificate, and all data is encrypted. People still say SSL, its old and unsafe forerunner.
- **mTLS (mutual TLS).** Both sides show a certificate. Used between services.
- **Secret.** A password or key that a program needs. It belongs in a secrets manager, and not in the code. Rotate means to replace it regularly.

## Signing in through someone else {intermediate}
- **OAuth 2.0.** Lets an app act for you on another service, with limited rights, and without your password. "This app wants to see your calendar."
- **OIDC (OpenID Connect).** A layer on top of OAuth that also says who you are. "Sign in with..." usually uses it.
  OAuth alone is about permission. OIDC adds identity.
- **SAML (Security Assertion Markup Language).** An older standard for single sign-on, still common in large companies.
- **JWT (JSON Web Token).** A compact token with facts about you, usually signed. Anyone who has it can read it, unless it is also encrypted.
  It is hard to cancel before it runs out, so give it a short life.
- **RBAC (role-based access control).** Rights belong to roles, and people get roles. With ABAC, attributes decide, such as department or time of day.

## How things are broken {intermediate}
- **Vulnerability.** A weakness. An exploit is the way to use it.
- **CVE (Common Vulnerabilities and Exposures).** The public list in which each known weakness has a number, such as CVE-2021-44228.
- **CVSS (Common Vulnerability Scoring System).** A score from 0 to 10 for how bad it is. It does not know whether you even use that part.
- **Zero-day.** A weakness that is attacked before the makers know it or have a fix.
- **Injection.** Data is treated as a command. In SQL injection, a search box changes the query.
```python
q = "SELECT * FROM users WHERE n="
# Unsafe: name becomes SQL
db.execute(q + "'" + name + "'")
# Safe: name stays data
db.execute(q + "%s", (name,))
```
- **XSS (cross-site scripting).** Someone else's script runs inside your page, and can act as the visitor.
- **CSRF (cross-site request forgery).** Another site makes your browser send a request, and your cookie goes along.
  With XSS the attacker is inside your page. With CSRF they knock from outside, using your name.
- **DDoS (distributed denial of service).** So many requests from so many machines that nobody else gets through.

## Planning for it {advanced}
- **Threat model.** A structured talk before you build: what do we have, what could go wrong, what do we do about it, and did it work?
- **Attack surface.** All the places where someone could try. Less is better.
- **Defence in depth.** Several layers, so that one mistake is not enough.
- **Zero trust.** Being inside the network earns no trust. Each access is checked, for the person and the device.
  It is a way to design, not a product you can buy.
- **Penetration test (pen test).** People are paid to break in and report how. A vulnerability scan is automatic, and finds less.
- **Supply chain attack.** They change something you build with, such as a package, instead of attacking you.
- **SBOM (software bill of materials).** The list of everything inside a program. When a new CVE appears, you can look up whether you have it.
- **Audit log.** Who did what, and when, kept so that nobody can quietly change it.

## What it means in practice
1. **Check rights on the server, for each request.** Hiding a button stops nobody. Broken access control is number one in the OWASP Top 10 of 2025.
2. **Use what experts made.** Do not write your own encryption or login. Use tested libraries, and keep them current.
3. **Assume that a key will leak.** Can you replace it today, and would you notice?
4. **Explain it to a client like this.** "We do not store your customers' passwords, only fingerprints of them. If someone steals the list, each one still has to be guessed."

## Check yourself
1. Ana signs in correctly, and can then open Ben's invoices. What failed?
   - [x] Authorisation
   - [ ] Authentication
   - [ ] Encryption
   Why: The system knew who she was. It did not check what she may see.
2. A database holds card numbers that you must be able to read again. Which one fits?
   - [x] Encryption
   - [ ] A salted hash
   - [ ] Base64
   Why: A hash has no way back, and Base64 protects nothing.
3. What does a salt do?
   - [x] Makes equal passwords look different
   - [ ] Encrypts the password with a key
   - [ ] Makes a weak password strong
   Why: The thief must attack each one separately. A password like "123456" is still guessed quickly.
4. An app wants to read your calendar without your password. What is that a job for?
   - [x] OAuth
   - [ ] XSS
   - [ ] mTLS
   Why: You grant limited access, and the app gets a token.
5. You find a signed JWT in a log. What can you do with it?
   - [x] Read its contents
   - [ ] Nothing without the key
   - [ ] Change it unnoticed
   Why: A signature stops changes, not reading. If it is still valid, you might even use it, so it should not be in a log.
6. A server is patched, but its CVSS score was only 4. Was that wasted?
   - [x] It depends on how it is used
   - [ ] Yes, below 7 is harmless
   - [ ] No, the score is the risk
   Why: The base score rates the weakness in general. Your risk depends on where the server stands and what it holds.

## Go deeper
- [OWASP Top 10](https://owasp.org/Top10/2025/): the most important risks for web applications
- [OWASP: storing passwords](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html): hash, salt and which settings
- [NIST glossary](https://csrc.nist.gov/glossary): security terms, with the source of each
- [How OpenID Connect works](https://openid.net/developers/how-connect-works/): by the people behind it
- [Security and privacy as requirements](../non-functional-requirements/05-security-and-privacy.html): how to write them down
