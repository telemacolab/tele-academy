# Ways to Run Your Code
> A virtual machine, a container or a function: each step gives away more of the work, and also some control. All of them work best when your program can be stopped at any moment.

## Four ways, from most work to least {beginner}
Think of ways to have a meal: your own kitchen, a rented kitchen, a delivered box, a restaurant.
| Way | You bring | You still look after |
|---|---|---|
| Virtual machine | everything above the hardware | system, updates, scaling |
| Containers on a cluster | an image | the cluster's settings, often its machines |
| Serverless container | an image | limits and settings |
| Function | a piece of code | limits and settings |
- **Virtual machine (VM).** A computer made of software. It has its own operating system, so it is well separated from its neighbours. It starts in seconds to minutes.
- **Container.** Your program and all it needs, packed in one image. Containers on one machine share its operating system kernel, so they are smaller and start faster than VMs. The wall between them is also thinner.
- **Serverless.** There are servers, but you never see them. You pay while your code works or is kept ready.
The names: AWS has EC2, EKS, Fargate and Lambda. Azure has Virtual Machines, AKS, Container Apps and Functions. Google Cloud has Compute Engine, GKE, Cloud Run and Cloud Run functions.

## Keep nothing in the program {beginner}
A cloud adds and removes copies of your program all the time. So a copy must not be the only place where something is kept. We call such a program stateless.
<!-- play p-basket -->
- **Where the state goes.** Into a database, a cache or object storage. The program asks for it each time.
- **Local disk and memory.** Fine for temporary work. Expect them to be empty next time.
- **Sticky sessions.** A load balancer can send each person to the same copy again. It hides the problem until that copy goes away.

## What Kubernetes does {intermediate}
One machine with containers is easy. A hundred machines need an orchestrator, and Kubernetes is the most common one. Its main idea is short: you write down what you want, and a loop keeps comparing that with what there is, like a thermostat.
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 3
  selector:
    matchLabels: {app: shop}
  template:
    metadata:
      labels: {app: shop}
    spec:
      containers:
      - name: shop
        image: registry.example/shop:1.4
        resources:
          requests: {cpu: 250m, memory: 256Mi}
          limits: {memory: 256Mi}
```
- **Pod.** The smallest unit: one container, or a few that belong together. Pods are replaced, not repaired.
- **Node.** A machine that runs pods.
- **Deployment.** "Three copies of this version, please." It also replaces the old version step by step.
- **Service.** One steady address in front of pods that come and go.
- **Request and limit.** The request is what the scheduler reserves when it looks for a node. The limit is the ceiling: too much CPU is slowed down, too much memory can get the container killed.
- **The price.** Upgrades, networking, security and a lot to learn. A small team with two services rarely needs it.

## Growing by itself {intermediate}
An autoscaler watches a number, for example how busy the CPU is, and changes how many copies run.
<!-- play p-autoscale -->
- **The sum.** Kubernetes uses: copies now, times the measured value, divided by the target, rounded up. With 4 copies at 90% and a target of 60%, you get 6.
- **It is always late.** It must measure, decide and start. The gap is covered by the spare room below the target.
- **Pick the right number.** A worker that waits for a slow service has a low CPU, however long its queue is. Scale workers on the length or age of the queue.
- **Set a top.** Without a maximum, a fault or an attack can scale your bill too. And check that the database can take all the connections.

## Functions and cold starts {advanced}
When no copy is ready, the platform must fetch your code, start it and run your setup. That delay is a cold start.
- **How long.** From a fraction of a second to several seconds. It depends on the language, the size of the package and what you do at the start. Measure your own.
- **What helps.** Small packages, less work at the start, connections that are reused, or a few copies kept warm. Warm copies cost money while they wait.
- **One request or many.** A standard AWS Lambda function handles one request per copy at a time, so 200 slow requests at once need 200 copies. Cloud Run, and newer kinds of Lambda function, let one copy serve many. That matters most when the code mainly waits for something else.
- **Time limits.** In December 2026 a standard Lambda function may run for at most 30 minutes, and a Cloud Run service request for 60. Such limits change, so look them up. Longer work belongs in a job.
- **Connection storms.** Each copy opens its own database connection. A sudden rush of copies can use them all up. Put a pool or a queue in between.

## Rules for a program that travels well {advanced}
The twelve-factor app is an old and still useful list of habits for programs that run on a platform. Five that matter most:
- **Settings from outside.** The same image runs in test and production. Only the settings differ.
- **Attached services.** The database is an address in the settings. Swapping it needs no new code.
- **Quick to start, clean to stop.** Kubernetes sends a TERM signal and waits 30 seconds by default before it kills. Stop taking new work, finish the old, then exit.
- **Logs as a stream.** Write to standard output and let the platform collect it.
- **Same everywhere.** Keep development and production as alike as you can.
One point has aged: the list puts passwords in environment variables. A secret store with a short-lived identity is safer. See [chapter 5](05-identity-and-security.html).

## What it means in practice
1. **Start at the restaurant.** Try a serverless container first. Move to a cluster or a VM when you hit a limit that you can name.
2. **Kill a copy on purpose.** In a test, stop one while people use it. If anybody loses something, you have found hidden state.
3. **Set requests, limits and a maximum.** Take them from what you measure, then look again each quarter.
4. **Explain it to a client like this.** "We hire extra tills when the queue grows and send them home when it is quiet. It takes a minute to open one, so we keep a little spare."

## Check yourself
1. A container uses more memory than its limit in Kubernetes. What can happen?
   - [ ] It gets slower, and nothing else
   - [x] It is stopped and started again
   - [ ] The node gives it more
   Why: CPU can be slowed down, but memory cannot be taken back a little. The kernel may end the program.
2. 5 copies run at 80% CPU. The target is 50%. How many does the autoscaler ask for?
   - [ ] 6
   - [x] 8
   - [ ] 10
   Why: 5 times 80 divided by 50 is 8.
3. People lose their shopping basket after each release. What is the most likely reason?
   - [x] The basket is in the program's memory
   - [ ] The containers are too small
   - [ ] The cold start is too long
   Why: A release replaces every copy, and whatever a copy remembered goes with it.
4. A service gets ten requests a day, at odd hours. A delay of two seconds is fine. What fits?
   - [ ] A cluster with three nodes
   - [ ] A large virtual machine
   - [x] A function or a serverless container
   Why: It costs almost nothing while nobody calls, and the cold start does no harm here.

## Go deeper
- [Kubernetes: overview](https://kubernetes.io/docs/concepts/overview/): what it does, and what it does not
- [Kubernetes: horizontal pod autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/): the exact sum and the waiting times
- [The Twelve-Factor App](https://12factor.net/): the whole list, short to read
- [AWS: the life of a Lambda environment](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html): what happens in a cold start
- Kubernetes: Up and Running, by Brendan Burns, Joe Beda, Kelsey Hightower and Lachlan Evenson: a book-length introduction
