# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

First release.

### Added

- Agent skill `charsheet-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the sheet.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `blank`, `preview`, `pdf` and `themes`.
- Two-page character sheet on A4 or US Letter: identity, abilities, hit point boxes, resource tick boxes, skills, an inventory with a weight total, powers and notes. Long lists flow to continuation pages.
- A user-chosen modifier formula (`base`, `divisor`, `round`), default `(score - 10) / 2` rounded down.
- A blank-sheet mode.
- Five themes: `parchment`, `casefile`, `datapad`, `pulp` and `fieldbook`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu, and `labels` to print the headings in another language. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/charsheet-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/charsheet-md/releases/tag/v0.1.0
