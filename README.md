<img src="assets/icon.svg" width="64" height="64" alt="">

# MuskMyths

**https://muskmyths.org**

Short stories about things people say about Elon Musk and his companies. You tap your doubt, and the next fact answers it. Every step links to its source.

## Run it

```sh
npm install
npm run dev     # http://localhost:4321
npm run check   # type check
npm run build   # finished site in dist/
```

## Put it online

The build is plain files in `dist/`, so any static host works. Set `SITE_URL` to your address when you build, or link previews will point to localhost.

muskmyths.org is served by a Cloudflare Worker (`deploy/worker.js`, `deploy/wrangler.jsonc`). `npm run deploy` builds the site, copies it to the server as a fallback and publishes it to Cloudflare. It needs a one-time `npx wrangler login`. To go back to the server alone, run `npx wrangler delete` in `deploy/`; DNS already points there.

To use only your own server, remove the Cloudflare lines from `deploy/deploy.sh`, copy `.env.example` to `.env`, fill it in, and run `npm run deploy`. A small web server and an example systemd service are in `deploy/`.

The deploy script only syncs static files. When upgrading an existing installation of the bundled server, also replace `server.mjs` and restart the service so it serves JPEG, MP4 and WebVTT with the correct types and handles video range requests.

## Homepage and Shorts

The cover and the four featured claims are selected in `src/pages/index.astro`. To add a Short, use its story slug in `src/lib/shorts.ts` and put the matching MP4 and English WebVTT captions in `public/press/`. Save the square illustration as `assets/covers/<slug>.png`. Astro generates responsive WebP images and the story’s social preview from the original. For an additional episode on the same claim, map the clip to its starting fact in `evidencePath`. Videos load only on request. The MP4s are kept out of Git because of their size, so a fresh clone plays no video until you add your own.

## Add or change a story

Each story is one file in `src/stories/`. The file name becomes the link: `neuralink-hype.yaml` is at `/neuralink-hype/`. If you rename a file, add the old link to `redirects` in `astro.config.mjs` so it forwards to the new one. A link that no longer exists anywhere goes to the home page.

- `order`: position after featured stories, most common first. It’s an estimate from how often each one comes up in Reddit and Hacker News comments.
- `claim`: what people say, in words they’d actually use
- `checked`: when the facts were last checked
- `steps`: three or more. Each has a `title`, `text`, `sources`, and a `doubt` that leads to the next step. The last step has no doubt.
- `sources`: every page the steps cite

A step can also have `quote`, `bars`, `dots`, `rockets`, `list`, `picture` or `note`. Copy one from an existing story.

The build stops if a step has no source, cites one that isn't listed, or leaves a listed one unused. It can't tell whether the source backs up the claim, so check that yourself.

## Writing a story

- Each fact should top the last one. End on a line that sticks.
- Answer the criticism with facts and successes. Don't raise new criticisms or add side complaints.
- Every fact has to be true and sourced. If a claim can't be answered honestly, don't write that story.
- Use the exact words in quotes.

## Sharing

The build also makes pictures to share: one PNG for every fact at `/share/<story>/<step>.png`, and an animated GIF of each story at `/share/<story>.gif`. They come from the story files, so there's nothing extra to write.

The donation link and email signup are set by `DONATE` and `NEWSLETTER` in `src/lib/stories.ts`. Each one is hidden while its setting is empty. If you run your own copy, change both so donations and signups go to you.

## Found a mistake?

Open an issue with a source, or fix the story file and send a pull request.

## License

[MIT](LICENSE). Not affiliated with Elon Musk or any of his companies.
