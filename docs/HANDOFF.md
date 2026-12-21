# SameStack website — Claude Code handoff

Start with `light/`. Denzel preferred light mode. Both folders contain the exact tracked front-end files from the latest published versions; nothing in either live site was edited. The OpenAI hosting manifest is intentionally excluded from these portable folders. Older saved source revisions are available in the separate Git history ZIP.

## Preview before changing anything

From this extracted folder, run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080/light/dist/ or http://127.0.0.1:8080/dark/dist/. No npm install or build is needed for the packaged prototypes. Deploy the contents of the chosen `dist/` directory as a static site, or use those files as the reference while migrating. Don't use `src/model.js` in place of the existing browser bundle without setting up its build dependencies.

| Version | Published commit | Reference |
| --- | --- | --- |
| Light v2 | a06da036bb75257cb94c74473ecc5ac16cd9f40a | https://samestack-kingfisher-light-preview.flarednightingale256.chatgpt.site |
| Dark v4 | 9f3970e67bdf84cba05c8b9b44a65b87978a59aa | https://samestack-kingfisher-studio.flarednightingale256.chatgpt.site |

## Source map

- `dist/index.html`: all layout, copy, navigation, icons, sections, and dialog markup.
- `dist/style.css`, `samestack.css`, and light's `light.css`: CSS, responsive breakpoints, and brand palette.
- Light's `dist/kingfisher.js` and `flight.js`: wing/body/tail articulation and scroll-driven flight. The dark version predates the articulated flight. Keep the moving parts, feel, smooth fade, and reversing on scroll.
- `dist/app.js`: GSAP/ScrollTrigger page behavior, service controls, simulator, animation pause/reduced motion, and project-brief download.
- `src/model.js`, the bundled `dist/model.js`, `fallback.js`, and `stack.png`: services visualization and fallback. Both variants have the model source, artifact, and static image.
- `dist/vendor/`: vendored GSAP, ScrollTrigger, Motion and included notices. The front end also includes both WOFF2 fonts, the site SVGs, and the original used PNG artwork.
- `references/`: Denzel's screenshot of the disconnected services visual, plus the available text of the source conversation. The original `SameStack-Brand-Assets.zip` is a separate attachment: open its `SameStack-Kingfisher/START-HERE.html` for logos, tokens, social files, web icons, and original identity assets.
- The [original Claude design-system artifact](https://claude.ai/artifact/MtojTPZfSkKJu3qTucfvWj#type) requires Claude sign-in. Its contents are not exported here. Use the included CSS and original brand kit for offline work, and compare with the artifact in the owner's Claude account if needed.

## Production brief

1. Get the light version running unchanged first. Keep the logo, typography, assets, and palette: Warm Ivory #FFF5E8, Deep Petrol #003D43, Tropical Teal #00B8B8, Ocean Blue #0054A6, Kingfisher Orange #FF6200. Use closely related tints if adding colors.
2. Preserve the scroll experience: the full bird is revealed, flies from right to left, and fades out smoothly. Preserve independently moving wings, body, and tail rather than using a rigid sliding image. Keep reverse scrolling and an accessible pause/reduced-motion fallback.
3. Don't treat the existing three-layer graphic as approved. Denzel liked the motion but said the stack felt disconnected, lacked purpose, and did not work well on mobile. Explain the services through an actual workflow. Suggested direction, not approved copy: intake → routing/checks → action, all shown as one lead-routing story. On phones, prioritize readable stacked steps and touch interaction over pinning an oversized graphic.
4. The current workflow demo is simulated. The project form downloads a local brief; it doesn't send anything to a backend. Keep that distinction clear. For launch, wire the form only after confirming the actual submission destination and use; add validation, spam protection, and truthful success/failure states.
5. Verify the bird and service narrative at 360, 390, 768 and desktop widths. Check touch, landscape, keyboard, motion off, no horizontal overflow and low-power / no-WebGL fallback. Don't make unrelated redesigns before the reference is reproduced.

## First prompt to paste into Claude Code

Read this README and `references/conversation.md`, then run the original light demo locally before editing. Replicate that baseline using the actual brand assets. Keep the articulated scroll flight and original aesthetic; then redesign only the disconnected services graphic around a concrete workflow and make it work on mobile. Treat the simulator as a demo and the project form as a local download until a real submission destination is provided. Report what you reproduced, what you changed, and which viewport and interaction tests passed.

