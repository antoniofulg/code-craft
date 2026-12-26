# Which work makes the operation slower?

Use when an interaction, request, or job misses a latency or resource budget, a change claims a speedup, or instrumentation may be contributing to the cost.

## Attribute the delay before optimizing

Name the start and observable end (click to usable results, request to complete body, enqueue to committed result). Identify the affected cohort, workload and budget. Follow one slow operation across boundaries using a correlation ID and elapsed durations from each process's monotonic clock. Separate queueing, execution, network wait and client work. Find the chain the endpoint actually waits for: overlapping spans cannot be added, and the longest span may finish off that chain.

- **Browser:** Align the Chrome Performance Network, Interactions and Main tracks. Check when bytes finish arriving versus when script, layout or paint delays the result. Use Bottom-up self time to find expensive work within that interval. A recording diagnoses that run; throttling approximates a constraint, not an actual user's device.
- **Runtime:** In Node.js, pair a CPU profile with `perf_hooks` timings around the suspected wait and `monitorEventLoopDelay()` for scheduling pressure. A CPU profile explains where execution was sampled, not where a request spent all its elapsed time. Event-loop delay is a shared signal, not a per-request diagnosis.

## Compare equivalent work

Verify the running build and match runtime mode, fixture size and shape, concurrency or arrival schedule, dependency behavior, device/network settings and telemetry. Check equivalent outputs and failure behavior; work moved outside the timer still counts if the user waits for it. Measure cold and warmed paths separately. Alternate baseline and candidate in repeated bounded batches to expose drift; collect ordinary timings separately from heavy profiling. Record units, counts, median, spread and errors/timeouts. For rate-driven traffic, check actual starts and completions: a driver that waits for each reply before sending more can hide queueing during stalls.

Treat p95 as a threshold for a named population and window. With 20 observations only about one lies above it; a short run cannot establish a stable tail. Changes in route mix, dropped timeouts or selective trace sampling can move p95 without improving any comparable request. Recompute it from pooled observations or compatible histogram counts, not averaged shard or batch percentiles. Coarse buckets limit precision. Report a noisy or under-sampled result as inconclusive.

## Isolate telemetry's own cost

Hold the operation and ordinary telemetry fixed; compare with and without one suspect handler, attribute, or exporter setting in isolation. Measure time and allocations on the request path separately from exporter CPU, queue depth and memory through the expected drain window. Vary synthetic label values at a fixed event rate to distinguish series growth from volume. Check sent, failed and dropped counts against what the receiver observed; an empty queue could mean data was discarded.

**Synthetic comparison.** Weak: declare a results view faster from one profiled click because the API span shortened. Counterexample: the request was already complete before label formatting blocked paint. Strong: keep the same rendered rows, response bytes and telemetry; remove duplicate client formatting. Expected proof: the formatting interval shrinks in the trace and repeated ordinary click-to-visible timings improve, while network timings stay within baseline spread.

[Chrome Performance reference](https://developer.chrome.com/docs/devtools/performance/reference) · [Node.js performance hooks](https://nodejs.org/api/perf_hooks.html) · [Prometheus histograms and summaries](https://prometheus.io/docs/practices/histograms/) · [OpenTelemetry Collector performance](https://opentelemetry.io/docs/collector/performance/)
