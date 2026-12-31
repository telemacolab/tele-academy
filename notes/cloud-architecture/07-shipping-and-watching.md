# Shipping and Watching
> Build everything from files, release in small steps, and watch what your users feel. Then a mistake is small, seen early, and easy to take back.

## Infrastructure from a file {beginner}
You can click a server together in a web page. You cannot review a click, repeat it exactly, or see who made it and why. With infrastructure as code (IaC) you describe what should exist, keep the file with your code, and let a tool make it so.
```hcl
resource "aws_s3_bucket" "invoices" {
  bucket = "shop-invoices-prod"
  tags = {
    team = "billing"
    env  = "prod"
  }
}
```
- **Declarative.** You describe the result, not the steps. Running it twice changes nothing the second time.
- **Plan first.** The tool shows what it will add, change and destroy. Read the "destroy" lines twice.
- **State.** Tools such as Terraform and OpenTofu remember which real thing belongs to which line. Keep this state in shared, locked storage. It can contain secrets, so protect it.
- **Other tools.** CloudFormation (AWS), Bicep (Azure), or Pulumi and the AWS CDK if you prefer a programming language.

## From commit to customer {beginner}
- **CI, continuous integration.** Everyone merges small changes often, and each one is built and tested by a machine.
- **CD, continuous delivery.** Every change that passes could go live at any time. If it goes live without a person pressing a button, it is continuous deployment.
- **Build once.** The same package goes to test and then to production. Building again for production means shipping something that you did not test.
- **Protect the pipeline.** It can change everything, so it is worth as much to a thief as an administrator. Give it short-lived access, and only what it needs.

## Letting the new version in {intermediate}
<!-- play p-bad-release -->
| Way | Good | Costs |
|---|---|---|
| Rolling | little extra capacity | old and new run together, slow way back |
| Blue-green | one switch, and one back | two full sets for a while |
| Canary | few people meet a fault | good graphs and patience |
- **Compare the canary with the old version at the same moment.** Compared with yesterday, you may blame the release for the weather. With very few visitors a canary proves little.
- **Feature flags.** The code is live but switched off, and you turn it on for some people. So deploying and releasing become two decisions. Remove old flags, because each one doubles the paths to test.
- **The database is the hard part.** Old and new code use the same tables. First add the new column, then write to both, then move the readers, and remove the old column last. This is called expand and contract. A release that renames a column in one step has no way back.

## When reality and the file differ {intermediate}
<!-- play p-drift -->
- **Drift.** The real thing no longer matches the file, often after a quick repair by hand at night. Compare on a schedule, and either put the change in the file or undo it.
- **GitOps.** The wanted state is in version control, and an agent inside the system pulls it and keeps correcting reality. Argo CD and Flux do this for Kubernetes. The history of the repository becomes the history of the system.
- **What it costs.** In an emergency you must remember that the agent undoes your repair. Know how to pause it.

## Logs, metrics and traces {intermediate}
| Signal | Answers | Watch out for |
|---|---|---|
| Metric | how much, how often | too many labels cost a lot |
| Log | what exactly happened here | volume, and personal data |
| Trace | where the time went, across services | usually only a sample is kept |
- **How they work together.** A metric tells you that something is wrong, a trace shows where, and the logs there show why. Put the trace's number in every log line, so that you can jump between them.
- **OpenTelemetry.** An open standard and a set of libraries for collecting these signals. You add it once and can change the tool behind it. It does not store or draw anything itself.
- **Four numbers to begin with.** Google's site reliability team suggests latency, traffic, errors and saturation (how full the thing is).
- **Percentiles, not averages.** "99 of 100 requests take less than 800 ms" tells you about the unlucky ones. The average hides them.

## Wake people for symptoms {advanced}
Alert on what users feel, not on every possible cause.
- **Cause.** "CPU is at 90%." Maybe that is fine. It belongs on a dashboard.
- **Symptom.** "Two in a hundred payments fail." Somebody must get up.
- **Burn rate.** Say you promise that 99.9% of requests succeed over 30 days. The 0.1% that may fail is your error budget. If 1% fail now, you burn it ten times too fast, and it is gone in three days. Alert on that speed: a fast burn wakes somebody, a slow burn makes a ticket.
- **Use two windows.** A long one, so that a blip does not wake anyone, and a short one, so that the alarm stops soon after the repair.
- **Small services.** With ten requests an hour, one failure is 10%. Combine services, add test traffic, or accept a slower alarm.
- **Every alert needs an action.** If the answer is "ignore it", delete the alert. Tired people miss the real one.

## What it means in practice
1. **Try to rebuild test from nothing.** Delete it and run the files. What does not come back was made by hand.
2. **Practise the way back.** Roll back a harmless release each month, and time it.
3. **Count the last twenty alerts.** How many led to an action? Remove or change the others.
4. **Explain it to a client like this.** "We show the new version to one in twenty visitors first and watch. If something is wrong, few people notice, and we are back in minutes."

## Check yourself
1. Somebody opened a port by hand last night. The file does not mention it. What will the next run of your IaC tool usually plan?
   - [ ] Nothing, it only looks at the file
   - [x] To close the port again
   - [ ] To add the port to the file
   Why: The tool compares the real thing with the file, and the file wins. This holds for things and settings that it manages.
2. Which release needs the most extra capacity for a while?
   - [ ] Rolling
   - [x] Blue-green
   - [ ] Canary
   Why: Two complete sets run side by side until you are sure.
3. Orders are slow, and seven services are involved. What shows you which one?
   - [x] A trace
   - [ ] A CPU graph for each service
   - [ ] The logs of the first service
   Why: A trace follows one request through all seven, with the time spent in each.
4. Which alert should wake somebody at night?
   - [ ] A disk is 70% full
   - [ ] One of twelve servers restarted
   - [x] 3% of the logins fail
   Why: Users feel it now. The other two can wait for the morning, if the system copes as planned.

## Go deeper
- [OpenGitOps](https://opengitops.dev/): the four principles, on one page
- [OpenTelemetry: signals](https://opentelemetry.io/docs/concepts/signals/): what each kind of signal is for
- [Google SRE workbook: alerting on SLOs](https://sre.google/workbook/alerting-on-slos/): burn rates step by step
- [Martin Fowler: canary release](https://martinfowler.com/bliki/CanaryRelease.html): the idea and where it is hard
- [Accelerate, chapter 4](../accelerate/04-technical-practices.html): what research says about shipping often
