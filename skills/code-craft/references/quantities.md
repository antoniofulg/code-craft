# Preserve money units and calendar boundaries

Use when an amount changes across an API, calculation, database, or display, or when a report, export, or job disagrees about which events belong to a period. Identify the contract before changing the representation. A library default describes what the code does; it does not establish what the result should be.

## Money: where does the value change?

1. Trace one amount from its source through arithmetic, storage, and a consumer. Record the currency, major or minor unit, scale, and sign at each handoff. For rates, distinguish a fraction from percentage points or basis points. Derive minor-unit scale from the relevant currency and interface contract rather than assuming two decimals. A currency conversion also needs a source and target currency, rate direction, and the rate's effective date when that matters to the contract.
2. Keep arithmetic in bounded integers when the unit is fixed and the operations preserve it, or use exact decimals with enough precision. Identify the stage, increment, and tie rule for each required rounding step. A per-item round and a total round are different operations even with the same mode. If the existing contract doesn't settle the choice, show the competing results rather than choosing for it.
3. Probe the actual handoff. In JavaScript check the safe integer range of minor-unit inputs **and intermediate results**. `Number.isSafeInteger` cannot recover digits lost before the check: compare against exact source values before converting driver strings or JSON fields. In PostgreSQL, cast a signed halfway value to the declared `numeric(p,s)`; scale coercion rounds ties away from zero. Compare the value and currency at the consuming boundary, not just the formatted string.

**Worked pair — rounding stage.** A synthetic contract says to sum two exact USD inputs of `0.005` and then round the total to cents, ties to even. **Good:** `0.005 + 0.005 = 0.010`; the output is `1` USD minor unit. **Bad:** round each input first; both become `0.00`, and the output is `0` USD minor units.

## Calendar: which instants belong?

Distinguish an event instant, a civil date, and an elapsed duration. For a civil period, identify the governing named zone, calendar, anchor or cutoff, and endpoint convention. Compute both bounds as civil boundaries, then resolve each to an instant. For an adjacent half-open partition, query `event_at >= start AND event_at < end`; one window's end is the next window's start. For relative windows, pass the same `as_of` or resolved bounds to every consumer.

With Temporal, compare the next local day's start with the start instant plus 24 hours. For a scheduled wall time, inspect the gap/fold disambiguation; the default may shift a nonexistent time or silently choose one occurrence. In PostgreSQL, check bound parameter types: comparing a naive timestamp to `timestamptz` can use the session zone. These probes expose conversion behavior, not the correct cutoff. A fixed 24 hours is correct for an elapsed-duration contract; UTC is correct for an explicitly UTC day.

**Worked pair — spring transition.** For the local day `2024-03-10` in `America/Los_Angeles`, **good** bounds are `[2024-03-10T08:00:00Z, 2024-03-11T07:00:00Z)`, exactly 23 hours. The start is included; the end belongs only to March 11. **Bad:** add 24 hours to the start, obtaining `2024-03-11T08:00:00Z` and incorrectly including an event exactly at `07:00:00Z`.

Sources: [JavaScript safe integers](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger), [PostgreSQL numeric types](https://www.postgresql.org/docs/current/datatype-numeric.html), [Temporal zoned date-times](https://tc39.es/proposal-temporal/docs/zoneddatetime.html), [PostgreSQL date/time semantics](https://www.postgresql.org/docs/current/functions-datetime.html).
