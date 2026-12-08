# itue301-exam-d25it134-A
AWDF End Sem Practical


## Task 2 – Lazy Loading Performance Evidence

Measured using `npm run build` (`vite build` v8.4.2) in `frontend/`:

| Build Mode | Main JS Bundle | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before Lazy Loading (static import) | `dist/assets/index-C7P60i12.js` — `266.11 kB` (`gzip: 84.29 kB`) | None (bundled in main JS) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `dist/assets/index-Dut8goxL.js` — `267.79 kB` (`gzip: 84.94 kB`) | `dist/assets/AgentPanel-DWLh67n9.js` — `0.28 kB` (`gzip: 0.22 kB`) |

- `AgentPanel` is split into its own chunk (`AgentPanel-DWLh67n9.js`) and is only fetched on demand when an `agent` user navigates to `/agent`, showing `"Loading agent tools..."` via `Suspense` while loading.
