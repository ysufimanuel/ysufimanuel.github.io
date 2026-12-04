# Yusuf Imanuel — Cinematic Portfolio

A cinematic, anime-inspired personal portfolio built with semantic HTML, responsive CSS, and vanilla JavaScript.

🌐 **Production site:** https://ysufimanuel.github.io/  
🌌 **Design branch:** `redesign/cinematic-anime-portfolio`

## Experience

- Celestial landing scene with layered sky, clouds, mountains, comet, and pointer parallax
- Story-led introduction with a floating identity treatment
- Sunset city and railway interludes, including lazy-loaded background video scenes
- Interactive railway timeline for professional experience
- Dreamy school environment for education
- Selected project gallery with full-screen detail dialogs and direct live / source links
- Interactive skill constellations
- Visual journal and twilight contact finale
- Original procedural ambient soundscape with a global toggle and volume control
- Interactive comet / ribbon easter eggs
- Responsive navigation, scroll progress, reveal transitions, and animated starfield
- Reduced-motion fallback, lazy video playback, and mobile scene simplification

## Stack

- Semantic HTML
- CSS (responsive design system, layered environments, keyframe animation, reduced-motion support)
- Vanilla JavaScript (navigation, scroll progress, IntersectionObserver, project dialogs, Web Audio API, lazy video playback, canvas starfield)
- Google Fonts: Manrope, Playfair Display, DM Mono
- GitHub Pages

## Portfolio data

The existing profile introduction, location, four featured projects, project descriptions, technology tags, live links, GitHub links, photography gallery, Instagram, WhatsApp, and CV link are retained.

The portfolio also includes the education and internship details supplied for the portfolio owner's professional profile:
- SMK Syadam Bojonggede — Computer and Network Engineering / TKJT, graduated 2026.
- PT Trinity Media Indonesia — internship, 4 February 2025 to 4 August 2025, across IT Support, Logistics, and Customer Service.

## Media and sound

Background video scenes use existing media assets from the owner's `portofolio` repository. Videos are loaded only near the viewport, muted, paused when out of view, and disabled when reduced motion is requested.

The sound control generates a quiet original ambient synthesizer pad with the Web Audio API. It starts only after a visitor enables it. No third-party soundtrack is bundled or played.

## Deployment and safety

This repository is the GitHub Pages user site for the `ysufimanuel` account. The production site is served from the root of the `main` branch. This redesign is isolated on its own branch and does not change production until it is intentionally merged into `main`.

The existing `.well-known/assetlinks.json` and `.nojekyll` files remain untouched.
