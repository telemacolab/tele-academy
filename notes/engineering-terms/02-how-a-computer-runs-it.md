# How a Computer Runs It
> A program is a list of instructions, a place to keep its data, and a turn on the processor. Most speed problems and many strange bugs come from one of these three.

## The parts {beginner}
- **CPU (central processing unit).** The processor. It carries out instructions, billions each second.
- **Core.** One of several workers inside a CPU. Eight cores can work on eight things at the same moment.
- **Memory (RAM, random access memory).** Fast working space. It is empty again when the power goes off.
- **Disk.** Slower space that keeps its content without power. Today usually an SSD (solid-state drive), which has no moving parts.
  "Out of memory" and "out of disk space" are two different problems.
- **Cache.** A small, fast copy of something you will probably need again. CPUs have one, and so do browsers and databases.
- **I/O (input and output).** Reading and writing outside the CPU and memory: disk, network, screen. Next to calculating, it is slow.

## Programs and who runs them {beginner}
- **Operating system (OS).** The software that shares the machine between programs: Linux, Windows, macOS.
- **Kernel.** The core of the operating system, with full control over the hardware. Other programs must ask it.
- **Process.** A running program with its own memory. One process cannot normally read the memory of another.
- **Thread.** One line of work inside a process. Threads of one process share its memory, which is fast and risky.
- **Scheduler.** The part of the kernel that decides which thread runs next, and on which core.

## Where the data sits {intermediate}
- **Data structure.** A way to arrange data so that some actions are cheap.
- **Array.** Values side by side. Reaching number 500 is immediate. Finding a certain value means looking at each.
- **Hash map.** Finds a value by its key in about the same time, whatever the size. Python calls it a dictionary.
- **Tree.** Values in branches. Kept sorted and balanced, it finds one in a few steps, and can also read a range in order.
- **Stack.** Memory for the function calls that are under way. The last one in is the first one out, and it cleans up after itself.
  "Stack overflow" means too many calls inside each other. A "tech stack" is something else: the tools a team uses.
- **Heap.** Memory for data that must live longer than one call. Someone has to give it back.
  The word also names a kind of tree, and PostgreSQL uses it for where a table keeps its rows.
- **Garbage collection (GC).** The runtime finds heap data that nothing refers to and frees it. Convenient, but it takes some time, and may pause the program.
- **Memory leak.** Memory that is no longer needed and is not given back. Garbage collection does not prevent it, if something still refers to the data.

## How the work grows {intermediate}
- **Algorithm.** A series of exact steps that solves a problem.
- **Big O.** How the work grows as the data grows. n is the number of items, and constant factors are left out.
<!-- play p-term-bigo -->
| Big O | Double the data | Example |
|---|---|---|
| O(1) | same work | look up a key |
| O(log n) | one step more | search a sorted list |
| O(n) | twice the work | read each item |
| O(n log n) | a bit over twice | a good sort |
| O(n²) | four times | compare all pairs |
- **Worst case and average.** A hash map lookup is O(1) on average, and O(n) at worst. Ask which one is meant.
  For small n, the simple way with the worse Big O can win.

## Many things at once {intermediate}
- **Concurrency.** Several tasks are under way in the same period. One cook with three pans.
- **Parallelism.** Several tasks run at the same moment. Three cooks. It needs more than one core.
- **Blocking.** A thread waits for an answer and does nothing else.
- **Asynchronous (async).** You start something, go on, and deal with the result when it comes.
  It helps when you wait for I/O. It does not make a calculation faster.

## When threads collide {advanced}
- **Race condition.** The result depends on who happens to be first. It may show up once in ten thousand runs.
<!-- play p-term-race -->
- **Atomic.** Happens as one whole. Nobody can see it half done.
- **Lock (mutex, mutual exclusion).** Only the thread that holds it may go on. Others wait, so locks cost speed.
- **Deadlock.** Two threads each hold what the other needs, and wait for ever. Taking locks in one agreed order prevents this kind.
- **Thread-safe.** Works correctly when several threads use it together. If the documentation does not say so, assume that it is not.
- **GIL (global interpreter lock).** In the usual build of Python, one lock lets a single thread run Python code at a time. There is also a free-threaded build without it.

## Under the floor {advanced}
- **System call.** A program asks the kernel to do something, such as open a file.
- **Virtual memory.** Each process sees its own private addresses. The CPU, with tables from the kernel, turns them into real places in memory.
- **Page fault.** Memory is handled in small blocks, called pages. The one asked for is not ready, so the kernel steps in. Often harmless. If it must come from disk, slow.
- **Swapping.** The kernel moves pages to disk when memory is short. If this goes on all the time, the machine crawls.
- **Context switch.** A core stops one thread and takes up another. The switch costs little, and the caches are then full of the wrong data.
- **Locality.** Data that is used together lies together. The cache then helps, so an array can beat a structure with the same Big O.

## What it means in practice
1. **Ask what it is waiting for.** A slow program with an idle CPU waits for disk, network or a lock. A faster CPU will not help.
2. **Test with real amounts.** O(n²) is invisible with 100 rows, and stops the business with 100,000.
3. **Share as little as you can.** Data that only one thread changes cannot have a race.
4. **Explain it to a client like this.** "More servers are more cooks. If all the cooks wait for one oven, we need to look at the oven first."

## Check yourself
1. One core switches quickly between ten downloads. What is that?
   - [x] Concurrency without parallelism
   - [ ] Parallelism without concurrency
   - [ ] A race condition
   Why: All ten are under way, but only one is served at any moment.
2. What do two threads of the same process share, and two processes normally not?
   - [x] Memory
   - [ ] The CPU
   - [ ] The disk
   Why: Every process has its own memory. Threads inside it use the same one.
3. The data doubles, and the job takes four times as long. Which Big O fits?
   - [x] O(n²)
   - [ ] O(n log n)
   - [ ] O(2n)
   Why: Twice the data in both directions gives two times two. O(2n) is the same as O(n).
4. A Java program with garbage collection uses more memory every day. Can it be a leak?
   - [x] Yes, something still refers to old data
   - [ ] No, garbage collection prevents leaks
   - [ ] Only if it uses threads
   Why: The collector frees only what nothing refers to. A list that you keep adding to is never freed.
5. Two workers wait for each other for ever. What is it called?
   - [x] A deadlock
   - [ ] A race condition
   - [ ] A context switch
   Why: In a race, both go on and the result is wrong. In a deadlock, nobody goes on.

## Go deeper
- [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/): a free textbook, clear and thorough
- [Concurrency is not parallelism](https://go.dev/blog/waza-talk): the best-known talk on the difference
- [Time complexity in Python](https://wiki.python.org/moin/TimeComplexity): Big O of lists, sets and dictionaries
- [Python glossary](https://docs.python.org/3/glossary.html): many of these words, defined for one language
- Code: The Hidden Language of Computer Hardware and Software, by Charles Petzold: builds a computer up from a light switch
