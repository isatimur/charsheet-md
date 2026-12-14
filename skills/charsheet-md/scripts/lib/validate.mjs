// Validate a character document. Zero dependencies: this mirrors
// schema/charsheet-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { ROUNDINGS } from './rules.mjs';
import { charCount } from './text.mjs';

export const REQUIRED = ['name'];
export const FIELDS = [
  '$schema', 'name', 'concept', 'ancestry', 'calling', 'level', 'abilities', 'modifier', 'hp', 'stats',
  'trackers', 'skills', 'gear', 'capacity', 'weightUnit', 'powers', 'notes', 'portrait', 'labels', 'theme', 'paper', 'lang',
];
export const TEXT_LIMITS = { name: 80, concept: 200, ancestry: 60, calling: 60, notes: 2500, weightUnit: 8 };
export const LIST_LIMITS = { abilities: 8, stats: 6, trackers: 8, skills: 60, gear: 120, powers: 60 };
export const ITEM_LIMITS = {
  abilities: { name: 16 },
  stats: { name: 20, value: 16 },
  trackers: { name: 30 },
  skills: { name: 40, ability: 16 },
  gear: { name: 60, note: 60 },
  powers: { name: 50, kind: 24, cost: 24, text: 400 },
};
export const LABEL_KEYS = [
  'title', 'name', 'level', 'concept', 'ancestry', 'calling', 'abilities', 'hp', 'currentHp', 'resources', 'skills',
  'inventory', 'item', 'qty', 'weight', 'carried', 'powers', 'notes', 'portrait', 'continued', 'page',
];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isInt = (v) => Number.isInteger(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  const err = (m) => errors.push(m);

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of REQUIRED) {
    if (typeof doc[key] !== 'string' || doc[key].trim() === '') err(`"${key}" is required and must be non-empty text`);
  }
  for (const key of ['$schema', 'concept', 'ancestry', 'calling', 'notes', 'weightUnit', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') err(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(TEXT_LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) err(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (doc.level !== undefined && !(isInt(doc.level) && doc.level >= 1 && doc.level <= 99)) err('"level" must be a whole number from 1 to 99');
  if (doc.capacity !== undefined && !(isNum(doc.capacity) && doc.capacity > 0)) err('"capacity" must be a number above 0');
  if (doc.portrait !== undefined && typeof doc.portrait !== 'boolean') err('"portrait" must be true or false');
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  // modifier: "none" or { base, divisor, round }
  const m = doc.modifier;
  if (m !== undefined && m !== 'none') {
    if (!isObj(m)) err('"modifier" must be "none" or an object such as {"base": 10, "divisor": 2, "round": "down"}');
    else {
      for (const k of Object.keys(m)) if (!['base', 'divisor', 'round'].includes(k)) err(`"modifier" has an unknown field "${k}" (allowed: base, divisor, round)`);
      if (m.base !== undefined && !isNum(m.base)) err('"modifier.base" must be a number');
      if (m.divisor !== undefined && !(isNum(m.divisor) && m.divisor > 0)) err('"modifier.divisor" must be a number above 0');
      if (m.round !== undefined && !ROUNDINGS.includes(m.round)) err(`"modifier.round" is "${m.round}"; use one of: ${ROUNDINGS.join(', ')}`);
    }
  }

  // hp
  if (doc.hp !== undefined) {
    if (!isObj(doc.hp)) err('"hp" must be an object such as {"max": 24, "current": 24}');
    else {
      for (const k of Object.keys(doc.hp)) if (!['max', 'current'].includes(k)) err(`"hp" has an unknown field "${k}" (allowed: max, current)`);
      if (!(isInt(doc.hp.max) && doc.hp.max >= 1 && doc.hp.max <= 999)) err('"hp.max" is required and must be a whole number from 1 to 999');
      if (doc.hp.current !== undefined && !(isInt(doc.hp.current) && doc.hp.current >= 0 && doc.hp.current <= 999)) err('"hp.current" must be a whole number from 0 to 999');
    }
  }

  // labels
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err('"labels" must be an object of replacement words');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) err(`"labels" has an unknown key "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > 30) err(`"labels.${k}" must be text of at most 30 characters`);
      }
    }
  }

  // lists
  const itemRules = {
    abilities: (a, at) => {
      if (!isInt(a.score) || a.score < -20 || a.score > 99) err(`${at}.score is required and must be a whole number from -20 to 99`);
    },
    stats: (a, at) => {
      if (typeof a.value !== 'string' && !isNum(a.value)) err(`${at}.value is required (text or a number)`);
    },
    trackers: (a, at) => {
      if (!(isInt(a.max) && a.max >= 1 && a.max <= 20)) err(`${at}.max is required and must be a whole number from 1 to 20`);
      else if (a.used !== undefined && !(isInt(a.used) && a.used >= 0 && a.used <= a.max)) err(`${at}.used must be a whole number from 0 to ${a.max}`);
      if (a.used !== undefined && !isInt(a.used)) err(`${at}.used must be a whole number`);
    },
    skills: (a, at) => {
      if (a.rank !== undefined && !(isInt(a.rank) && a.rank >= -20 && a.rank <= 40)) err(`${at}.rank must be a whole number from -20 to 40`);
    },
    gear: (a, at) => {
      if (a.qty !== undefined && !(isInt(a.qty) && a.qty >= 0 && a.qty <= 9999)) err(`${at}.qty must be a whole number from 0 to 9999`);
      if (a.weight !== undefined && !(isNum(a.weight) && a.weight >= 0 && a.weight <= 99999)) err(`${at}.weight must be a number from 0 up`);
    },
    powers: (a, at) => {
      if (typeof a.text !== 'string') err(`${at}.text is required and must be text`);
    },
  };
  const allowed = {
    abilities: ['name', 'score'],
    stats: ['name', 'value'],
    trackers: ['name', 'max', 'used'],
    skills: ['name', 'ability', 'rank'],
    gear: ['name', 'qty', 'weight', 'note'],
    powers: ['name', 'kind', 'cost', 'text'],
  };
  for (const [key, max] of Object.entries(LIST_LIMITS)) {
    const list = doc[key];
    if (list === undefined) continue;
    if (!Array.isArray(list)) {
      err(`"${key}" must be a list`);
      continue;
    }
    if (list.length > max) err(`"${key}" has ${list.length} items; the limit is ${max}`);
    list.slice(0, max + 5).forEach((item, i) => {
      const at = `${key}[${i}]`;
      if (!isObj(item)) return err(`${at} must be an object`);
      for (const k of Object.keys(item)) if (!allowed[key].includes(k)) err(`${at} has an unknown field "${k}" (allowed: ${allowed[key].join(', ')})`);
      if (typeof item.name !== 'string' || item.name.trim() === '') err(`${at}.name is required and must be non-empty text`);
      for (const [f, lim] of Object.entries(ITEM_LIMITS[key])) {
        if (item[f] !== undefined && typeof item[f] === 'string' && charCount(item[f]) > lim) err(`${at}.${f} has ${charCount(item[f])} characters; the limit is ${lim}`);
        if (['kind', 'cost', 'note', 'ability'].includes(f) && item[f] !== undefined && typeof item[f] !== 'string') err(`${at}.${f} must be text`);
      }
      itemRules[key]?.(item, at);
    });
  }

  // warnings
  if (Array.isArray(doc.abilities) && Array.isArray(doc.skills) && doc.modifier !== 'none') {
    const names = new Set(doc.abilities.map((a) => String(a?.name).toLowerCase()));
    for (const s of doc.skills) {
      if (s && s.ability && !names.has(String(s.ability).toLowerCase())) warnings.push(`skill "${s.name}" names the ability "${s.ability}", which is not in "abilities"; its total is the rank alone`);
    }
  }
  return { errors, warnings };
}
