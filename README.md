# ShuGhost pixel website

A complete pixel redesign matching Desktop Gremlins: the same bundled Press Start 2P font, dark purple panels, square borders, solid shadows and pink/green/yellow accents.

The website includes:

- Home, Games, Gallery, Creators, Contact and Privacy pages in Ukrainian, Russian and English.
- An interactive home scene using original Laura_mif GIFs for treats, affection and jumping, plus seven original animated VTuber sprites.
- Nine current featured Twitch creators from the program. Seven playable characters and two featured partners are identified separately.
- Eight current Desktop Gremlins screenshots in each language and four Dr. Violet screenshots, with a keyboard-accessible image viewer.
- Both official Steam game pages, real Steam update announcements, community and support links.
- Responsive navigation, reduced-motion support, keyboard focus and local font/media assets.
- The existing anonymous visitor counter, persistent total visits and abuse limits. Runtime data stays outside the public routes.

## Local preview

Run `npm start` and open http://localhost:3000. The server uses Railway's PORT when deployed. Runtime visitor data uses VISITOR_DATA_DIR or the existing Railway /data volume.

Run `npm run check` for JavaScript syntax checks. No frontend build or dependency installation is required.

## Refresh content from the game checkout

The app files are read only. In the game checkout's developer-site folder, run `npm run prepare:content`. In a separate website checkout, run:

    node tools/prepare-pixel-site.mjs --app-root C:/Users/shust/Desktop/Animebottg

This refreshes the static creator catalog and localized screenshots using the existing prepared assets. Keep original animated media intact. Pixel sprite provenance metadata is maintained in the game checkout and is not needed by the public website.

## Deployment

The existing Railway Site service runs `npm start` using railway.json. Deploy only this website directory to that service. Do not include .data, .env files, the game checkout, or local backup files. Existing visitor totals live on the /data volume and must be preserved.