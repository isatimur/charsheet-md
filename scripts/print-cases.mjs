// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x paper must print to its expected page count. The counts below are
// written by hand from the page budget in skills/charsheet-md/scripts/lib/rules.mjs:
// two pages for a normal character, more when the lists are long. A blank sheet is two pages.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet, renderBlank } from '../skills/charsheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/charsheet-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/charsheet-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/charsheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED = { 'hobb-larkspur': 5 };

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const name = path.basename(file, '.json');
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        yield { name: `${name}-${theme}-${paper}`, html: renderSheet(doc, { theme, paper }), pages: EXPECTED[name] ?? 2 };
      }
    }
  }
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) yield { name: `blank-${theme}-${paper}`, html: renderBlank({}, { theme, paper }), pages: 2 };
  }
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.85;
