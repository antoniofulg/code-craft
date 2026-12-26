# Checks that distinguish correct behavior from a plausible bug

Use when a check passes but it is unclear whether it would catch the regression, when an input matrix is growing, or when a test passes alone and fails beside its neighbors.

## Pick the witness and the oracle

Name one plausible wrong result and the smallest reachable input that separates it from the contract. Assert what the caller receives or can read afterward. A return status alone misses a partial write; a spy on an internal call misses a wrong result. Observe at the cheapest boundary that can distinguish the two: a pure call for value rules, a real test database for persisted effects.

Derive expected values from the specification, hand-worked examples, or a simpler independent model. If the expected value calls the production helper or repeats its decision logic, a shared bug can pass both sides. Enumerate small domains directly: empty inputs, exact boundaries and their neighbors, and distinct values in both orders where ordering matters. State the bounds; exhaustive within a small domain says nothing about inputs outside it.

Use an existing property runner when combinations or sequences outrun a useful table and there is a contract-level law. Generate reachable cases by construction, bound input size and runs, and keep clock and I/O out of pure laws. Anchor relational laws with a concrete expected result: a partition that always takes nothing can still conserve all items. With [fast-check](https://fast-check.dev/docs/api/interfaces/Parameters/), retain the seed and replay path plus the shrunk input; a sampled run does not cover the full domain.

## Check that the witness fails for the right reason

For a questionable assertion, the useful mutation is one believable decision fault in isolation. Compare the unchanged control with the same check against the fault. Count the intended assertion failing; a compile error or harness timeout does not prove the behavior was checked. For a survivor, first check that the selected test and input reached the changed decision, then ask whether any reachable input changes the observable result. For example, `n > length` and `n >= length` are equivalent if the branch only clamps `n` to `length`: at equality both return the same value. [Stryker's report states](https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/) distinguish missing coverage from an executed survivor.

**Bad:** Taking one item from `[A, B]` returns one item. Taking from the tail passes.

**Good:** Taking one returns `[A]` and leaves `[B]`. The FIFO control passes; the tail-first fault returns `[B]` and leaves `[A]`, failing the value assertion.

## Separate wrong behavior from leaked state

[Bun](https://bun.com/docs/test) shares process state by default. Compare the affected file alone with it and the suspected neighbor under the same preload; `--randomize` and `--seed` probe and replay order dependence on versions that support them. A passing isolated run cannot rule out leakage. Own mutable fixtures per test, restore env and spies, and await or stop background work before cleanup. `mock.restore()` does not undo `mock.module()` overrides.

[Elixir's Ecto SQL Sandbox](https://ecto-sql.hexdocs.pm/Ecto.Adapters.SQL.Sandbox.html) makes transaction ownership explicit: a worker needs access before its first query and must finish before owner teardown. Shared mode trades away concurrency, and rollback does not prove commit-time behavior. On Bun, trace the real fixture and connection lifetime; a fresh JS object or a separate process does not isolate an external database.
