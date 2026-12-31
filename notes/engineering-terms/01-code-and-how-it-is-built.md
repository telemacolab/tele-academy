# Code and How It Is Built
> Code is text that people write and machines run. These are the words for how it gets from one to the other, and how a team changes it without breaking it.

## From text to a running program {beginner}
- **Source code.** The text that programmers write and change, in a language such as Python, Java or SQL.
- **Machine code.** The numbered instructions that a processor carries out. Very few people write it by hand.
- **Compiler.** A program that translates source code into another form, often machine code, before it runs. Many mistakes are found at this point.
- **Interpreter.** A program that reads your code and carries it out directly.
  The line is blurred. The usual Python first compiles to bytecode, a compact in-between form, and then interprets that.
- **Binary.** A file of machine code, ready to run. "Send me the binary" means the finished program, not the source.
- **Runtime.** What must be present while a program runs, such as the Java virtual machine or Node.js.
  Also used for the moment itself: "it fails at runtime" means while running, not while compiling.
- **Bug.** The program does something other than what was intended. To debug is to find out why.

## Changing it as a team {beginner}
- **Version control.** A tool that keeps every saved version of the code, with who changed what and when. Git is the usual one.
  Not the same as GitHub or GitLab, which are services that host Git projects.
- **Repository (repo).** One project with its whole history.
- **Commit.** A saved snapshot of the project, with a short message.
- **Branch.** A separate line of commits, so that you can work without disturbing others.
- **Merge.** Bringing the changes of one branch into another.
  A merge conflict means that both changed the same lines, and a person must decide.
- **Pull request (PR).** A request to merge your branch, where others read it first. GitLab calls it a merge request.
  In a meeting: "It is in review" usually means that the pull request is open and waiting for someone.

## Using other people's code {intermediate}
- **API (application programming interface).** The agreed way for one piece of software to use another: what you may ask, and what comes back.
  An API can be functions in your own program. It does not have to be on the web.
- **Library.** Code that you call when you want something done, such as reading a date.
- **Framework.** A structure that calls your code. You fill in the gaps, and it decides the order.
  The test for library or framework: who calls whom?
- **SDK (software development kit).** A bundle for building on one platform: libraries, tools and examples.
- **Package.** Code wrapped with a name and a version, so that others can install it.
- **Dependency.** A package that your code needs. The packages that your packages need are transitive dependencies.
- **Semantic version.** A version number such as 2.4.1 with a promise in each part: major (may break you), minor (new, still compatible), patch (a fix).
  It is a promise by people, so it can be wrong. Before 1.0.0 anything may change.
- **Lock file.** A record of the exact versions that were installed, so that everybody gets the same ones.
<!-- play p-term-semver -->
In npm, `^2.4.1` accepts later 2.x versions, and `~2.4.1` accepts later 2.4.x versions only.

## Building and checking it {intermediate}
- **Build.** The automatic steps that turn source code into something you can run or ship.
- **Artifact.** The output of a build: a binary, a package, a container image. You store it and ship that same one.
- **Linter.** A tool that reads code without running it and points out likely mistakes and style problems.
- **Unit test.** A fast check of one small part. People disagree about how small.
- **Integration test.** A check that parts work together, for example the code with a real database.
- **End-to-end test.** A check of the whole path, as a user would take it. Convincing, but slow and easily upset.
- **Mock.** A stand-in for a real part during a test. It returns the answers you gave it, so it can be wrong together with you.
- **Regression.** Something that used to work and no longer does. Regression tests look for exactly that.
- **Code coverage.** The share of the code that the tests ran.
  High coverage shows that lines were run. It does not show that the results were checked.

## Types {advanced}
- **Type.** What kind of value something is, such as a number or a text, and so what you may do with it.
- **Static typing.** Types are checked before the program runs, as in Java, Go and TypeScript.
- **Dynamic typing.** Types are checked while it runs, as in Python and JavaScript. Quick to start, but some mistakes wait until that line runs.
  Not the same as weak typing, which means that a language converts values freely. Python is dynamic, and still refuses `"1" + 1`.
- **Type inference.** The compiler works out the type by itself. The code looks dynamic and is still checked.
```python
def total(price: float, n: int) -> float:
    return price * n
# Python does not enforce these hints
# at runtime. A type checker reads them.
```
- **JIT (just-in-time) compiler.** Compiles while the program runs, and can favour the parts used most. Java and JavaScript engines do this.

## Code that must live for years {advanced}
- **Refactor.** To improve the structure of code without changing what it does. If behaviour changes, use another word.
- **Deprecated.** Still works, but should not be used in new code, and may be removed later.
- **Legacy code.** Older code that is still needed and hard to change safely. Often it is what earns the money.
- **Monorepo.** One repository for many projects. Shared changes are easier, and the tools must cope with the size.
  Not the same as a monolith, which is one program deployed as a whole.
- **Reproducible build.** The same source gives exactly the same artifact, bit for bit, so others can check that nothing was slipped in.

## What it means in practice
1. **Ask who calls whom.** A library is easier to replace than a framework, because a framework shapes all your code.
2. **Read the version number before you update.** A patch still needs your tests. A major version needs a plan.
3. **Count what you did not write.** Most projects contain more code from dependencies than of their own. Someone must keep it up to date.
4. **Explain it to a client like this.** "The price of using ready-made parts is that we must keep them current. We plan a little time for that every month, as with a car."

## Check yourself
1. Your code fills in functions, and another program decides when to run them. What is that other program?
   - [x] A framework
   - [ ] A library
   - [ ] An SDK
   Why: A framework calls you. You call a library.
2. A package goes from 2.4.1 to 3.0.0. What does semantic versioning tell you?
   - [x] It may break your code
   - [ ] It has many new features
   - [ ] It is a security fix
   Why: The first number changes when something incompatible changes, even something small.
3. What does 90% code coverage prove?
   - [x] That tests ran 90% of the code
   - [ ] That 90% of the code is correct
   - [ ] That 90% of the features are tested
   Why: A line can run in a test that checks nothing.
4. Someone "refactored" the checkout, and prices are now rounded differently. What is wrong with the word?
   - [x] The behaviour changed
   - [ ] It was only one file
   - [ ] There was no new feature
   Why: Refactoring keeps the behaviour. This is a change, and needs to be reviewed as one.
5. Which statement about Python is right?
   - [x] It is dynamically and fairly strongly typed
   - [ ] It is weakly typed, because it has no compiler
   - [ ] It has no types
   Why: Types are checked at runtime, and text and numbers are not mixed by themselves.

## Go deeper
- [Semantic Versioning](https://semver.org/): the full rules, on one page
- [Git glossary](https://git-scm.com/docs/gitglossary): what Git itself means by each word
- [Refactoring](https://refactoring.com/): the definition, by Martin Fowler
- [Unit test](https://martinfowler.com/bliki/UnitTest.html): why people mean different things by it
- [The Pragmatic Programmer, chapter 3](../pragmatic-programmer/03-the-basic-tools.html): the tools behind these words
