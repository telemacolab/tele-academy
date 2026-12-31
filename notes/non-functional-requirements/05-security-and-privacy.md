# Security and Privacy
> Security decides who can see, change or stop something. Privacy asks whether you should hold the data at all. Both become useful requirements when a tester can try to break them.

## What you are protecting {beginner}
Think of the patient files in a clinic. Three things can go wrong, and together they are called the CIA triad.
- **Confidentiality.** Someone reads a file they should not.
- **Integrity.** Someone changes a file, or it is damaged, and nobody notices.
- **Availability.** The files cannot be opened when a doctor needs them.
They pull against each other. A cabinet with five locks protects the secret and slows down the emergency. So ask what hurts most for each kind of data, and do not give everything the strongest lock.

## Who are you, and what may you do? {beginner}
Two questions, often confused.
- **Authentication (authn).** Who are you? A password, a passkey, a code on your phone.
  Ask for two different kinds of proof (multi-factor) at least for staff. A password alone gets stolen, guessed or reused.
- **Authorisation (authz).** What may you do? Dee works at the front desk. They may move a visit and may not read the doctor's notes.
- **Least privilege.** Give each person and each program only what the work needs.
<!-- play p-keys -->
- **Check on the server, for each record.** Hiding a button is not protection. Anyone can change the number in the address from 41 to 42.

## The usual ways in {intermediate}
OWASP, a non-profit group, publishes the best-known list of risks in web applications. The current edition is the Top 10:2025.
| Risk | In plain words |
|---|---|
| A01 Broken access control | Ana can open Ben's visit |
| A02 Security misconfiguration | a default password left on |
| A03 Software supply chain failures | a library or build tool is poisoned |
| A04 Cryptographic failures | secrets sent or kept unprotected |
| A05 Injection | typed text runs as a command |
| A06 Insecure design | the plan itself has a hole |
| A07 Authentication failures | endless guesses at a password |
| A08 Software or data integrity failures | an update nobody verified |
| A09 Security logging and alerting failures | it happened, and nobody knew |
| A10 Mishandling of exceptional conditions | an error leaves the door open |
Compared with 2021, supply chain failures grew out of "outdated components", and A10 is new. Lists copied from older articles will differ.
- **It is for awareness.** "Complies with the OWASP Top 10" is hard to test. For a checklist with testable items use OWASP's ASVS, now at version 5.0, and name the level and the version.

## Think like a thief: STRIDE {intermediate}
Threat modelling means asking, before you build: what are we building, what can go wrong, what will we do about it, and was that good enough? STRIDE gives six prompts for the second question.
| Threat | At the clinic | Answer |
|---|---|---|
| Spoofing | someone logs in as Dee | second factor |
| Tampering | a visit is moved silently | checks, signed requests |
| Repudiation | "I never cancelled that" | an audit log |
| Information disclosure | a list of patients leaks | access checks, encryption |
| Denial of service | a robot books all slots | rate limits |
| Elevation of privilege | a patient becomes admin | server-side roles |
Draw the parts and the arrows between them. Ask the six questions wherever an arrow crosses from less trusted to more trusted.

## Collect less, keep it shorter {intermediate}
Data that you do not have cannot leak. This is data minimisation, and it is also a principle in European law.
<!-- play p-keep -->
- **Encryption in transit.** TLS on every connection, also inside your own network where you can.
- **Encryption at rest.** Protects a stolen disk or backup. It does not stop someone who logs in through the application, because the application decrypts for them.
- **Keys.** Keep them apart from the data, and plan how to change them.
- **Passwords.** Do not encrypt them. Store a slow, salted hash made for passwords, such as Argon2id.
- **Audit log.** Who did what, to which record, and when. Do not put passwords, tokens or health details in it, and make it hard to alter.

## The law, in general terms {advanced}
This is an outline for asking good questions. It is not legal advice, and rules change, so ask a lawyer for each case.
- **GDPR (EU).** Covers personal data: have a legal ground, collect for a stated purpose, keep it no longer than needed, and be able to show all this. Health data has extra protection.
  A breach that is a risk to people must be reported to the authority without undue delay, where feasible within 72 hours of knowing. At the end of 2026 the EU was discussing a change to 96 hours, and only for a high risk. Until a new law is adopted, the 72 hours stand.
- **HIPAA (US).** Covers health data held by certain organisations, such as most clinics and insurers, and by companies that handle it for them. It asks for administrative, physical and technical safeguards.
  Affected people must be told without unreasonable delay, and at the latest within 60 days of discovery. A larger update of its security rule was proposed in January 2025 and was not final at the end of 2026, so the older rule still applies.
- **What it does to a design.** You need to find and export one person's data. Under GDPR you may also have to delete it, with exceptions such as records that a law makes you keep. Think of backups and logs too. You need to know the country where it is kept, and which suppliers can see it.

## Requirements that can be tested {advanced}
| Weak | Testable |
|---|---|
| Access is controlled | Another patient's visit returns 403 or 404, in every route |
| Strong login | Staff accounts need two factors, with no exception |
| Kept up to date | Critical fixes in production within 7 days |
| Everything is logged | Each view of a file is in the log within 1 minute |
| We notice attacks | 20 failed logins raise an alert in 5 minutes |
The first one belongs in the automatic tests:
```python
def test_no_peeking(client, ana, ben):
    client.login(ana)
    r = client.get(f"/visits/{ben.visit}")
    assert r.status_code in (403, 404)
```
- **Tests show holes, not their absence.** Add a review of the design, and a penetration test by outsiders before launch and after large changes.
- **Decide how it fails.** If the permission service does not answer, is the door open or shut? For patient data: shut. For a fire exit: open. Write it down.

## What it means in practice
1. **List your data first.** What it is, whose, where, who can see it, and when it goes. Most security questions start there.
2. **Turn each threat into a test or a named person.** "We will be careful" is neither.
3. **Agree what happens on the bad day.** Who is called, who tells the clients, and who decides to switch it off. A plan made at 3 in the morning is a poor one.
4. **Explain it to a client like this.** "We cannot promise that nobody will ever get in. We can promise that one stolen password opens very little, that we notice quickly, and that you know what to do next."

## Check yourself
1. Ana is logged in and changes the address from /visits/41 to /visits/42. Ben's visit appears. What failed?
   - [x] Authorisation
   - [ ] Authentication
   - [ ] Encryption in transit
   Why: The system knew who Ana was. It did not check whether that visit was theirs.
2. The database disk is encrypted. Which attack does that stop?
   - [x] A thief who takes the disk
   - [ ] A stolen staff password
   - [ ] Injection through a form
   Why: In the other two, the application itself opens the data for the attacker.
3. How should passwords be stored?
   - [x] As a slow, salted hash
   - [ ] Encrypted, with the key kept safe
   - [ ] As a fast hash, such as SHA-256
   Why: You never need the original back. A fast hash lets a thief try billions of guesses.
4. Which requirement can a tester verify?
   - [x] Staff cannot log in without a second factor
   - [ ] The system follows best security practice
   - [ ] The system complies with the OWASP Top 10
   Why: A tester can try it and see. The others need an interpretation first.

## Go deeper
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/): each risk with examples and defences
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/): a long list of testable security requirements
- [OWASP threat modelling cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html): the four questions and STRIDE, step by step
- [GDPR, article 5](https://gdpr-info.eu/art-5-gdpr/): the principles, short enough to read
- [Computer Networking, chapter 8](../computer-networking/08-security-in-computer-networks.html): how encryption and TLS work
