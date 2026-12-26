# Code Craft

Two small agent skills for following one engineering decision from input to observable result. Framework skills explain an API. Code Craft helps decide which behavior to preserve and what evidence would prove it. Examples include TypeScript, Bun, PostgreSQL, Drizzle, React and TanStack; the method does not require those dependencies.

## Install

Install both folders in the same project. Only the two entry points and their Markdown references are needed. No hooks, runtime packages or agent launchers.

```sh
npx skills add antoniofulg/code-craft -p --skill code-craft code-audit
```

Choose the agents used by the project. Keep the generated lockfile. To check the installed versions, run `npx skills check -p code-craft code-audit`. Review upstream changes before updating. For manual installs copy both directories under `skills/` side by side into the host's skill directory.

## Pick one entry point

- [code-craft](skills/code-craft/SKILL.md) — implement or review a bounded change. Example: “Review the export worker. A client can cancel while an upload is still draining. What owns each concurrency slot?” Start with the runtime reference, not every subsystem.
- [code-audit](skills/code-audit/SKILL.md) — read-only diagnosis. Example: “Trace how a retry can affect a receipt, from the initial intent to delivery. Separate observed failures, protections and missing evidence. No edits.” For a wider campaign, inventory outcomes before splitting the work.

A formatter change, a CSS-only adjustment or a syntax question needs neither skill. Keep framework API details with the installed version's documentation. When present, Ponytail owns simplicity, Workflow Toolkit owns project gates, Product Craft owns product and experience decisions, and the project's defensive guidance owns security requirements. No companion package is required.

## Other entry points by problem

- [Domain boundaries](skills/code-craft/references/boundaries.md): “The web app uses TanStack Start. Mobile needs the same cancellation rule. Which code should move before we split the API?”
- [Catalog and indexes](skills/code-craft/references/indexes.md): “Review our migrations and the query behind the admin list. Which indexes enforce a rule, which help this read, and which need more evidence?”

## Check a release

Run `bun --no-env-file scripts/check.ts` from this repository to validate both installable directories, frontmatter, routing and local links. Run it with a second argument naming the installed skills directory to compare a consumer copy byte for byte. This checks packaging, not model behavior. Use [the blind review cases](evals/README.md) to assess decisions.

## Lineage

Original English procedures. [Gabriel Packer's skills](https://github.com/gkpacker/skills/tree/3085772a6a12e4dbc77be0cada93de330f64f6f7/skills) informed the comparison of audits, domain ownership and reduction of findings by cause. See [source notes](NOTICE.md) for attribution. Each technical reference links to its own sources.
