# Identity and Security
> In the cloud every action is a request with a name on it. Most of security is deciding which name may do what, for how long, and noticing when something odd happens.

## Who may do what {beginner}
Every provider has a service that checks each request. It is called IAM, identity and access management. (On Azure, the names come from Entra ID and the permissions from Azure RBAC.)
- **Identity.** A person, a program or a machine that can prove who it is.
- **Permission.** An action on a thing: "read objects in the folder invoices".
- **Policy.** A set of rules that connects the two.
- **Role.** A hat with permissions. A person or a program puts it on for a while and takes it off again. (On Azure and Google Cloud, "role" means the list of permissions itself.)
<!-- play p-allow-deny -->
The order on AWS: no by default, then an allow makes it yes, and a deny beats every allow. Azure and Google Cloud also start from no and also let a deny win, with their own details.

## Give little, give it for a short time {beginner}
- **Least privilege.** Give each identity only what its task needs. Start small and add when something fails. Tools can show you which permissions were never used.
- **Roles, not keys.** A long-lived key is a password in a file. It gets copied to laptops, chats and code. A role hands out a pass that expires, often after an hour.
- **People.** One account per person from the company's login, with a second factor. No shared accounts. Lock the first "root" account away and use it only for the few tasks that need it.
<!-- play p-leaked-key -->
On AWS, the rules attached to such a role look like this:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::shop-photos/*"
  }]
}
```

## Programs need names too {intermediate}
- **Inside the cloud.** Attach a role to the server, container or function. The platform gives it fresh passes, and no secret sits in your code. Azure calls this a managed identity, Google Cloud an attached service account.
- **Outside the cloud.** Your build system can prove who it is with a signed token from its own provider, and swap that for a short pass. This is workload identity federation, usually over OpenID Connect. Limit it to one repository and one branch, or any other project on that build service may get in.
- **Secrets that remain.** Some things still need a password, such as an old partner system. Keep them in a secret store, give access per secret, change them on a schedule, and log each read.
- **Kubernetes.** Its Secrets are only encoded in base64, and by default they are stored unencrypted in the cluster's own database. Turn on encryption and limit who may read them. Managed clusters often do part of this for you.

## Locks and keys {intermediate}
- **In transit.** Use TLS for every connection, also inside your own network.
- **At rest.** Encrypt what is on disk. The big object stores do it by default for new data. It protects against a stolen disk. It does not protect against somebody who is allowed to read.
- **KMS.** A key management service keeps the main keys, often in special hardware, and logs each use. Your program asks it to lock or unlock and does not see the main key.
- **Envelope encryption.** Each file gets its own data key. The main key only encrypts that small key, and the result is stored next to the file. So the main key can be changed without rewriting terabytes.
- **Your own key or theirs.** With your own key you decide who may use it and can switch it off. If you delete it, the data is gone too. Take this on when a rule or a real risk asks for it.

## Do not trust the network {advanced}
Older designs had a hard wall and a soft inside. Zero trust, described by NIST in SP 800-207, gives no trust because of where a request comes from.
- **In daily life.** Check who, from which device, for what, on each session. Services prove themselves to each other, for example with certificates on both sides (mTLS).
- **The network still helps.** Private subnets and narrow rules slow a thief down. They are one layer of several, not the proof of who is calling.
- **Watch the server's own pass.** A program that fetches any web address a visitor types can be tricked into fetching the machine's credentials (SSRF). On AWS, require version 2 of the metadata service, and check outgoing addresses.
More on attacks and defences: [security and privacy](../non-functional-requirements/05-security-and-privacy.html).

## Many accounts and a safe start {advanced}
- **Separate accounts.** An account (a subscription on Azure, a project on Google Cloud) is a strong wall. Put production, test and each large system in their own. A mistake then stays small.
- **Guard rails from above.** The organization can set a ceiling: "nobody may turn off the audit log", "only regions in Europe". On AWS such a policy grants nothing by itself. It only limits.
- **Landing zone.** A ready-made foundation: accounts, login, network, logs and guard rails, built from code. New teams start inside it and do not have to invent it.
- **Audit log.** It records who changed what. Send it to a separate account that the people being logged cannot change. Check whether reads of data are logged: often they are not by default, because there are so many.
- **Break glass.** Keep one emergency way in, for the day the normal login is down. Test it, and sound an alarm when it is used.

## What it means in practice
1. **Hunt for long-lived keys.** List them with their age and last use. Replace the oldest with a role this month.
2. **Ask "what if this one is stolen?"** For each program identity, write what a thief could reach with it. Then make that list shorter.
3. **Turn on the three early.** Audit logs in a separate account, a second factor for people, and a block on public storage. They are cheap at the start and hard to add later.
4. **Explain it to a client like this.** "Nobody gets a master key. Everyone gets a day pass for the rooms they need, and the doors keep a list. If a pass is lost, it stops working by itself."

## Check yourself
1. One rule allows a role to do everything. Another denies it the right to delete backups. It tries to delete one. What happens on AWS?
   - [x] It is refused
   - [ ] It is allowed, the wider rule wins
   - [ ] The newer rule decides
   Why: An explicit deny beats every allow, whatever the order or the width.
2. Your build system must publish to the cloud. What is the best way?
   - [ ] A key in the build system's settings
   - [ ] A key in the repository, encrypted
   - [x] A signed token, swapped for a short pass
   Why: Nothing long-lived is stored, so there is nothing to steal from a drawer.
3. All disks are encrypted at rest. A thief gets the role of the web server. What does the encryption do?
   - [ ] It stops the thief
   - [x] Nothing, because the role may read
   - [ ] It slows the thief down for hours
   Why: The storage unlocks data for everyone who is allowed. Encryption at rest is for stolen disks.
4. Why give production and test separate accounts?
   - [ ] It makes the network faster
   - [ ] The provider demands it for support
   - [x] A mistake in one stays there
   Why: By default nothing crosses from one account to another, so the damage stays where it began.

## Go deeper
- [AWS: security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html): short, and most of it holds on every cloud
- [NIST SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final): the source of the term as most people use it
- [GitHub: OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect): how a build signs in without a stored key
- [OWASP: secrets management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html): a checklist for the secrets you cannot avoid
- [Azure: landing zones](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/): what a good foundation contains
