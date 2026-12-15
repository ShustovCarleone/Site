# ShuGhost pixel website

A dark graphite design with muted blue accents based on the Desktop Gremlins Steam artwork, with the bundled Press Start 2P font.

The website includes:

- Home, Game, Characters, Gallery, Creators, Commissions, Contact, Account and Privacy in Ukrainian, Russian and English.
- An interactive Satu_ris and Qumelly demo and a filterable catalog of the in-game cast, including Rei Ayanami and MsVulpes.
- The Creators page reads the same catalog to show animated VTuber gremlins, project partners and collaboration details.
- Eight localized Desktop Gremlins screenshots with a keyboard-accessible image viewer.
- Desktop Gremlins 3.6.9 release notes, Sumin’s animation showcase, the official Steam feed, and community and support links.
- Responsive navigation, reduced-motion support, keyboard focus and local font/media assets.
- The existing anonymous visitor counter, persistent total visits and abuse limits. Runtime data stays outside the public routes.

## Local preview

Use Node.js 24. Run `npm ci`, then `npm start`, and open http://localhost:3000. The server uses Railway's PORT when deployed. Visitor statistics and the account database use VISITOR_DATA_DIR or the existing Railway /data volume.

Run `npm run check` for JavaScript syntax checks and `npm test` for account and form integration tests. The frontend needs no build.

## Sign-in and contact settings

Set the following variables on the Railway Site service. The account page shows the sign-in methods that are configured. Commission requests require a verified account. The general contact form accepts messages from guests.

- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from a Google OAuth web application. Add `https://shughost.up.railway.app/api/auth/google/callback` as an authorized redirect URI and publish the OAuth app to make it available to all visitors.
- `SITE_ADMIN_EMAIL` is the owner's Gmail address for Google sign-in. Only a verified Google session with that address can view the full inbox and send replies. Open Account → Messages or follow the conversation link from Telegram.
- `RESEND_API_KEY` and `AUTH_EMAIL_FROM` for one-time email sign-in links. The From address must use a domain verified in Resend.
- `TELEGRAM_RELAY_URL` and `TELEGRAM_RELAY_SECRET` for the existing Cloudflare Worker relay. Its `WEBSITE_CONTACT_SECRET` must match. The relay accepts a private Telegram chat ID. A dedicated bot can instead use `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` directly on Railway.
- `SITE_ORIGIN` is optional. It defaults to the Railway public HTTPS origin or `http://localhost:PORT` for local development.

Signed-in visitors see their own replies in Account → Messages. New replies appear in an unread notice while the site is open and stay unread until the visitor opens the conversation. Visitors can enable a short chime and allow browser notifications from Account or Messages. Guests can reopen their general contact conversation from the same browser. Earlier Telegram notifications may lack a corresponding conversation in SQLite.

A commission can include one PNG, JPEG, GIF, WebP, BMP or AVIF image up to 10 MiB. The image is stored with the request in SQLite and is available to the sender and site owner in the conversation. Telegram notifications link to the conversation.

## Refresh content from the game checkout

The app files are read only. In the game checkout's developer-site folder, run `npm run prepare:content`. In a separate website checkout, run:

    node tools/prepare-pixel-site.mjs --app-root C:/Users/shust/Desktop/Animebottg

This refreshes the creator data and localized screenshots while preserving the website layout and the core character entries. Keep original animated media intact. Pixel sprite provenance metadata is maintained in the game checkout.

## Deployment

The existing Railway Site service runs `npm start` using railway.json. Deploy only this website directory to that service. Do not include .data, .env files, the game checkout, or local backup files. Existing visitor totals live on the /data volume and must be preserved.
