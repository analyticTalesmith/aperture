---
name: mvp
description: Runs a minimum viable product (MVP) experiment that answers "should we?" and ends in persevere, pivot or stop. Hypothesis and what counts as a no come first. For "can we?", use spike.
argument-hint: "[the idea]"
disable-model-invocation: true
---

# MVP

Idea: $ARGUMENTS

## What it's for

An MVP (minimum viable product) answers "should we?": whether real users get enough value from the idea to justify building it properly. It ends in a decision to persevere, pivot or stop (standard 10 in [the standards](../../reference/standards.md), Spikes, prototypes and MVPs answer questions). For "can we?", a technical unknown, use `/aperture:spike`.

**Failure looks like:** building a full structure before learning anything; an MVP with no stated expectation, so any result "validates" it; solving a problem no real user has (standard 9); MVP code quietly becoming the product; a stopped idea revived without new evidence.

**Success looks like:** the hypothesis, the evidence that would count as a no and the decision rule are written before the run; the smallest thing that tests value gets built; the result and the decision are recorded; the MVP's design stays with it until the decision is made.

## Stages

### 1. Understand the bet

*Goal:* know who this is for, what problem it solves for them, and why it might not.
*Thinking:* first principles on value: strip away the proposed solution to the user's problem. Divergent: list the riskiest assumptions (desirability, usability, feasibility, viability); converge on the one that would sink the idea.
*Figure out:* the riskiest assumption, and whether a spike should settle a technical one first.

### 2. Write the hypothesis, the no, and the decision rule

*Goal:* make the result able to disagree with us, and decide in advance what each outcome means.
*Thinking:* inversion: what would we see if nobody wants this? Name it measurably, with a threshold where possible.
*Figure out:* the hypothesis; the evidence that counts as a no; what persevere, pivot and stop each look like. Record them before building. If the user can't state a no, help them find one before going on.

### 3. Find the smallest test

*Goal:* the least that can produce real evidence of value.
*Thinking:* divergent options, from conversation and a mock-up to a hand-run service to a thin working slice; converge on the cheapest that yields the evidence. Walking skeleton only if the risk is in how parts connect.
*Figure out:* what's built, what's faked, who tries it and how we'll observe, and what must still hold even in an MVP: the floor (standard 18), real user data handled safely ([its duties](../../reference/systems.md)), and honest labels on what's unverified.
*Branches:* if the smallest test needs real data, money or security, treat that part as high risk (standard 17) and stop for the user's approval.

### 4. Run and read the result

*Goal:* know what happened, not what we hoped.
*Thinking:* compare to the written no; look for second-order effects and for evidence that cuts against us.
*Figure out:* the result against the criteria, what wasn't learned, and how much to trust it.

### 5. Decide: persevere, pivot or stop

*Goal:* a decision, recorded, with its reason and what would reverse it.
*Thinking:* convergent: apply the pre-written rule, then check it against anything new. This is a one-way door for the investment, so the user decides; you recommend with reasons.
*Figure out:* **persevere** gives cards to build properly; **pivot** names what changes and a new hypothesis; **stop** archives the idea with its reason so it isn't proposed again. Move findings into living docs once settled; the MVP code does not enter the product until the user decides its fate.

## Defaults when the project has none

A short note with hypothesis, no-criteria, decision rule, result and decision, stored with the work, and a decision record for the outcome. Build it isolated from the product: in scratch space or an uncommitted working tree, or on a branch or worktree when it's long-running, parallel or shared. Say where it is.

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.
