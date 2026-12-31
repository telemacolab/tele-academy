# Fit for People and Places
> A system can be quick, safe and up all day, and still fail because people cannot read it, use it, or connect it to what they have. These qualities are about the fit with the world around it.

## Can people use it? {beginner}
Usability is whether the intended people can do their task, with success, reasonable effort and without swearing.
- **Look at five sides.** How fast people learn it, how fast they work once they know it, what they remember after a break, how many mistakes they make, and whether they like it.
- **They differ by product.** A patient books twice a year, so learning counts. Dee at the front desk books 80 visits a day, so keystrokes count. One screen rarely suits both.
- **Make it a number.** "9 of 10 people who have never seen it book a visit within 3 minutes, without help."
- **Watch, do not ask.** Give a few people a task and stay silent. About five are often enough to find many of the main problems. To prove a rate such as 90% you need many more.
- **Protect from mistakes.** Undo is often better than "Are you sure?", which people click away.

## Can everybody use it? {beginner}
Accessibility means that people with a disability can use it too: with a screen reader, only a keyboard, large text or no sound. It also helps anyone with a broken arm or the sun in their eyes.
<!-- play p-ink -->
- **WCAG 2.2, level AA.** The usual target. WCAG is the W3C's set of guidelines, with testable points at levels A, AA and AAA. Level AA includes all of level A.
- **A few of its points.** Text contrast of at least 4.5 to 1 (3 to 1 for large text). Everything works with a keyboard. Nothing is lost at 400% zoom. Buttons are at least 24 by 24 CSS pixels, or have space around them.
- **The whole journey counts.** If step 4 of the booking fails, the booking does not conform, even when steps 1 to 3 do.
- **Tools find only part.** An automatic check can see that a picture has a description. It cannot see that the description is wrong. Add a test with a keyboard, with a screen reader, and with people who use them daily.

## Other languages, other habits {intermediate}
- **Internationalisation (i18n).** Building so that it can be adapted. No text inside the code, dates and money stored without a format, room for longer words.
- **Localisation (l10n).** The adapting itself: words, formats, pictures, laws.
<!-- play p-stretch -->
- **Short words grow most.** W3C passes on a rule of thumb: English texts of up to 10 characters can become two to three times as long in other European languages. Long texts grow by about a third.
- **Dates.** 03/04 is 3 April in London and 4 March in New York. Store 2027-04-03, and show it in the reader's form.
- **Time.** A visit at 9 in the clinic stays at 9 there, also when the clocks change. For future events, store the local time and the place, not only the moment in UTC.
- **Names.** Some people have one name, some have four. "First name" and "last name" are habits of some countries.

## Working with what is there {intermediate}
- **Compatibility.** It works beside other things, on the devices and browsers that people have. Name them: "the last two versions of the four main browsers", or web features that are Baseline Widely available (supported by all the main browsers for at least 30 months).
- **Interoperability.** It exchanges data, and both sides understand it the same way. In health care, HL7 FHIR is a common standard for this.
  Being connected is the easy half. If one side writes weight in kilograms and the other reads pounds, the message arrives and is wrong.
- **Portability.** How much work it is to move: to another cloud, database or supplier. Open formats and an export that somebody has tried give you most of the benefit.
  Building for "any cloud" from day one means that you use only what they all share. That is a real cost for a move that may never come.

## When there is no signal {intermediate}
A nurse visits homes in the hills. "Works offline" can mean very different things:
| Level | Offline you can | Price |
|---|---|---|
| Honest | see a clear message | almost none |
| Read | see today's visits | data on the device |
| Write | record, send later | conflicts to solve |
- **Conflicts.** Two people change the same visit while offline. Who wins? The last one is simple, and loses work in silence. The client decides.
- **It meets security.** Data on a phone can be stolen with the phone. Keep little, encrypt it, and be able to erase it.

## Rules that you must be able to prove {advanced}
Compliance means meeting a rule from outside, and having the evidence. This is an overview and not legal advice.
- **Accessibility law, EU.** The European Accessibility Act has applied since 28 June 2025 to many consumer products and services, also private ones, such as online shops. There are exceptions, for example for very small service companies.
- **Accessibility law, US.** For state and local governments, a federal rule asks for WCAG 2.1 AA. In April 2026 the dates moved to 26 April 2027 for places with 50,000 people or more, and 26 April 2028 for smaller ones and special districts. A court case against this delay was still open in December 2026, so check the dates.
  A site that conforms to WCAG 2.2 AA also conforms to 2.1 AA, except that you may still be asked to report on one old point (4.1.1).
- **Others by trade.** Payment cards, medical devices, archives and tax each have their own. Ask who audits the client, and read their last report.
- **Evidence is a feature.** A log, a signed test report, a dated decision.

## Making soft things testable {advanced}
- **Task success and time.** Name the people, the task and the limit. "8 of 10" in a test can hide a true rate from about 50% to 95%, so report the sample size.
- **System Usability Scale (SUS).** Ten standard questions, a score from 0 to 100. It is not a percentage: the average over many studies is about 68.
- **Automatic gates.** Contrast, labels, page weight and missing translations can fail the build.
- **Pseudo-translation.** Replace each text by a longer one with odd letters, such as "[Ĺöğ ïń !!!!]". Cut or fixed texts show at once, before you pay a translator.

## What it means in practice
1. **Name the people and the places.** Age, language, device, light, network, stress. "Users" hides them all.
2. **Put WCAG 2.2 AA in the first contract.** Say who tests it and how often. Adding it at the end usually costs far more.
3. **Test on the oldest device that you promise.**
4. **Explain it to a client like this.** "Some of your patients cannot use a mouse, and some read best in another language. We check with a few of them early, because then a change costs hours, not weeks."

## Check yourself
1. An automatic accessibility check reports no errors. What follows?
   - [x] A person still has to test it
   - [ ] The site conforms to level A
   - [ ] The site conforms to WCAG 2.2 AA
   Why: Tools check only some of the points. Whether a description makes sense needs a human.
2. A button says "Log in" and is exactly as wide as the text. Why is that a risk?
   - [x] Translations of short words grow most
   - [ ] Screen readers skip narrow buttons
   - [ ] Browsers draw it differently each time
   Why: Short texts often double in length or more. Large text settings have the same effect.
3. Two systems exchange lab results without errors, but use different units. What is missing?
   - [x] Interoperability
   - [ ] Availability
   - [ ] Portability
   Why: Exchange is only half of it. Both must also understand the data in the same way.
4. How should you store a visit planned for next June at 9:00 in Lisbon?
   - [x] The local time and the place
   - [ ] Only the moment in UTC
   - [ ] The text "9:00, 06/07"
   Why: If the country changes its clock rules, 9:00 at the clinic still means 9:00 there. A UTC moment fixed today would be wrong.

## Go deeper
- [W3C: what is new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/): the nine additions, each with a short story
- [W3C: easy checks](https://www.w3.org/WAI/test-evaluate/preliminary/): a first accessibility review that anyone can do
- [W3C: localisation and internationalisation](https://www.w3.org/International/questions/qa-i18n): the difference, and what each includes
- [NN/g: Usability 101](https://www.nngroup.com/articles/usability-101-introduction-to-usability/): the five sides of usability and how to test them
- [web.dev: Baseline](https://web.dev/baseline): which web features are safe to use
