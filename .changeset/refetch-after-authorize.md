---
'@sveltejs/vite-devtools-svelte': patch
---

Panels that failed to load while the browser was not yet authorized now load as soon as the one-time code is accepted, instead of staying on "Dev server not reachable" until Retry.
