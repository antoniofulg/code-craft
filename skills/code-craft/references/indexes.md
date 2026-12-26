# Which workload or invariant pays for this index?

Use for a schema inventory, a missing or redundant index claim, or a plan regression. Start with an operation and its required result. For a catalog-wide pass, group candidates by table and identify a reader or writer before recommending action. Stay within the host's read and migration permissions.

## Establish what exists

Separate the ORM declaration, ordered migration history, catalog rebuilt in a disposable database and any authorized deployed observation. Record engine/version, revision, schema and evidence window. An empty replay proves definitions, not use. Keep identifiers and aggregate measurements; omit customer rows and sensitive binds.

- Map column types, nullability, defaults, generated values, collation, partition keys, constraints and dependencies. Check triggers and hand-written migrations before calling a difference drift. Note unvalidated constraints and invalid or unfinished indexes separately.
- Compare definitions, not names: table and partition, access method, ordered key expressions, operator classes, collation, direction and null placement, included columns, predicate, uniqueness and null semantics. Check primary, unique, exclusion, foreign-key and replica identity dependencies. An index used to enforce a rule cannot be replaced by a faster non-unique lookup.
- PostgreSQL: inspect `pg_index`, `pg_class`, `pg_constraint`, `pg_attribute`, `pg_depend` and `pg_get_indexdef`. Check referencing columns separately: a foreign key does not create its child-side index automatically. Flag missing leading equality keys for review of joins and parent updates/deletes, not as automatic defects. An equivalent equality search may use a different key order.

## Test a candidate against its alternatives

1. Trace real predicates, joins, sort, cursor, selected columns and write frequency. Distinguish [excess rows and calls](reads.md) from an expensive access path. Check type casts, functions, selective versus common values, statistics and whether a prepared plan can prove a partial predicate. A sequential scan can be appropriate.
2. **Missing or mismatched:** compare the existing plan with a query using available keys before proposing another index. A unique `(business, arena)` for non-null arenas protects scoped identity. An arena-only lookup with a separate legacy null branch has different needs. Can the caller also supply the business without changing results? Verify both branches, ties and misses. Never narrow the scope merely to get an index scan.
3. **Overlapping:** distinguish identical definitions from prefixes. A narrow index may be cheaper to scan; a longer one may cover the sort or payload. Include rare jobs, replicas, constraint checks, recent resets and a full business cycle when interpreting `pg_stat_user_indexes`. Zero scans alone do not justify removal. Account for index size, write amplification and maintenance.
4. **Evidence:** compare equivalent results at two bounded cardinalities and representative skew. Start with `EXPLAIN`; use `EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)` only on safe reads in an authorized disposable fixture. Compare calls, rows, loops, filter losses, sorts and buffers. For an authorized experiment isolate one change at a time; check both readers and writes. Do not translate fixture timings into production savings.

Report **operation → catalog fact → plan evidence → counterexample → keep, adjust, add candidate, retirement candidate or unknown**. For a proposed migration identify lock and disk exposure, build failure recovery, compatibility with rolling writers and how to restore the previous guarantee. Index construction or removal is a separate approved change. A read-only audit never performs DDL against a shared environment.

Sources: PostgreSQL [index catalog](https://www.postgresql.org/docs/current/catalog-pg-index.html), [multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html), [partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html), [usage statistics](https://www.postgresql.org/docs/current/monitoring-stats.html), [constraints](https://www.postgresql.org/docs/current/ddl-constraints.html).
