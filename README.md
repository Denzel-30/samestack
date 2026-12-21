# SameStack — website

Marketing site for SameStack, a workflow automation studio. Static HTML/CSS/JS, no build step.
Light theme, Kingfisher brand kit (Warm Ivory `#FFF5E8`, Deep Petrol `#003D43`, Tropical Teal `#00B8B8`, Ocean Blue `#0054A6`, Kingfisher Orange `#FF6200`).

## Run locally

```bash
cd dist && python3 -m http.server 8080
```

Open http://localhost:8080.

## Deploy

Live at https://samestack.denzelescoto30.workers.dev (Cloudflare Workers, static assets).

```bash
npx wrangler deploy
```

Before deploying CSS or JS changes, bump the `?v=` number on the `<link>` and `<script>` tags in `dist/index.html` so phones don't mix cached old files with new ones.

## What's in `dist/`

| File | Role |
| --- | --- |
| `index.html` | All markup, copy, icons and the project dialog |
| `samestack.css`, `style.css`, `light.css` | Brand tokens, base layout, light theme + services flow |
| `kingfisher.js` | Articulated bird rig: wings (shoulder, wrist, feathers), body and tail drawn on canvas |
| `flight.js` | Scroll-driven flight path, fade, particle wake, clock-driven wingbeat |
| `app.js` | GSAP/ScrollTrigger + Motion wiring: flight scrub, services story, simulator, FAQ, pause/reduced motion, brief download |
| `vendor/` | GSAP 3.13, ScrollTrigger, Motion (licenses in `vendor/licenses.txt`) |

## Motion

- **Hero flight.** Scrolling scrubs the bird from right to left; it reveals its full body, flies and fades out, and reverses on scroll up. Wingbeat runs on a clock and speeds up with scroll velocity, so the bird never freezes mid-stroke and never flutters on a fast flick. On load it glides in from the right with a few wingbeats, then settles.
- **Services.** One lead goes through the three services: intake (email/form/chat become one record), route & check (duplicate, territory, approval), act (HubSpot, Slack, custom approval screen). On desktop the panel pins and scroll scrubs the story; on phones the steps stack and play as they scroll in; tap a step or service row to jump to it.
- **Reduced motion.** `prefers-reduced-motion` or the pause button turns off all animation and shows the finished states.

## Known limits

- The workflow simulator is a demo; nothing connects to real tools.
- "Start a project" downloads a text brief locally. Nothing is sent to SameStack. Wire it to a real destination (with validation, spam protection and truthful success/failure states) before launch.

## History

`docs/HANDOFF.md` is the original handoff brief and `docs/conversation.md` the design conversation. The first two commits are the published light prototype (v1, v2).
