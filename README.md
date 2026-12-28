# Agent Guard Glass

Agent Guard Glass is an open-source security, permission, and sandbox control room for [goose](https://github.com/aaif-goose/goose) and other Agent Client Protocol (ACP) clients.

goose already stores per-tool rules in `permission.yaml`, can ask before a tool runs, and can deny a tool entirely. Those controls are hard to read, easy to loosen without notice, and separate from the OS boundary that decides what an approved process can still touch. This project is a working proof of concept for a clearer operator surface: human-readable permissions, silent-loosening detection, a security timeline, and a sandbox map.

The application is MIT licensed. It is a non-commercial open-source proof of concept.

## Upstream issues

This control room is aimed at the following open goose issues:

| Issue | Problem | Surface in this PoC |
| --- | --- | --- |
| [#12665](https://github.com/aaif-goose/goose/issues/12665) | Permissions are exposed as tool identifiers rather than human actions | Permission matrix with action groups, search, and Allow / Ask / Deny |
| [#14360](https://github.com/aaif-goose/goose/issues/14360) | A valid `permission.yaml` can become looser with no signal | Silent-loosening diff with revert |
| [#14586](https://github.com/aaif-goose/goose/issues/14586) | Prompt-injection decisions disappear after the approval card | Timeline keeps finding ID and user decision |
| [#14613](https://github.com/aaif-goose/goose/issues/14613) | The tool-call scanner currently inspects only shell | Timeline includes fetch, MCP docs, and git diff findings |
| [#14583](https://github.com/aaif-goose/goose/issues/14583) | Failed tool calls are not structured across sessions | Timeline records category and latency |
| [#12412](https://github.com/aaif-goose/goose/issues/12412) | Secrets can leak into history, logs, and model context | Secret-leak interceptions with redacted previews |
| [#12805](https://github.com/aaif-goose/goose/issues/12805) | Permission policy is not an OS sandbox | Boundary map of confined vs exposed surfaces |

## What you can do

- Inspect a live demo workspace immediately, with no setup.
- Change Allow / Ask / Deny per tool and watch the risk posture update.
- Copy or download a goose-compatible `permission.yaml`.
- Compare a baseline policy with the live matrix, including edits made in the UI.
- Revert a single escalation or every detected loosening.
- Filter security events by type, severity, and session, then inspect raw JSON.
- Toggle a simulated Strict Sandbox Mode and watch confined vs exposed nodes move.
- Load a real local `permission.yaml`, optional baseline YAML, and optional session JSON. Parsing happens entirely in the browser.

## Architecture

The app is a Next.js App Router project. All policy logic runs client-side.

- `lib/permission.ts` parses and serializes goose `permission.yaml` with `js-yaml`. Effective level follows goose precedence: `never_allow`, then `always_allow`, then `ask_before`.
- `lib/catalog.ts` maps identifiers such as `developer__shell` and `filesystem__delete_file` into Filesystem & Delete, Shell & Subprocess, Network & HTTP, External Actions, and Secrets & Environment.
- `lib/diff.ts` detects escalations, including `never_allow → ask_before`, `ask_before → always_allow`, dropped deny rules, and newly unrestricted high-risk tools.
- `lib/sample.ts` ships a realistic payments-api workspace so reviewers can explore every view on first load.
- Views live under `components/views/` and share one in-browser store.

No permission file, session log, or credential is sent to a server.

## Local run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm start
```

Sample files for import live in `public/samples/`.

## Deploy on Vercel

Connect this GitHub repository to your own Vercel project. The default Next.js build (`npm run build`) is sufficient. No environment variables are required.

## License

MIT. See [LICENSE](LICENSE).
