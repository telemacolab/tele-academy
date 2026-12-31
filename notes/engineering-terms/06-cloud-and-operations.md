# Cloud and Operations
> Software has to run somewhere, new versions have to get there, and somebody has to notice when it stops. These are the words for all three.

## Where it runs {beginner}
- **Cloud.** Computers of someone else that you rent by use, and can get or give back within minutes.
  The opposite is on-premises (on-prem): your own machines, in rooms you control.
- **IaaS, PaaS, SaaS.** Infrastructure, platform or software as a service. You rent machines, a place that runs your code, or the finished program.
- **Virtual machine (VM).** A computer made of software. Several share one real machine, each with its own operating system.
- **Environment.** A complete copy of the system for one purpose: development, staging for the last checks, production for real users.
  "It is in prod" means that customers have it.
- **Region.** A geographic area where a provider has data centres. Laws and distance make this choice matter.
- **Availability zone.** A separate location inside a region. If one loses power, the others should go on.

## Packing and placing {beginner}
- **Container.** A process with its files, kept apart from others. It shares the kernel of its host, so it starts quickly and is lighter than a VM.
  The wall between containers is thinner than between VMs.
- **Image.** The fixed package from which containers are started. A registry stores images.
  An image is the recipe, and a container is the dish.
- **Orchestration.** Software that decides where containers run, restarts them and adds more. Kubernetes is the best known.
- **Pod.** The smallest unit in Kubernetes: one container, or a few that belong together.
- **Serverless.** You bring code, and the provider runs it when needed. There are servers, but they are not your job. You usually pay by use.
- **Cold start.** The extra wait when a serverless function must first be set up.

## Joining it up {intermediate}
- **VPC (virtual private cloud).** Your own closed-off network inside the cloud. A subnet is one section of it.
- **Firewall.** Rules for which traffic may pass. In the cloud you will hear "security group".
- **Load balancer.** Spreads requests over several servers, and leaves out those that fail a regular health check.
- **Autoscaling.** Adds servers when it gets busy and removes them later. It needs minutes or seconds, so a sudden rush can still hurt.
- **Infrastructure as code (IaC).** Servers and networks described in files, and created by a tool such as Terraform. You can review and repeat it.
- **Drift.** Someone changed something by hand, so the files no longer tell the truth.

## Getting a new version out {intermediate}
- **CI (continuous integration).** Everyone merges small changes often, and each one is built and tested automatically.
- **CD (continuous delivery).** Every version that passes could go live at any moment. A person decides.
  Continuous deployment has the same letters. Here it goes live without that decision. Ask which is meant.
- **Deploy and release.** To deploy is to put the version on the servers. To release is to let people use it. They can be days apart.
- **Feature flag.** A switch in the code that turns a feature on for some people. Remove it later, or you collect them.
- **Rollback.** Back to the previous version. Easy for code, hard for a database that has already changed.
- **Rolling update.** Replace servers one after the other. For a while, old and new run together.
- **Blue-green.** Two full environments. The new version waits in the idle one, and then all traffic switches.
- **Canary.** The new version gets a small share of traffic first. If all is well, more follows.
<!-- play p-term-release -->

## Knowing how it is {advanced}
- **Monitoring.** Watching for problems that you expected, with alerts.
- **Observability.** How well you can tell from outside what goes on inside, also for problems nobody expected.
- **Log, metric, trace.** A log line says what happened. A metric is a number over time. A trace follows one request through all services.
- **SLI (service level indicator).** What you measure, such as the share of requests answered within 300 ms.
- **SLO (service level objective).** The target you set yourself: 99.9% over 30 days.
- **SLA (service level agreement).** A promise to customers, with consequences if you miss it. It is usually looser than the SLO.
  In meetings people often say SLA when they mean SLO. Ask whether money is involved.
- **Error budget.** What the SLO leaves over. 99.9% allows about 43 minutes of failure in 30 days. When it is used up, stability goes first.

## When it breaks {advanced}
- **Incident.** Something is broken or about to break, and it cannot wait.
- **On-call.** Your turn to be reachable and to act, also at night.
- **Runbook.** Written steps for a known task or alert, so that nobody has to invent them at three in the morning.
- **Postmortem.** The write-up afterwards: what happened, what it did to users, why, and what will change. Blameless means that it looks for causes, not for culprits.
- **Toil.** Manual, repeated work that a machine could do, and that grows with the service.
- **RTO (recovery time objective).** How soon it must work again.
- **RPO (recovery point objective).** How much recent data you may lose, measured in time. With one backup a day, up to a day is gone.

## What it means in practice
1. **Separate deploying from releasing.** Put the code live quietly, then open it for a few people first.
2. **Know the way back before you go.** Which button, who may press it, and what happens to the data?
3. **Set the SLO with the business.** Each extra nine costs more than the one before, in money and in speed.
4. **Explain it to a client like this.** "We open the new version for one customer in ten. If they have trouble, we go back within minutes, and nine out of ten never noticed."

## Check yourself
1. What do containers on one host share, and virtual machines not?
   - [x] The kernel of the host
   - [ ] The same files
   - [ ] The same IP address
   Why: Each VM brings its own operating system. Containers use the kernel that is already there.
2. "We promise 99.5% and pay you back if we miss it." What is that?
   - [x] An SLA
   - [ ] An SLO
   - [ ] An SLI
   Why: There is a promise to a customer and a consequence.
3. The last backup was at midnight, and the disk dies at noon. What do the twelve lost hours concern?
   - [x] The RPO
   - [ ] The RTO
   - [ ] The error budget
   Why: The point objective is about data. The time objective is about how long you are down.
4. You want only 5% of users to meet a possible fault. Which method fits?
   - [x] Canary
   - [ ] Blue-green
   - [ ] Rollback
   Why: In the plain form of blue-green, everyone moves at once.
5. A feature is on all servers, but switched off. Which is true?
   - [x] Deployed, not released
   - [ ] Released, not deployed
   - [ ] Neither
   Why: The code is there. People cannot use it yet.
6. Which of these is toil?
   - [x] Restarting a stuck job by hand each morning
   - [ ] Designing a new alert
   - [ ] Sitting in a meeting you do not like
   Why: It is manual, repeated and could be automated. Unpleasant alone is not enough.

## Go deeper
- [Service level objectives](https://sre.google/sre-book/service-level-objectives/): SLI, SLO and SLA, by the people who made them popular
- [Eliminating toil](https://sre.google/sre-book/eliminating-toil/): what counts, and what does not
- [Kubernetes glossary](https://kubernetes.io/docs/reference/glossary/?fundamental=true): its many words, sorted
- [Blue-green deployment](https://martinfowler.com/bliki/BlueGreenDeployment.html) and [canary release](https://martinfowler.com/bliki/CanaryRelease.html): one page each
- [Cloud architecture](../cloud-architecture/01-what-the-cloud-is.html): the whole guide
