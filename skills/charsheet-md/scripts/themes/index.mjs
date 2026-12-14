// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import parchment from './parchment.mjs';
import casefile from './casefile.mjs';
import datapad from './datapad.mjs';
import pulp from './pulp.mjs';
import fieldbook from './fieldbook.mjs';

export const THEMES = Object.fromEntries([parchment, casefile, datapad, pulp, fieldbook].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'parchment';
