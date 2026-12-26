# Which decision must outlive this adapter?

Use for strategic DDD, a modular monolith, ports and adapters, a new client or an API split. Start with one command and its next reader. A second screen alone does not justify a second service.

## Map one change

1. Name the actor, command, facts it may change and the promise that must survive failure. Include other writers: imports, workers, webhooks and older clients. Trace who makes the decision today. If two callers disagree about which rule applies, start with [ownership](ownership.md).
2. Draw a bounded context where the language, authority or consistency guarantee changes. A carrier's delivery scan and a buyer's acceptance can be different facts. Record who publishes which fact, who translates it, and what the receiver does with a late, missing or repeated update. Test that a carrier scan alone cannot accept the order.
3. Keep the smallest workable boundary. Start with an in-process module and a public operation. A shape-only edit needs no aggregate. Use a value object when a rule travels with a value; group state in an aggregate when a transition must protect it together. Keep cross-row protections at the [durable decision](persistence.md). Do not split an atomic write across services without an explicit replacement guarantee.

## Choose the dependency direction

An inbound adapter translates the transport into intent, resolves the caller's authority and maps the outcome. The application coordinates the transaction, loads current facts and calls the domain. The domain decides the transition without importing the router, ORM, provider SDK or public DTO. Define an outbound port in the consuming module when an external detail must be replaceable. Ask for a capability such as `claimSlot`, including conflict semantics, rather than mirroring a database client. Wire concrete adapters at the application entry point.

Before adding a layer, name the change it isolates and the proof it makes possible. A module import rule and one pure function may suffice. Prefer a query projection for a read-only list over rebuilding every aggregate. Respect the host's existing architecture and tactical modeling rules.

## Extract without duplicating authority

**Example:** a TanStack Start server function cancels a booking. An older mobile app needs HTTP and may retry after losing its connection.

- First move the decision behind one server-side use case. Keep the web function thin. A versioned HTTP route can call the same operation in the same deployment. Share a wire schema or generated client when useful, not a database row or a server bundle. Derive the fee and cutoff from authoritative facts, not from a device clock or a submitted total.
- Specify required fields, units, omitted versus null values, error codes, operation identity and supported client versions. Keep an old client fixture. Distinguish a stale command from a retry of an already committed intent; a different occurrence is a new intent. See [delivery](delivery.md) for ambiguous results.
- Split deployment only for a concrete constraint such as independent releases, capacity or failure isolation. Identify the single writer during cutover, the compatible reader deployed first, and the rollback path for data already written. Compare safe reads, not duplicate live commands. Retire the old wire shape only under the project's compatibility policy.

**Proof:** run the same cutoff and neighboring instant through both adapters. Compare refusals, persisted changes and the reread from the other client. Lose the first response, replay its operation ID, then submit a distinct intent. A pure test proves the rule, not transport compatibility or atomicity. Report any unobserved version or failure order.

Sources: [Hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture/), [Bounded context](https://martinfowler.com/bliki/BoundedContext.html), [API compatibility](https://google.aip.dev/180).
