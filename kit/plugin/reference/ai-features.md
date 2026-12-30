# Building features that use a model

Defaults for a product that calls a language model, retrieves for one, or lets an agent act. This is about the software being built, not about how Claude works. Two things set such features apart: the same input can give different output, and text the model reads can try to steer it. Model names, prices and limits change quickly, so check the provider's current documentation instead of relying on memory.

## Does it need a model, and which kind of help?

- **Plain code first.** If a rule, a query or a form can do it, that's cheaper, testable and the same every time. Keep the model for language and judgment, and let code do the arithmetic, the permissions and the state changes.
- **Match the fix to the failure,** and add it only when measured results fall short. Start with a better prompt and examples. Add retrieval when it lacks facts, and fine-tuning when it lacks a consistent behavior or a small model must do the job. Fine-tuning is a poor way to add facts that change.
- **A fixed workflow before an agent.** If the steps are known, code runs them and calls the model where needed. Use an agent when the path can't be known in advance.
- **The smallest model that passes the evals.** Route simple requests to a small or local model and hard ones to a larger one once the numbers justify it. Running locally trades quality and upkeep for privacy, offline use and no cost per token.

## Design

- **Put the provider behind one interface,** so models can be swapped, compared and faked in tests. Prompts, model versions and settings live in version control: changing one is a code change and runs the evals.
- **Give the model's output a shape and check it** like any outside input. Decide what happens when it's invalid, refused, cut off, slow or unavailable.
- **Bound every loop:** steps, time, tokens and money, with a clear end when a limit is reached.
- **Retrieval obeys permissions.** Apply this user's current permissions in the search, or at the latest before any passage reaches the model, never by filtering the answer. Keep each passage's source so the answer can cite it, and remove passages when their source is deleted.
- **Caches of answers** are scoped to the user or tenant, and dropped when the prompt, model or source changes. A cache that matches similar questions can return a confident answer to a different one.
- **In the interface:** stream long answers, allow stop and retry, show sources, say that it's AI, and make correcting it easy.

## Safety

A prompt is guidance, not a security boundary. Whatever must never happen is stopped by code.

- **Everything the model reads may carry instructions:** user text, web pages, files, emails, tool results. Assume some injection gets through and limit what it can then do.
- **Watch the dangerous mix:** private data, untrusted content and a way to send data out (a link or remote image the interface loads counts). An agent with all three can be made to leak. Remove one, or put a person in between.
- **Tools get the user's own permissions, never more,** checked in the tool's code on every call. Keep them narrow. Anything costly, public or hard to undo waits for a person who sees exactly what will happen.
- **Before the model:** remove secrets and personal data it doesn't need, limit size and rate, and turn away what's outside the product's purpose.
- **After the model:** check that claims rest on the sources given, treat output as untrusted wherever it's displayed or run (HTML, SQL, a shell), and filter for the harms this audience could meet.
- **High-stakes topics** (health, law, money, safety, someone in crisis) need more: grounded answers with sources, plain limits, and a route to a qualified person. Settle that behavior with the user before building.

The OWASP Top 10 for large language model applications is a good checklist for abuse cases on the card.

## Proving it works

Ordinary tests cover the code around the model, with the model faked. What the model does is measured with evals:

1. **Define success and failure first,** for this feature, with real examples of each (standard 16).
2. **Start small:** a few dozen real or realistic cases, covering the usual, the awkward, the out-of-scope and the hostile. Every production failure becomes a case, with personal data removed. Keep some aside that prompts are never tuned on.
3. **Grade as cheaply as will hold:** code for what's exact (valid shape, right tool, right value), then a model as judge with a narrow rubric, checked against people's labels before it's trusted.
4. **Score the parts apart.** For retrieval, whether the right passages were found and whether the answer stuck to them. For an agent, the final result, the tools it chose and what it cost.
5. **Repeat runs and report the spread.** One pass proves little. Repeats show how much the results vary by chance; only more cases narrow the uncertainty about quality, and a small set shows only large differences.
6. **Gate by cost:** exact checks and a small set on every prompt or model change, the full and adversarial sets before release.

## Running it

- **Trace each request:** prompt version, model, passages retrieved, tool calls, tokens, cost, time, and which safety check fired. Traces hold what people typed, so they get the same privacy care as any personal data.
- **Watch for drift** in quality, refusals, latency and cost per task. A provider's update can change behavior with no change of yours, so pin versions where possible.
- **Learn from use:** ratings, retries and edits show where it fails. Score a sample of live traffic if privacy allows.
- **Release changes gradually:** try a new prompt or model on a few users first, or in shadow with its actions turned off, with a quick way back.
