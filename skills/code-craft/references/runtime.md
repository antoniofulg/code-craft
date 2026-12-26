# Can work outlive its capacity or owner?

Use when adding or diagnosing fan-out, streamed I/O, cancellation, or shutdown. Follow one item from admission through the last resource it holds. A caller returning, a promise rejecting, and the underlying work stopping are separate events.

## Trace the work

1. **Admission.** Identify the scarce resource and count active work, waiting inputs, and completed results buffered for delivery separately. A per-request cap of four can still start 80 calls across 20 overlapping requests in one process, before counting replicas. Limit at the scope of the constrained resource. Pull or start work only when there is room; when the wait queue fills, pause intake or define what gets rejected or deferred. If output must preserve input order, bound the reorder window: one slow first item can otherwise leave every later result buffered.
2. **Cancellation.** Give work an owner: a request, a job runner, or a host lifecycle. Where supported, combine applicable caller, deadline, and shutdown signals with `AbortSignal.any()` and pass the resulting signal to operations that can actually stop, such as `fetch`. Check already-aborted signals before admission. `Promise.race()` with a timer changes what the caller observes, not what the losing operation does. A slot stays occupied until its resource is released; a non-abortable operation needs its own bound or remains tracked after the caller leaves. An abort does not undo a remote commit.
3. **Lifetime.** End body consumption or cancel an abandoned body; release manually acquired stream locks and clear owned timers and listeners on every exit. At shutdown, stop admission, drain tracked work within the host's grace period, abort what remains, and close shared dependencies after their users stop or are forcibly terminated. Verify how unfinished durable work resumes if cleanup never runs, especially after commit but before acknowledgment.

## Probes that distinguish the failure

- **Web Streams:** Pass an unlocked `WritableStream` to `source.pipeTo(destination, { signal })`. Have the underlying sink's `write(chunk, controller)` callback return a test-controlled promise and count upstream pulls. Do not acquire a separate writer: that locks the destination. The pipe propagates pressure and normally cancels the source and aborts the sink on abort. A high-water mark does not cap a push source that ignores it. Measure queued bytes when chunks vary in size. Release the gated write to observe pipe teardown; the signal alone need not interrupt that write.
- **Runtime adapter:** Read the deployed entry point and pinned runtime before selecting a probe. A Bun install or test script is not deployment evidence. On a Bun server, probe `server.stop()` with a private in-flight request; `stop(true)` is the force-close path. Connection counts and server stop do not prove detached jobs or downstream operations have ended; observe those separately. On a managed runtime, check the host's actual lifecycle contract instead.

## Synthetic check

**Bad:** A paged export starts every fetch with `Promise.all`, then races the aggregate against a deadline. **Good:** The same export starts at most three transfers, waits for sink capacity before pulling more, and passes an abort signal through fetching and piping. Gate the first sink write, then cancel: expect no starts after cancellation, a peak of three active transfers or fewer, a bounded queued-byte count, and no open bodies once teardown settles. `Promise.all` itself is fine for two fixed, independently budgeted reads whose owner handles both lifetimes.

[Elixir task limits and ordering](https://elixir.hexdocs.pm/Task.html#async_stream/5) · [DOM abort integration](https://dom.spec.whatwg.org/#abortcontroller-api-integration) · [Streams backpressure](https://streams.spec.whatwg.org/#pipe-chains) · [Bun shutdown](https://bun.com/docs/runtime/http/server#server-stop)
