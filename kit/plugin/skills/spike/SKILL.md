---
name: spike
description: Runs a spike that answers "can we?" before structure is built. States the hypothesis and what counts as a no first. Spike code stays out of the product until the user decides its fate.
argument-hint: "[the question]"
disable-model-invocation: true
---

# Spike

Question: $ARGUMENTS

## What it's for

A spike answers "can we?": a technical or design unknown, resolved cheaply before anything is built around it (standard 10 in [the standards](../../reference/standards.md), Spikes, prototypes and MVPs answer questions; standard 9 says uncertainty is spiked, not ranked down). For "should we?", use `/aperture:mvp`.

**Failure looks like:** throwaway code quietly shipping; an experiment with no stated expectation, so any result "confirms" it; a refuted idea tried again; a spike that grows into the feature.

**Success looks like:** the hypothesis and what would count as a no are written before the run; the result and decision are recorded; spike code stays out of the product until the user decides its fate.

## Stages

### 1. Pin down the question

*Goal:* a question narrow enough that an answer is possible, and worth answering.
*Thinking:* first principles: what decision is waiting on this, and how would the plan change on each answer? If neither answer changes anything, don't spike.
*Figure out:* whether this is "can we?" (continue) or "should we?" (`/aperture:mvp`); whether it was tried before (check records for refuted ideas); what the time or effort budget is.

### 2. Write the hypothesis and the no, before the run

*Goal:* make the result able to disagree with us.
*Thinking:* inversion: what observation would convince us we're wrong? Name it now, concretely and measurably where possible.
*Figure out:* the hypothesis, the evidence for a no, and the evidence for a yes. Record them where the user keeps records. A spike that can't fail isn't a spike.

### 3. Design the smallest test

*Goal:* the cheapest run that can answer the question.
*Thinking:* divergent options (read the docs, a script, a one-file experiment, a thin slice), then converge on the cheapest that can produce a no. A walking skeleton is for risk in how parts connect, not a default.
*Figure out:* where the spike lives: isolated from the product (scratch space, an uncommitted working tree, or its own branch or worktree when it's long-running or parallel), with a note of how to delete it. Nothing in it touches production data, secrets or the main line.
*Branches:* if the smallest test is bigger than the budget, narrow the question or stop and tell the user.

### 4. Run, and read the result honestly

*Goal:* know what happened, not what we hoped.
*Thinking:* compare the result to the written yes and no; watch for moving the goalposts.
*Figure out:* yes, no or inconclusive, with the evidence, and what's unverified. Inconclusive is a real answer; say what a better run would need.

### 5. Decide its fate

*Goal:* the learning is kept, and the code does not leak.
*Thinking:* second-order effects: what does this change in cards, decisions and risks? Is a decision record needed (a one-way door)?
*Figure out:* the recommended fate of the code (discard, keep as reference, or rebuild properly) and the next card or cards. The user decides; until then the code stays out of the product. Record the result and decision; move findings to living docs only once settled.

## Defaults when the project has none

A short note holding the question, hypothesis, no-criteria, result and decision, stored with the work it served. Spike in scratch space or an uncommitted working tree, with no branching or committing, or on a branch or worktree when it's long-running or parallel; say where it is. Remove it once the fate is chosen (standard 19).

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.
