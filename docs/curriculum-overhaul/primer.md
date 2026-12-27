# Build the primer first

[Delivery plan](README.md) · [Core lesson briefs](lessons.md) · [Current primer](../../src/pages/primer.astro)

## First visit

The first screen should answer “Can I start even if I have never written code?” Say yes. Give a small win before showing the index. Show a parcel question, two possible replies and a button to reveal which detail would settle it. A learner can do this without knowing what a model is.

Offer **Start with an example**, **Find a concept** and **Return to my lesson** when applicable. No score, setup, account change or compulsory sequence. Someone already comfortable with the material can go straight to the core course. A learner who needs more help should see one recommended next step and the reason. Put the full list below the starting example.

A short first route uses P01, the counting example from P02 and the first picture from P06. Then open M01.01. Supply short explanations there too. Link to other primer units at the first point where the reader needs them. For instance, do not ask a first-time reader to learn transactions before meeting a language model. Give every unit a stable URL, a plain-language title, a worked example with a revealable next step, a small change to try, a self-check with feedback and a return path. Keep a complete text version usable without interacting with the diagram.

## Authoring sequence

The codes below are planning keys. In the reader interface use questions and ordinary language. Each entry specifies the knowledge to teach, an interaction or worked demonstration, a test of independent understanding and the first places to use it. Introduce the concrete action before its technical name. Teach the entries within each group in order unless the dependency notes indicate otherwise.

### A. From everyday observations to small programs

**P01 · What happens when I ask a question?** Start with “Where is parcel 42?” Draw the reader, the application, a program that suggests text, and a table of actual shipments. Reveal who has the delivery date. Explain input, output, model, application, stored fact and prediction. Remove the table. Ask which statements can still be justified. Return to M01.01, M03.01 and M07.01.

**P02 · How do I read a number in a technical explanation?** Count eight correct answers out of ten. Show fractions, decimals, percentages, units, ratios, rates, parentheses, powers, square roots and rounding in a small calculator with visible intermediate steps. Change the denominator to twenty. Ask why the same count now means 40%. Compare an eight-point improvement with an eight-percent relative change. Return to M01.01, M02.01 and M13.02.

**P03 · How do I follow a rule?** Use three boxes for input, rule and result. Substitute 4 into “double the count, then add 1” before showing `f(x) = 2x + 1`. Explain assignment, equality, true and false, comparisons, choices, repeated steps, indices starting at zero, and when to stop. Trace a loop with zero items. Return to M01.01 and M07.02.

**P04 · How do I organize several values?** After P03, put groceries in a list and parcels in rows with named columns. Compare looking up the third item with finding a parcel by its ID. Teach list, map, key, record, type, missing value, duplicate ID and order. Give a missing parcel and ask why it differs from a parcel with zero items. Return to M01.02, M02.03 and M09.01.

**P05 · How do I run and check an example?** After P03–04, introduce a file, a folder, a terminal and the difference between a command and program output. Provide a no-install line-by-line trace and a tested local Python path for Windows and macOS/Linux. Start with printing a sum. Add a function, indentation, arguments, return, loops, lists, dictionaries, imports, type hints, exceptions and an assertion in small steps. Include an environment and dependency recipe before the first third-party package. Read one failing assertion and fix it. End with the original two-integer validation exercise, including bad input. Link from every first code encounter. Never require copying unexplained commands.

### B. From counts to model mathematics

**P06 · What does a probability mean?** After P02, put eight blue cards and two yellow cards in a bag. Draw, replace, repeat. Turn the counts into a bar chart summing to one. Contrast a distribution, one draw and the most likely outcome. Restrict to a subgroup to explain “given”. Ask whether a 20% outcome can occur twice in a row. Return to M01.01 and M01.04.

**P07 · Can I multiply two chances?** After P06, draw a 10 by 10 grid of equally likely pairs from independent draws with replacement. Shade 64 both-success cells, four both-failure cells and 96 with at least one success. Now let both checks rely on one unavailable service. Ask which assumption failed and why separate 80% rates no longer determine joint success. Return to M07.04, M08.02 and M12.02.

**P08 · Why turn a score into a probability or a penalty?** After P02, P03 and P06, show doubling and its inverse before exponentials, natural logarithms and negative log loss. Walk through scores 0 and ln 3 becoming positive weights 1 and 3, then probabilities ¼ and ¾. Explain why a common shift changes neither probability. For a correct target at ¼, compare the loss with ½. Label raw scores, units and rounding. Ask what breaks at zero and why a stable implementation subtracts the maximum score. Return to M01.01, M01.03 and M01.04.

**P09 · Why put numbers in an ordered list?** After P02 and P04, encode a basket by quantities, label each position, then change the order. Switch to a point on a grid to introduce a vector, components, dimensionality, negative values, distance and length. Construct the right triangle for (3, 4). Show why the squared lengths add to 25 before introducing the name L2 norm. Ask what changes on doubling both components. Return to M01.02 and M04.01.

**P10 · How can two lists produce one number?** After P09, teach matching, multiplying and adding with the worked page below. Connect magnitude, direction, normalization, cosine and zero vectors. Include the original three-vector practice with a guided first pair and independently solved final pair. Return to M01.03, M04.01 and M04.05.

**P11 · How do I read a table of calculations?** After P10, put two baskets in rows and two shops’ prices in columns. Highlight one row and one column to compute one bill, then fill the entire table. Introduce matrix, dimensions, shape, transpose, multiplication order and the inner-dimension check with a visibly broken case. Have the learner predict both output shape and a cell of a new example. Finish with a weighted average of three rows, then a forward link to attention. Return to M01.03 and M04.01.

**P12 · What does it mean to learn from a mistake?** After P03 and P08, change one adjustable multiplier to fit one observed value. Table the output, error and squared error before and after two trial changes. Plot slope as change in height per horizontal step. Introduce parameter, gradient, update size, batches, training versus held-out examples, overfitting and why predicting usually leaves the weights fixed. Ask why fitting one example cannot establish accuracy elsewhere. Distinguish this numerical exercise from language-model training. Return to M01.01 and M01.06.

### C. From a message to a running system

**P13 · How does text become data?** After P04, compare an English letter, Gujarati text and an emoji. Reveal visible characters, Unicode code points, UTF-8 bytes and JavaScript UTF-16 code units. Show a byte sequence split mid-character. Encode and decode a tiny JSON object. Ask which counts can predict a tokenizer’s actual count unaided. Return to M01.02 and M02.02.

**P14 · How do two programs talk?** After P04 and P13, pass a paper order and reply between two people. Introduce client, server, network, endpoint, API, HTTP method, headers, body, status, JSON fields and a schema. Build the original request with ID, method and parameters, then remove a required field. Distinguish a delivered request from a successful operation. Return to M02.02, M02.03 and M06.02.

**P15 · Why does an answer arrive in pieces?** After P14, reveal a reply one fragment at a time. Reassemble bytes, text, event boundaries, partial JSON and a final validated result. Include a disconnect and an explicit failure. Ask at which step it is safe to use a proposed tool call. Return to M02.02, M02.06 and M10.06.

**P16 · Where does information live after a restart?** After P04–05, put a conversation in memory, restart, and reconstruct it from rows. Introduce files, tables, unique keys and SQL with insert, select, filter, update, join and delete on a local example. Group two writes into a transaction and show rollback, atomicity and isolation with two readers. Rebuild from an event log and a snapshot. Ask which evidence survives a crash. Return to M03.04, M05.04 and M09.01.

**P17 · What happens while a program waits?** After P03 and P14, draw a cook waiting for a kettle, then add a second cook. Label overlap, parallel work, waiting, CPU work, event loop, coroutine and await. Add a bounded queue and deadline. Tick the clock while arrivals exceed service. Ask which work waits, is refused or keeps running after cancellation. Return to M02.05, M06.01 and M11.01.

**P18 · Can I safely try again?** After P14, P16 and P17, lose a receipt after a ticket was created. Separate the operation from each delivery. Add a stable operation key, a uniqueness check, a lookup of the external result and a state for unresolved outcomes. Run the original duplicate-delivery exercise. Ask why rolling back a local row cannot undo a remote ticket. Return to M02.06, M08.04 and M09.05.

**P19 · Who is allowed to do what?** After P01 and P04, let two fictional customers ask for the same parcel. Distinguish identity, sign-in, delegated permission, resource, tenant, policy and consent. Compare an instruction, a piece of evidence and an authorized action. Add a simple deny-before-read check and remove sensitive details from the log. Ask why a plausible request can still be forbidden. Return to M02.03, M03.01, M06.06 and M14.01.

**P20 · Where does code run and what changed?** After P05, open a synthetic repository. Teach paths, process, environment, dependency, Git commit, branch, diff and test. Follow a saved change into an image, running container, network port and log. Explain CPU, GPU, RAM, byte units and persistent disk with a small memory budget before the infrastructure tour. Ask what remains after deleting the temporary workspace. Return to M02.01, M10.02–03 and M11.04.

### D. Reasoning about connections and evidence

**P21 · How do I follow a network of choices?** After P03–04, draw three stops and two routes. Label node, edge, directed path, branch, cycle, queue and visited set. Explore neighbors under a step limit, then compare with checking every stop. Explain time and space growth by doubling the map. Ask which destination a short search could miss. Return to M04.05, M05.04 and M07.04.

**P22 · How do I tell whether something got better?** After P02, P06 and P07, label correct, missed and unwanted results for five queries. Build a confusion table, choose denominators for precision and recall and explain a zero denominator. Separate task, trial and group, median and tail latency, spread and uncertainty. Compare paired changes and a shifted mix of easy and hard tasks. Ask which conclusion needs more observations. Return to the measurement tasks in M01.05, M03.08, M05.05 and M12.02.

## Worked page for P10

**Opening question.** You bought three apples at ₹1 each and four oranges at ₹2 each. What should be on the receipt? Give the reader a chance to answer before displaying the arithmetic.

| Item | Quantity | Price each | Cost |
|---|---:|---:|---:|
| Apples | 3 | ₹1 | ₹3 |
| Oranges | 4 | ₹2 | ₹8 |
| Total | | | ₹11 |

**Explain the action.** Multiply each quantity by its own price. Add the two costs. Put the quantities in one ordered list `[3, 4]` and the prices in another `[1, 2]`. The first position in both lists means apples. This is why we can match the positions. The operation is called a *dot product*.

**Introduce the notation.** Write `[3, 4] · [1, 2] = 3 × 1 + 4 × 2 = 11`. Read the centered dot aloud. Only now introduce `a · b = Σᵢ aᵢ bᵢ`. Read it as “for every position, multiply the two entries at that position and add the products.” Explain the index, where it begins and ends, and the equal-length requirement.

**Make a prediction.** Raise the orange price to ₹3. Reveal ₹15 and show the extra ₹4 coming from four oranges. Swap just one list’s labels. The arithmetic still runs but now prices are attached to the wrong fruit. Remove one price and show why the calculation should stop.

**Connect to code.** Show the two multiplications literally, then a loop with a running total of 0, 3 and 11. Explain each line and the error on mismatched lengths. Only after that show a compact Python equivalent using `zip(..., strict=True)`. Verify both ordinary and missing-price cases. Explain how ordinary `zip` can silently shorten the calculation.

**Change the meaning of the example.** A receipt measures cost. To discuss direction, switch to two arrows with the same kinds of coordinates. Draw `[1, 0]`, `[2, 0]` and `[0, 1]`. Compare the first arrow with both others. The raw dot products are 2 and 0. Dividing by the two lengths gives 1 and 0. Scaling the second arrow changes the raw product while preserving its direction. A zero arrow has no direction, so handle it explicitly. A two-axis drawing illustrates the operation, not the actual geometry of a trained model.

**Independent check.** For `[3, 4]` and `[6, 8]`, ask for lengths, dot product and cosine before revealing 5, 10, 50 and 1. Ask how a system can return the wrong result even when every multiplication is correct. Accept swapped feature order or incompatible representations, with an explanation. Continue to P11 or return to the exact paragraph in M04.01.

## Where the old primer goes

Use this map when comparing the new pages against the [original primer](../../src/pages/primer.astro). During the six-unit prototype, include the two-item list and order explanation from P04 directly in P09. Keep it there as a reminder after P04 is published. The prototype must work even when later units are still unavailable.

| Existing material | New location | What the reader should be able to do |
|---|---|---|
| Vectors, matrices and dimensions | P09–11, M01.03, M04.01 | Compute norms, dot products and cosine for three nonzero vectors. Predict matrix output shape, explain an incompatible input and connect it to attention and embedding versions. |
| Probability and uncertainty | P06–08, P22, M12.02 | Compute both-success and at-least-one-success probabilities and identify a shared dependency that invalidates the independent example. |
| Text, bytes and serialization | P13–15, M01.02, M02.02 | Explain why language-specific string lengths, byte counts and token counts differ. Reassemble a message split inside a character. |
| Concurrency, queues and cancellation | P17–18, M02.06, M11.01 | Predict how a bounded queue reacts to overload and why a cancelled call may still have caused a change. |
| Transactions and state | P16–18, M08.04, M09.03–05 | Identify a transaction boundary, compare snapshot and replay, and handle duplicate operations without a silent second effect. |
| Practice set | P05, P10, P14 and P18 | Retain the integer validator, three-vector calculations, valid and invalid JSON requests, and duplicate delivery check. Give each its own worked answer and altered input. |

## Primer release check

- [ ] Map every paragraph and all four exercises from the existing primer to new pages. Keep the original until its replacements and incoming links work.
- [ ] Test P01 → M01.01 without installing Python. Test the path back from a term in M01.03 through P09–11. Test the return from M08.04 through P18.
- [ ] Give a beginner the first unseen example without its answer. Record the first confusing word, the step they skipped and their explanation after trying again. Revise the page where the difficulty began.
- [ ] Check each unit has a genuinely solvable practice task, worked answer, accessible visual alternative, relevant return link and source review. A self-check has no effect on core progress.
- [ ] Finish P01–22 before broad core rewriting. Keep the optional prerequisite pages separate from the 88 required lessons.
