# Who owns this decision?

**Use when** web, API, jobs, imports, or queries appear to answer the same business question, or a proposed abstraction would make two modules share a rule.

## Establish whether the decision is the same

1. **Name the decision and its facts.** Write the question in product terms, including whose state it concerns, which facts are authoritative, and when they apply. Ask: if this rule changed tomorrow, which callers would be wrong if they kept today's answer? Ground that judgment in the product contract; the oldest implementation and the one with the most callers are both fallible.
2. **Trace each path to its outcome.** Start at the public entry point, follow defaults and conversions through the decision to the result and any durable effect. Include previews and queued execution where relevant. Compare equivalent reachable requests with the same starting state and effective time. Find the first place they differ: apparent rule drift can start with a stale snapshot, a different clock, or an adapter default. If the paths are meant to agree but no common case has been traced, mark drift unproven.
3. **Put the decision behind the owner's operation.** Callers supply intent and facts the owner cannot obtain; they should not have to sequence `canCancel`, `setStatus`, and `publish` themselves. State required inputs, freshness, refusal reasons, and effects. Adapters translate requests and responses and retain their boundary checks. Source dependencies point toward the capability: the owner need not know HTTP fields, job envelopes, or another context's storage model. A runtime call out to an adapter does not require a source dependency on that adapter; see [Cockburn's ports and adapters](https://alistair.cockburn.us/hexagonal-architecture).

## When sharing would make things worse

A library's room booking and equipment loan can both have a 24-hour cutoff while answering different questions. If rooms need more staffing notice next month, loan rules should not change. Keep separate rules rather than add a caller flag to a generic helper. Across independently released contexts, consume the owning capability or its published result through a contract when the decision really is shared; translate it into local terms rather than importing internal models. See [Fowler on bounded contexts](https://martinfowler.com/bliki/BoundedContext.html). A browser preview or a database integrity constraint can serve a different purpose from the authoritative command; a similar check alone does not make it redundant.

## Targeted probes

- **TypeScript on Node:** Follow the route and worker imports through re-exports to the implementation. Compare with the package's [`exports`](https://nodejs.org/api/packages.html#main-entry-point-export). That map identifies package entry points, not all consumers; workspace aliases and direct file imports can bypass it.
- **Elixir:** [`mix xref trace FILE`](https://mix.hexdocs.pm/Mix.Tasks.Xref.html) lists compiler-visible dependencies of a specific file. For umbrella siblings, use `--include-siblings` from the child app. Inspect worker registration and dispatch separately; the trace does not establish what jobs actually execute.

## Observable proof: room cancellation

**Bad:** The web path rejects cancellation at the cutoff (`now < cutoff`); a queued worker accepts it (`now <= cutoff`). Policy uses execution time, so a job queued earlier gets no exception.

**Good:** Both paths invoke the room booking operation. With independent copies of the same pending booking and a fixed clock at the cutoff, both return the same refusal reason after decoding their transport responses, leave the booking pending, and emit no cancellation event. One tick before, both cancel and each emits one event. This distinguishes matching behavior from merely importing the same helper.
