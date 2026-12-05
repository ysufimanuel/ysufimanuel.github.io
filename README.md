# Yusuf Imanuel — Portfolio

A cinematic, anime-inspired scroll story for **Yusuf Imanuel, Full-Stack Developer**.

Live site (published from `main`): https://ysufimanuel.github.io/

## Scenes

I The Sky · II The Celestial Journey · III The City (about and education) · IV The Railway (experience) ·
V The Stars (skills) · VI The Memories (projects) · VII The Destination (contact)

## Stack

Plain HTML, CSS and JavaScript with no build step. Scenery is painted with canvas 2D (`assets/js/paint.js`),
music and sound effects are generated with the Web Audio API (`assets/js/audio.js`).

Run locally: `python3 -m http.server`, then open http://localhost:8000.

## Using your own artwork or video

Put files in `assets/media/` and name them in `assets/js/config.js`. Any scene left empty is painted live.
Suggested size: 1920×1080, WebP/AVIF for images, short muted H.264 MP4 for video.

Starting prompts for an image or video generator (original artwork only, no film frames or characters):

| Key | Prompt |
| --- | --- |
| `sky` | Original anime background, bright blue sky, towering cumulus, pine mountains above a sea of clouds, a comet, warm horizon glow, no text |
| `celestial` | Deep blue night sky, large glowing comet crossing diagonally, soft clouds, dense stars |
| `dream` | A red ribbon drifting through a pink and lavender sunset sky, petals, slow camera |
| `city` | Japanese-inspired city at sunset seen from a rooftop, elevated railway, utility wires, distant broadcast tower |
| `railway` | Spring railway crossing, cherry blossom tree, hydrangeas, overhead wires, blue sky |
| `stars` | Galaxy and moon over a snowy peak and purple clouds |
| `memories` | Bright blue sky above a sea of clouds |
| `dusk` | Sunset behind mountains over a lake town, golden rays |
| `night` | Twilight after sunset, split comet, dark ridges, town lights |

## Editing content

All content is in `index.html`. To add a project, copy one `<article class="project">`; set `data-image` to a screenshot.

## Deployment

GitHub Pages serves the root of `main`. `.nojekyll` and `.well-known/assetlinks.json` must stay.
