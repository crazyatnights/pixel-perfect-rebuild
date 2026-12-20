# Architecture
- Keep home-screen installation manifest-only, with no app-shell service worker, because offline support is not requested.
- Keep installation UI in a standalone JavaScript module mounted globally so it is available throughout the app.
- The running interface uses plain HTML templates, CSS and JavaScript modules; keep application behavior free of React and TypeScript.

- Keep app entry points browser-native: link CSS in HTML, resolve media with URL, and load the local PDF library in HTML; Vite remains only for Lovable preview and publishing.
- Generate the direct-file classic script with scripts/build-standalone.js from the same source modules; file URLs block module imports, so never maintain a separate application implementation.
