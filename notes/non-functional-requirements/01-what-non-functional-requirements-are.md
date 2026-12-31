# What Non-functional Requirements Are
> A functional requirement says what the system does. A non-functional requirement says how well it must do it, and under which conditions. Without a number, nobody can say whether it was met.

## What it does, and how well {beginner}
Think of a cafe. "We sell coffee" says what it does. "You wait at most three minutes, even at eight in the morning" says how well.
- **Functional requirement.** A thing the system does. "A patient can book a visit."
- **Non-functional requirement (NFR).** A quality of the whole or of a part. "The booking page opens within 2 seconds for 95 of 100 patients."
  Other names are quality attribute, quality requirement and, as a joke that stuck, "the -ilities": scalability, usability and so on.
- **Constraint.** A decision already made for you. "It must run in our existing data centre." You cannot trade it away, only ask who set it and why.
- **The border is soft.** "Staff log in with a second code" is a feature that exists because of a quality, security. Do not argue about the box. Write it down and make it testable.
NFRs shape the structure of a system more than most features do. A new button is easy to add in month ten. "It must survive the loss of a building" is not.

## From a wish to a number {beginner}
"Fast" is a wish. Two honest people can test the same page and disagree about it.
<!-- play p-agree -->
| Wish | Something you can test |
|---|---|
| Fast | 95% of page opens under 2 s on a mid-range phone |
| Always on | 99.9% of bookings succeed each month |
| Secure | No patient can open another patient's visit |
| Easy | 9 of 10 first-time users book in 3 minutes, alone |
| Handles growth | Same speed at 3 times today's busiest hour |
Someone who was not in the meeting could check each of these. Name what is measured, a limit, and, where it matters, the condition.

## Nine kinds of quality to check {intermediate}
ISO/IEC 25010 is the international standard list of product qualities. The 2023 edition has nine. Use it as a checklist, so that you do not forget one.
| Characteristic | Asks | Chapter |
|---|---|---|
| Functional suitability | Does it do the right things correctly? | 1 |
| Performance efficiency | How quick, with how much? | 2 |
| Compatibility | Does it work beside and with others? | 7 |
| Interaction capability | Can people use it? | 7 |
| Reliability | Does it keep working? | 4 |
| Security | Who can see or change what? | 5 |
| Maintainability | Can we change it safely? | 6 |
| Flexibility | Can it grow, move and adapt? | 3, 7 |
| Safety | Can it harm someone? | 1 |
- **What changed.** The 2011 edition had eight. The new one adds safety, renames usability to interaction capability, and renames portability to flexibility, which now includes scalability.
  Many documents online still show the old eight.
- **The first one is functional.** The standard describes the quality of a product, not only the "non-functional" part. In everyday use, NFRs are the other eight.
- **Safety is not security.** Security keeps attackers out. Safety keeps the system from hurting people, for example by showing the wrong dose.

## Ask the client these questions {intermediate}
Clients rarely say "p95 latency". They do know what hurts.
- **Speed.** "At what point does someone pick up the phone instead?"
- **Growth.** "What is your busiest hour of the year? What if you open two more clinics?"
- **Staying up.** "It is Monday at nine and it is down. What does each hour cost, and what do you do by hand?"
- **Data.** "If we lost the last hour of bookings, could you rebuild them?"
- **Security and law.** "Whose data is it, and who must never see it? Who checks you?"
- **People.** "Who will use this with one hand, on an old phone, or in a second language?"
- **Change.** "Which rule in your business changes most often?"
- **The one that sorts them.** "If you could only have two of these, which two?"
Offer choices with a price. "Down for up to 7 hours a month costs this much, up to 45 minutes costs three times that" gets a better answer than "How available should it be?"

## A quality scenario in six parts {advanced}
The Software Engineering Institute (SEI) teaches a sentence with six parts. It forces out what people forget, usually the conditions.
| Part | Question | Example |
|---|---|---|
| Source | Who or what starts it? | Patients on phones |
| Stimulus | What happens? | 40 of them book in the same minute |
| Artifact | Which part is hit? | The booking service |
| Environment | In what state? | Monday at 8, one server is down |
| Response | What must it do? | Accept each booking once |
| Response measure | How do we judge it? | 95% within 2 s, no double bookings |
- **The environment carries the cost.** The same number "on a normal day" and "with one server down" can need two different designs.
- **Write only what matters.** Ten good scenarios beat a hundred copied ones. Pick those that would change the design or lose money if missed.
- **Beware the invented number.** A limit without a reason gets dropped at the first conflict. Note where it came from: a law, a measurement, a complaint, or a guess to be checked.
- **It is not only for the future.** Measure today's system first. "No worse than now" is a fair first target, if you know what now is.

## What it means in practice
1. **Give each requirement a number, a condition and a way to measure it.** If one is missing, it is a wish.
2. **Go through the nine characteristics once per project.** For most of them the answer is "good enough is fine", and that is worth writing down too.
3. **Record who asked and why.** When two requirements collide, the reason decides, and the number alone does not.
4. **Explain it to a client like this.** "You told us what it should do. Now let us agree how well, in numbers, so that we both know on delivery day whether you got it."

## Check yourself
1. Which of these can a tester check without asking anyone?
   - [x] 95% of searches answer in 1 s at 200 users
   - [ ] Search must feel instant on all modern devices
   - [ ] Search must be as fast as reasonably possible
   Why: It names what is measured, a limit and a condition. The other two depend on who is judging.
2. "It must use the PostgreSQL database that the company already runs." What is this?
   - [x] A constraint
   - [ ] A functional requirement
   - [ ] A quality scenario
   Why: The choice has been made before the design starts. It says neither what the system does nor how well.
3. What is new as a characteristic of its own in the 2023 edition of ISO/IEC 25010?
   - [x] Safety
   - [ ] Security
   - [ ] Maintainability
   Why: Safety was added. Security and maintainability were already on the 2011 list.
4. A scenario says "bookings answer within 2 seconds". Which missing part is most likely to change the design?
   - [x] The environment, such as one server down
   - [ ] The name of the person who asked for it
   - [ ] The name of the page
   Why: Meeting a limit during a failure needs spare parts and a plan. On a quiet, healthy day it may need neither.

## Go deeper
- [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html): the official page of the standard (the text itself is sold)
- [arc42: what changed in the 2023 edition](https://quality.arc42.org/articles/iso-25010-update-2023): a short comparison with the old list
- [arc42: how to specify quality requirements](https://quality.arc42.org/articles/specify-quality-requirements): the six parts, and a lighter form
- [DDIA, chapter 2](../designing-data-intensive-applications/02-nonfunctional-requirements.html): the same subject for systems that hold a lot of data
- Software Architecture in Practice, by Len Bass, Paul Clements and Rick Kazman: the book behind the six-part scenario
