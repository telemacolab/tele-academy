# Networks and Regions
> A cloud network is a private neighbourhood that you draw in software: where it is, which roads leave it, and who may knock on which door.

## Regions and zones {beginner}
- **Region.** A place in the world with a group of data centres, for example Ireland or Tokyo. You choose it for distance to your users, for the law, for price, and for which services exist there.
- **Zone.** One or more data centres inside a region with their own power, cooling and network. Zones in a region are usually some kilometres apart and within about 100 km, so one fire or flood should not hit two. A call between them typically takes a millisecond or two.
- **Edge location.** A small site near users. It holds copies and answers quickly, but does not run your main system.
Use at least two zones for anything that must stay up. Use a second region when you have a reason: users far away, a law, or a disaster plan. It costs much more in money and in effort.
Not every region has zones, and not every service is spread across them by itself. Look at each one.

## Your own network {beginner}
A virtual network (VPC on AWS and Google Cloud, VNet on Azure) is a private range of addresses, for example `10.20.0.0/16`. You cut it into subnets.
- **Subnet.** A slice such as `10.20.1.0/24`, which has 256 addresses. Providers keep a few for themselves: AWS and Azure take five in each.
- **Route table.** A list of signs: "for these addresses, go this way". The most exact match wins.
- **Public subnet.** It has a direct route to the internet. Load balancers live here.
- **Private subnet.** It has none. Programs and databases live here.
- **Not the same on every cloud.** An AWS subnet sits in one zone. On Azure and Google Cloud a subnet covers all zones of a region, and a Google network covers all regions.

## Roads and doors {intermediate}
A packet needs two things to arrive: a route that leads there, and a rule that lets it in.
<!-- play p-paths -->
- **Security group.** A small firewall around each machine (AWS name; a network security group on Azure, firewall rules on Google Cloud). It is stateful: if a question may go out, the answer may come back.
- **Name the group, not the address.** "The web servers may reach port 5432" still holds when the servers change. AWS and others can use a group as the source.
- **NAT gateway.** It lets private machines start conversations with the outside, and no one outside can start one with them. You pay per hour and per gigabyte, so it can become a surprising line on the bill.
- **Private endpoint.** A door inside your own network to a cloud service such as storage. The traffic does not need a public address or NAT.

## Spreading the work {intermediate}
- **Load balancer, layer 4.** It looks at addresses and ports and passes the connection on. Fast, and it works for any TCP or UDP traffic.
- **Load balancer, layer 7.** It reads the web request. So it can send `/pay` to one service and `/images` to another, end the encryption, and work with a web firewall. It costs a little more time and money.
- **DNS.** It turns a name into an address, and can send people to the nearest or healthy region. Some resolvers and programs keep an old answer longer than you asked, so a switch by DNS is never instant for all.
- **CDN.** It keeps copies of pages, pictures and files at edge locations.
<!-- play p-edge-copy -->
- **Two ways to change a cached file.** Give the new one a new name (`logo.v2.png`), which is safest. Or clear the copy and wait until all places have done it.
- **Never cache one person's page for everybody.** Mark private answers as `Cache-Control: private` or `no-store`.
More on the ideas below this: [the application layer](../computer-networking/02-application-layer.html) and [routing](../computer-networking/04-the-network-layer-data-plane.html).

## Joining networks {advanced}
- **Peering.** Joins two networks directly. It does not pass traffic on: if A is joined to B, and B to C, then A cannot reach C through B. Ten networks that all need each other would take 45 links.
- **Hub.** With many networks, use a central router (Transit Gateway on AWS, Virtual WAN on Azure, Network Connectivity Center on Google Cloud). Easier to rule, and everything now depends on it.
- **To your own building.** A VPN runs over the internet: quick to set up, with varying speed. A dedicated line (Direct Connect, ExpressRoute, Cloud Interconnect) is steadier, takes weeks and costs more. Many use the line with a VPN as reserve. A private line is not always encrypted by default, so check.
- **Overlapping addresses.** If two networks both use `10.0.0.0/16`, you cannot join them properly. This hurts most after a merger. Keep one list of all ranges from the first day.

## The traps experts still meet {advanced}
- **The small subnet.** In some Kubernetes setups every pod takes an address from the subnet. A `/24` is then full at about 250 pods, and nothing new starts.
- **One NAT gateway for three zones.** If its zone fails, all private machines lose the way out. Use one for each zone, or a regional one where it exists.
- **The chatty pair.** One page that makes 40 calls, one after another, across a distance of 80 ms waits 3.2 seconds on the road alone. Move the two together, or ask once for everything.
- **Everything through one inspection point.** Security teams like it, and it adds delay, cost and one more thing that can fail. Decide which traffic needs it.

## What it means in practice
1. **Draw two lines for each connection.** Which route, and which rule. When something cannot connect, check them in that order, then DNS.
2. **Keep the front door as the only public thing.** The load balancer has a public address. The rest has none.
3. **Plan the addresses before the first server.** Room for growth, no overlap with the office, and one shared list.
4. **Explain it to a client like this.** "Visitors come in through the reception. The archive has no door to the street. Two buildings share the work, so that a power cut in one does not close us."

## Check yourself
1. A private server must download updates, and nobody outside may start a connection to it. What do you add?
   - [x] A route through a NAT gateway
   - [ ] A public address with a strong password
   - [ ] A second subnet
   Why: NAT carries conversations that start inside and refuses those that start outside.
2. You send `/pay` and `/images` of one site to different services. What do you need?
   - [ ] A layer 4 load balancer
   - [x] A layer 7 load balancer
   - [ ] Two regions
   Why: Only layer 7 reads the path of a web request. Layer 4 sees addresses and ports.
3. Network A is peered with B, and B with C. Can A reach C?
   - [ ] Yes, through B
   - [ ] Yes, if the firewall rules allow it
   - [x] No, not through that peering
   Why: Peering joins two networks and does not pass traffic on. You need a third link or a hub.
4. You changed a picture, and some visitors still see the old one. What is the cleanest fix for next time?
   - [x] Give each new version its own file name
   - [ ] Turn the CDN off
   - [ ] Move to a nearer region
   Why: A new name has no old copies anywhere, so nobody can get one.

## Go deeper
- [AWS: subnets](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html): public, private and isolated, with the routes that make them so
- [Google Cloud: VPC networks](https://docs.cloud.google.com/vpc/docs/vpc): a network that covers the world, and how that differs
- [Azure: availability zones](https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview): distances, delays and what each service promises
- [Azure: choosing a load balancer](https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview): layer 4 or 7, one region or many
