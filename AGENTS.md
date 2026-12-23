# Musk Myths video production

For Shorts, Reels and TikToks, including remakes, read `video/GUIDE.md` when available. The local production assets are excluded from Git. The story reference is #2, “Elon’s Cybertruck is a deathtrap” (`video/cybertruck-deathtrap/`): outside institutions, a source that holds when attacked, one thread. #37 in `video/illustrated/full/` is the reference for visual storytelling. The illustrated #1 in `video/illustrated/sprint/` is a timing reference only; its story was replaced (see GUIDE.md).

Before investing in animation, apply these checks to the first draft.

1. **Start from the myth’s predictions, not the page’s facts.** List what would be true if the myth were right, then look for evidence that each prediction failed, ranked by who has something to lose (see GUIDE.md, “Find the story”).
2. **Challenge the existing script.** Write down what a real skeptic means by the headline. Research distinct objections and the strongest contrary evidence. If someone can accept every fact and keep their original objection, rebuild the story or narrow the claim. Record the argument, sources and limits in a short story brief alongside the script.
3. **Start with the proof.** Draft two openings. Pick the one where a viewer can see a surprising result by second five, even muted. Open on the skeptic’s claim, put the episode number in the header and move explanations later. Prefer an original demonstration, measurement or contemporary record over a feature count.
4. **Give viewers a reason to stay.** Let the skeptic challenge the evidence. Acknowledge the true part. If a demonstration can continue during the exchange, keep it visible and pay it off in plain language. Save a separate reversal for the close. Check units, dates, attribution and scope.
5. **Test speech and motion before the full render.** Record short questions and reveals separately. Check the actual pauses, especially after initials or names. Review the opening at phone size, muted and voiced. Check transitions, callbacks and speaker changes. Use the consistent skeptic bubble, timed captions, high-contrast illustrations and the existing wink ending.
6. **Deliver a review cut.** Check the encoded audio, captions and sources against the final script. Preserve prior cuts. Keep publishing separate unless requested.

# The website: hosting and deploys

muskmyths.org is served by the Cloudflare Worker `muskmyths` (since 2026-12-22), not by the server. The Worker is `deploy/worker.js`, its settings are `deploy/wrangler.jsonc`, and cache headers for files are in `deploy/_headers`.

- **Deploy with `npm run deploy`.** It builds the working tree, including uncommitted changes, copies `dist/` to the server (`DEPLOY_TO` in `.env`) and publishes to Cloudflare. Copying to the server alone changes nothing visitors see. New videos take minutes to upload, so run it in the background without a short timeout; until it finishes, the old version stays live.
- **The server is the fallback** (`deploy/server.mjs`). It answers for `_astro/` and `share/` files from earlier builds, so leave the old files, the service and the DNS records in place.
- **Videos go through `video()` in `worker.js`.** Cloudflare's static files ignore range requests, which Safari and iPhones need, so videos are served from its cache instead. After touching it, `curl -s -r 0-1 -o /dev/null -w '%{http_code} %{size_download}' https://muskmyths.org/press/nazi.mp4` must say `206 2`.
- **Don't add `!` patterns to `run_worker_first`.** Paths they match never reach the Worker, so the fallback to the server stops working.
- **Try changes** with `npx wrangler dev` in `deploy/` after a build. The account has no `workers.dev` address, so there are no preview links. The fallback to the server can't be tested locally.
- **Sign-in** is saved on the computer that deploys. If it lapses, `npx wrangler login --device --browser=false` prints a link and a code the user approves within 5 minutes. Scopes: `account:read user:read workers:write workers_scripts:write workers_routes:write zone:read`.
- **Undo** with `npx wrangler delete` in `deploy/`: every request goes back to the server.
