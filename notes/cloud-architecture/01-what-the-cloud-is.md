# What the Cloud Is
> The cloud is computing that you rent over a network, by yourself, in small amounts, and pay for by use. That changes who does the work, how the bill grows, and what can go wrong.

## Five signs that it is a cloud {beginner}
Think of tap water. You open the tap when you need it, the meter counts, and you do not own the pumps. The US standards institute NIST gave a definition in 2011 that is still the usual reference. It lists five characteristics.
- **On-demand self-service.** You get a server or a disk by yourself, in minutes. Nobody at the provider has to approve it.
- **Broad network access.** You reach it over the network with standard tools, from a laptop, a phone or another server.
- **Resource pooling.** Many customers share the same machines, kept apart by software. You often know the region, but not the exact building.
- **Rapid elasticity.** You can take more and give it back quickly, by hand or automatically.
- **Measured service.** Use is metered, so both sides can see it. Usually you pay for what the meter shows.
If you must send a form and wait three weeks for a server, it is hosting, whatever the brochure says.

## Buy or rent {beginner}
Owning servers means paying for the busiest day of the year, every day. Renting means a higher price per hour, for only the hours you need.
<!-- play p-rent-or-buy -->
- **What renting gives.** No large payment up front, a quick start, and the freedom to be wrong about the future.
- **What it costs.** A higher price for each hour of use, and a bill that depends on what your engineers do today.
- **Economists say it like this.** Capital expense (buy an asset) becomes operating expense (pay as you go). Accounting rules differ, so ask your finance team.

## How much do you want to rent? {beginner}
NIST names three service models. Each one hands more of the work to the provider, and takes some choice away from you.
| Model | You get | Example |
|---|---|---|
| IaaS: infrastructure | servers, disks, networks | a virtual machine |
| PaaS: platform | a place to run your code | a managed web platform |
| SaaS: software | a finished app | web mail, an online CRM |
The borders are blurry today. A managed database or a function service sits somewhere between the first two rows and the third.

## Whose job is it? {intermediate}
Providers call this the shared responsibility model. They secure the cloud itself. You secure what you put in it and how you set it up.
<!-- play p-who-fixes -->
- **Always yours.** Your data, and who may reach it. All the big providers say this for every service model.
- **Always theirs.** The buildings, the power, the physical machines and the network between them.
- **In between.** The operating system and the runtime move from you to them as you go from IaaS to PaaS and SaaS. Settings are often shared: they offer the switch, and you must turn it on.
- **Why it matters.** A storage folder left open to the public is a mistake on your side of the line, even though the disk is theirs.

## Public, private, hybrid {intermediate}
NIST calls these deployment models. They say who the cloud is for.
- **Public.** Open to any customer, run by the provider in its own buildings.
- **Private.** For one organization only. It may stand in your building or somebody else's. Without self-service and elasticity it is a normal server room with a new name.
- **Community.** For a group with shared rules, for example several hospitals.
- **Hybrid.** Two or more of these, joined so that data and applications can move between them. In daily speech people use it for "part cloud, part our own room".
- **Multi-cloud.** Two or more providers at once. This word is not in the NIST text. [Chapter 8](08-cost-and-trade-offs.html) looks at whether it is worth it.

## When not to use it {advanced}
The cloud is one way to buy computing. It fits some shapes of work much better than others.
- **Large, steady and well known.** If you need the same hundred servers every hour for years, you pay for elasticity that you do not use. The software company 37signals published its move out of the cloud and expects to save about ten million dollars in five years. It already had the people and the scale for it. That is one company's own account, not a general rule.
- **Very close to a machine.** A factory robot that must react in a few milliseconds, or a shop that must sell when the line is down, needs something on site.
- **Special rules.** Some laws and contracts say where data may be and who may touch it. Often a region in the right country is enough. Sometimes it is not.
- **A straight move.** Copying old servers into the cloud unchanged ("lift and shift") is quick, but it often keeps the old habits and adds a higher price per hour.
Compare whole costs, not one price with another. Own hardware also needs space, power, spare parts, security updates and people at night. A cloud bill also has data transfer, support and the time to learn it.

## What it means in practice
1. **Write down the shape of the work first.** Steady or spiky, known or unknown, one country or many. The shape decides more than the brand.
2. **Rent as much as you can, then step down.** Start with SaaS or a managed service. Take over more of the work only when you can name the reason.
3. **Draw the line for each service.** One page: what the provider does, what you do, and who in your team does it.
4. **Explain it to a client like this.** "We rent the kitchen instead of building one. The landlord keeps the gas and the roof in order. What we cook, and who has a key, is still up to us."

## Check yourself
1. Your team runs its own database program on a rented virtual machine. Who installs the operating system updates?
   - [x] Your team
   - [ ] The provider, because it owns the hardware
   - [ ] The makers of the database
   Why: With IaaS the provider stops at the machine. Everything you install on it, and the system below that, is yours.
2. Which of these makes the cloud pay off most clearly?
   - [ ] The same load all day, all year
   - [x] A big rush for two weeks a year
   - [ ] A server that may never be connected to a network
   Why: You pay the higher hourly price for two weeks and save the idle machines of the other fifty.
3. A company has virtual machines in its own building, and each new one takes a request to IT and ten days. What is missing from the NIST list?
   - [x] On-demand self-service
   - [ ] Broad network access
   - [ ] A public provider
   Why: A private cloud can be a real cloud, but only if people can help themselves.
4. With SaaS, what do you still have to look after?
   - [ ] Nothing, that is the point of it
   - [ ] The updates of the app
   - [x] Accounts and the data you put in
   Why: The provider cannot know that somebody left your company last week, or which file is secret.

## Go deeper
- [NIST SP 800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf): the definition itself, on two pages
- [AWS: shared responsibility model](https://aws.amazon.com/compliance/shared-responsibility-model/): one provider's version, with examples
- [Microsoft: shared responsibility in the cloud](https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility): the line for IaaS, PaaS and SaaS side by side
- [37signals: leaving the cloud](https://basecamp.com/cloud-exit): the best known case for the other side, in the company's own words
- [DDIA, chapter 1](../designing-data-intensive-applications/01-trade-offs.html): cloud or self-hosted, seen from the data
