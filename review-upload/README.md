# Review upload evidence

This directory intentionally contains **no raw backups, browser/session exports, full request logs, or unredacted performance dumps**.

Those files were removed from the current public tree because raw exports can contain private browsing/session state, checkout URLs, identifiers, request metadata, and other data that is not required for maintaining the extension.

## Retained evidence

Use the curated, non-sensitive summaries in:

- `docs/repository-audit-2026-12-17.md`
- `docs/improvement-roadmap.md`
- `docs/ai-progress-log.md`

These records preserve the engineering conclusions, issue classifications, test outcomes, and performance questions without publishing raw session material.

## Handling future diagnostic exports

Before adding diagnostics to this public repository:

1. Keep the original export in a private, access-controlled location outside this repository.
2. Produce a minimal, redacted derivative containing only fields required to reproduce or explain a defect.
3. Remove checkout/cart URLs, cookies, authorization headers, tokens, customer or account identifiers, session IDs, and unrelated browser state.
4. Check both the file contents and filenames for personal or operationally sensitive information.
5. Prefer aggregate timings and event codes over full request/response bodies.
6. Never add full backups or raw browser exports to this directory.

Removing files from the current tree does not erase copies in existing Git history, forks, clones, caches, or previously downloaded artifacts. Historical cleanup and invalidation of any exposed live session URL are tracked separately in the security audit.
