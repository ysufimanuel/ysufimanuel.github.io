# Yusuf Imanuel — Every Layer, One Thread

A cinematic, story-led portfolio inspired by the visual pacing of anime film environments. Built with semantic HTML, responsive CSS, and vanilla JavaScript.

## Experience

- Short title-card opening before the portfolio scene begins
- Full-screen sky and sunset hero with layered atmosphere, animated red thread, and subtle parallax
- Editorial profile scene using the existing portrait
- City-at-golden-hour interlude
- Railway journey timeline for professional experience and education
- Cinematic project showcase with interactive project switching
- Interactive skill constellation
- Existing photography gallery
- Closing sunrise scene and contact destination
- Optional original ambient synthesizer soundscape, enabled only by the visitor
- Lazy-loaded background video scenes and reduced-motion support
- Responsive mobile navigation and scroll progress

## Stack

- Semantic HTML
- CSS: responsive layout, layered environments, motion, typography, and accessibility fallbacks
- Vanilla JavaScript: IntersectionObserver, project selector, skill constellation, Web Audio API, lazy video playback, and navigation state
- Google Fonts: Cormorant Garamond, Manrope, DM Mono
- GitHub Pages

## Existing portfolio data retained

- Yusuf Imanuel profile, portrait, location, GitHub, Instagram, WhatsApp, and CV link
- Church Management System
- Churchly Mobile
- Store.id
- Pillarians Group
- Existing project descriptions and technology stacks
- Existing photography gallery
- Internship at PT Trinity Media Indonesia (4 February 2025 – 4 August 2025)
- SMK Syadam Bojonggede, Computer & Network Engineering / TKJT, graduated 2026

## Media

The cinematic scenes reuse the existing portfolio media repository:
- `video/3.mp4`
- `video/4.mp4`
- `video/6.mp4`

Videos are requested only when their scenes approach the viewport, paused when out of view, and not loaded when reduced motion is preferred or the browser reports data-saving mode. Existing portrait and gallery image assets remain hosted in the original portfolio repository.

The ambient soundscape is generated in-browser with the Web Audio API. It is not an embedded commercial soundtrack and starts only after the visitor enables it.

## Branch and deployment

- Repository: `ysufimanuel/ysufimanuel.github.io`
- Design branch: `redesign/cinematic-anime-portfolio`
- Production branch: `main`

This redesign is isolated from `main`. It has not been merged or deployed to production. The original `.well-known/assetlinks.json` and `.nojekyll` files remain untouched.
