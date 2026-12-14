# charsheet-md

[![CI](https://github.com/isatimur/charsheet-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/charsheet-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/charsheet-md)](https://github.com/isatimur/charsheet-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/charsheet-md/)

Describe your tabletop character, get a printable character sheet.

![Page 1 of the example character in the parchment theme: ribbons, ability boxes, hit point tick boxes and a skill list](site/shots/parchment-1.jpg)

charsheet-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. It works for any tabletop system. Website: https://isatimur.github.io/charsheet-md/

## What it does

- Turns a character description into a small JSON file, and the JSON into a printable two-page sheet.
- Page 1: identity, abilities with modifiers, a portrait frame, hit point boxes, resource tick boxes and skills.
- Page 2: an inventory with a weight total, a power list and notes. Long lists flow to continuation pages.
- Prints a blank sheet to fill by hand.
- Computes modifiers by the formula you choose. The default is `(score - 10) / 2`, rounded down.
- Ships five themes, each with its own type and layout. Prints on A4 or US Letter.
- Names no game. Every example character and stat name is original.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/charsheet-md
/plugin install charsheet-md@charsheet-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/charsheet-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/charsheet-md render character.json --out sheet.html
```

## Ask your agent

> Make me a character sheet for Wren, a marsh-folk warden, level 5. Brawn 16, Grace 18, Stamina 14, Wits 12, Insight 15, Presence 10. Longbow, hand axe, rations. Parchment style, A4.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show page 1 in every theme, so you can pick one.
5. Render the sheet and open it for you to print.

The skill never invents scores, items or powers.

## Themes

| | | |
| --- | --- | --- |
| ![Parchment theme](site/shots/parchment-1.jpg) **parchment**: vellum and oxblood ribbons | ![Casefile theme](site/shots/casefile-1.jpg) **casefile**: a typed dossier | ![Datapad theme](site/shots/datapad-1.jpg) **datapad**: cut-corner panels, teal and amber |
| ![Pulp theme](site/shots/pulp-1.jpg) **pulp**: halftone and thick outlines | ![Field book theme](site/shots/fieldbook-1.jpg) **fieldbook**: green ink, small caps | |

More in [skills/charsheet-md/references/themes.md](skills/charsheet-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/charsheet-md.mjs <command>`. With npx, run `npx github:isatimur/charsheet-md <command>`.

```text
charsheet-md validate <character.json>
charsheet-md render   <character.json> [--theme parchment|casefile|datapad|pulp|fieldbook] [--paper a4|letter] [--out sheet.html]
charsheet-md blank    [character.json] [--theme <id>] [--paper a4|letter] [--out blank.html]
charsheet-md preview  <character.json> [--themes a,b] [--out previews.html]
charsheet-md pdf      <sheet.html> [--out sheet.pdf]    # only when Playwright is installed
charsheet-md themes
```

The input format is in [skills/charsheet-md/references/schema.md](skills/charsheet-md/references/schema.md) and [schema/charsheet-md.schema.json](schema/charsheet-md.schema.json). The characters in [examples/](examples/) are fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, rules, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to its page count (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
