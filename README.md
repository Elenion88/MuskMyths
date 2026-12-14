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

To use your own server, copy `.env.example` to `.env`, fill it in, and run `npm run deploy`. A small web server and an example systemd service are in `deploy/`.

## Add or change a story

Each story is one file in `src/stories/`. The file name becomes the link: `neuralink-hype.yaml` is at `/neuralink-hype/`.

- `order`: position on the home page, most common first. It’s an estimate from how often each one comes up in Reddit and Hacker News comments.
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

## Found a mistake?

Open an issue with a source, or fix the story file and send a pull request.

## License

[MIT](LICENSE). Not affiliated with Elon Musk or any of his companies.
