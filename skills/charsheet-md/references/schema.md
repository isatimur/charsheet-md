# Character JSON

One character is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any other field is an error.

## Fields

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `name` | yes | text | 80 characters | The character name. |
| `concept` | no | text | 200 | One line: who the character is. |
| `ancestry`, `calling` | no | text | 60 each | Free text. Folk, species or origin; class, role or trade. |
| `level` | no | whole number | 1 to 99 | Shown next to the name. |
| `abilities` | no | list | 8 items | `{ "name", "score" }`. The name is 16 characters at most; the score is a whole number from -20 to 99. |
| `modifier` | no | object or `"none"` | | See below. |
| `hp` | no | object | | `{ "max", "current" }`. `current` defaults to full. |
| `stats` | no | list | 6 items | `{ "name", "value" }`: guard, speed, initiative, credit. The value is text or a number. |
| `trackers` | no | list | 8 items | `{ "name", "max", "used" }`: resources as tick boxes. `max` is 1 to 20; `used` boxes print filled. |
| `skills` | no | list | 60 items | `{ "name", "ability", "rank" }`. The total is the rank plus the modifier of the named ability. |
| `gear` | no | list | 120 items | `{ "name", "qty", "weight", "note" }`. `qty` defaults to 1. `weight` is for one item. |
| `capacity` | no | number | | The most the character can carry. The total turns red above it. |
| `weightUnit` | no | text | 8 | Default `lb`. |
| `powers` | no | list | 60 items | `{ "name", "kind", "cost", "text" }`. `text` is 400 characters at most. The user writes it. |
| `notes` | no | text | 2500 | A blank line starts a paragraph. |
| `portrait` | no | true or false | | Default true: an empty frame on page 1. |
| `labels` | no | object | | Replacement words for the printed headings. Keys: `title`, `name`, `level`, `concept`, `ancestry`, `calling`, `abilities`, `hp`, `currentHp`, `resources`, `skills`, `inventory`, `item`, `qty`, `weight`, `carried`, `powers`, `notes`, `portrait`, `continued`, `page`. Each is 30 characters at most. |
| `theme` | no | `parchment`, `casefile`, `datapad`, `pulp` or `fieldbook` | | Default `parchment`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `$schema` | no | URL | | Lets editors check the file. |

## The modifier formula

The engine turns each score into a modifier: `round((score - base) / divisor)`.

| Field | Default | Meaning |
| --- | --- | --- |
| `base` | 10 | The score that gives +0. |
| `divisor` | 2 | How many score points make one step. Above 0. |
| `round` | `down` | `down`, `up`, or `nearest` (halves round away from zero). |

With no `modifier`, the formula is `(score - 10) / 2`, rounded down: 16 gives +3, 9 gives -1. Examples:

- Score is the modifier: `{ "base": 0, "divisor": 1 }`.
- A score of 1 to 5 with no modifier column: `"modifier": "none"`.
- One step for every three points above 12, rounded up: `{ "base": 12, "divisor": 3, "round": "up" }`.

## Pages

- Page 1: identity, abilities, portrait, hit points, stats, resources and the first 14 skills.
- Page 2: the first 10 gear rows with the weight total, then powers, then the notes (short notes only).
- Continuation pages: the rest of the skills, gear, powers and long notes, in that order. Every page shows the character name and `Page n / N`.

## Example

```json
{
  "name": "Wren Ashdown",
  "level": 5,
  "abilities": [{ "name": "Brawn", "score": 16 }, { "name": "Grace", "score": 18 }],
  "modifier": { "base": 10, "divisor": 2, "round": "down" },
  "hp": { "max": 42, "current": 31 },
  "gear": [{ "name": "Trail rations", "note": "days", "qty": 4, "weight": 1.5 }],
  "capacity": 120,
  "theme": "parchment",
  "paper": "a4"
}
```
