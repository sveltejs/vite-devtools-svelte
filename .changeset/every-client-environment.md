---
'@sveltejs/vite-devtools-svelte': patch
---

The DevTools now collect from every Vite environment whose consumer is `client`, not only the browser's `client` environment, so apps that run in a custom client environment with their own hot channel show up in the panels and the MCP endpoint.
