# ONYX agency website

This repository contains the ONYX launch draft, built with React, Vinext and a Cloudflare Worker. The hosted project is private until its owner chooses to change access.
 
This independent source export includes all four rendered animations and the database schema. The live database, hosted identity, private configuration and deployment link are excluded. Configure your canonical address in content/brand.ts before deployment. Use a Node .gitignore and exclude .dev.vars, .wrangler and .sites-runtime before local development.

## Updating the site

Visit /manage while signed into the designated owner account. The Brand section changes the site wordmark, titles and visitor-facing references. The project listing and the hosted slug are independent. Update the canonical origin in content/brand.ts if the host changes. The Articles section edits the three guides. Changes become visible on the next page load.

The service catalogue, industry examples, FAQs and workflows live in the content directory. The catalogue data supplies the public site, related services and finder. The visitor-facing routes are enumerated in content/pages.ts. Update the seven goal mappings and the sample workflows if changing service IDs.

## Enquiries

The site accepts discovery call requests, including optional UK time preferences. Visitors receive an on-screen reference. The owner reviews requests in /manage, follows up separately and changes the lead status. The form does not schedule calendar events, send email or synchronise an external CRM. Only test information was used in local development.

The owner section checks the authenticated Sites user on the server against SITE_MANAGER, a private environment variable. This is separate from visitor contact information. The owner name and email are never rendered on the marketing pages. Retain Sites authentication. Before migrating to a different host, replace its identity mechanism with a trusted, server-verified identity and prevent direct access through untrusted request headers.

## Hosting on Cloudflare

The site deploys to Cloudflare Workers from this repository using Workers Builds.

1. In the Cloudflare dashboard, go to Workers & Pages, choose Create, then Import a repository, and pick this repository.
2. Set the project name to `onyx-agency`, the build command to `npm run build` and the deploy command to `npm run deploy`.
3. Deploy. The deploy command applies the SQL files in `drizzle` to the `onyx-agency-db` D1 database (its ID is set in `vite.config.ts`). Every push to `main` redeploys.
4. Set `origin` in `content/brand.ts` to the live address (the workers.dev URL or your own domain).

### Owner area (/manage)

The owner area is protected by a password. On the Worker, under Settings, Variables and Secrets, set the secret `MANAGE_PASSWORD` and the secret `SITE_MANAGER` (the owner's email). Opening /manage then asks for a username (anything) and that password. Change the secret to change the password.

Alternatively, the owner area can use Cloudflare Access (Zero Trust, free for small teams) for sign-in. The worker ignores any identity headers sent by visitors and only trusts identities from a verified Access token.

1. In Zero Trust, add a self-hosted Access application for the site's domain with the paths `manage` and `api/manage`, and a policy that allows only the owner's email.
2. Copy the application's Audience (AUD) tag and your team domain (for example `yourteam.cloudflareaccess.com`).
3. On the Worker, under Settings, Variables and Secrets, add `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` and `SITE_MANAGER` (the owner's email).

Without these settings, the public site and enquiry form still work and the owner area stays locked.

## Development

Use Node 22.13+ with the package lock. Run npm ci, npm run build, then apply each SQL file in drizzle in order to an empty local database. For each unapplied file run

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/FILENAME.sql

Use npm run dev on a local development machine. Run content and type checks with

    node --import tsx scripts/verify-content.ts
    ./node_modules/.bin/tsc --noEmit

The host provisions the DB binding and applies the committed schema migrations. The brand and article content fall back to the source text on a fresh database. The site management area is unavailable without verified identity and a configured SITE_MANAGER secret.

## Before a public launch

Review capabilities, actual responsibilities, project terms and the privacy copy. Confirm who monitors enquiries and agree on retention and deletion processes. Set the domain and update canonical metadata. Apply anti-abuse controls appropriate to traffic and test authenticated owner access after any audience change. All demonstrations are local examples. The service guide matches questions to the catalogue and selected FAQs. It does not require a language model. The calculator uses assumptions supplied by the visitor. Replace samples only with approved, verifiable client work.

The original generated WebP images are served from public. Inter is distributed with its licence in public/inter-license.txt.

## Scroll animations

MotionArt pairs an exact first-frame poster with a muted, paused video. The scroll position determines the frame in either direction. The hero uses a short sticky section on larger screens. Other sections use their visible journey through the viewport. The poster remains visible until the first seek finishes, if the clip is unavailable, or whenever reduced motion is enabled.

The four animations and posters in public/motion are ready to serve. The renderer in scripts/motion uses the four original WebP files as texture maps. Regeneration is optional and runs separately from the site build. With ImageMagick, g++ with OpenMP and FFmpeg with libx264 and libwebp installed, run

    bash scripts/motion/render.sh

To rebuild a subset, append any of architecture, sphere, glass and metal. The short keyframe intervals allow random access. Keep the rendering and browser frame rates in sync with lib/frame.ts.
