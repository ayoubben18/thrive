# Web app is a Vite React SPA, not Next.js

The web app (`apps/web`) is a plain **React + Vite SPA** that talks to the Elysia API over
HTTP via Eden Treaty — exactly like mobile does. Mobile is the product's primary surface;
web is a secondary client, so it gets the lightest setup that shares the mobile mental model
rather than Next.js's SSR machinery.

## Consequences

No SSR/SEO and no server-rendered routes today. If a marketing site or server rendering is
needed later, add it as a separate app (`apps/web-ssr` or similar) rather than converting
this SPA — the SPA stays the app-shell client.
