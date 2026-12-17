#!/usr/bin/env node
// Builds the English site (www.slothwatching.com) from the Chinese source pages.
//
// The Chinese pages in the repo root are the single source of truth. This script
// copies them, replaces every piece of Chinese text with its English translation
// from i18n/en.json (keyed by the Chinese source text), applies the few
// site-specific differences listed in i18n/en.config.mjs, and writes the result
// to dist/en/. It fails if any Chinese text is left untranslated, so the two
// sites cannot drift apart silently.
//
//   node i18n/build.mjs            build dist/en/
//   node i18n/build.mjs --extract  add missing keys to i18n/en.json (empty values)
//   node i18n/build.mjs --check    build, and also fail on unused translations
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from './en.config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist', 'en');
const DICT_FILE = path.join(ROOT, 'i18n', 'en.json');
const mode = process.argv[2] || '';
// Chinese characters and full-width punctuation (the ideographic space is left alone).
const HAN = /[\u3001-\u303f\u3400-\u9fff\uff00-\uffef]/;
const HAN_G = /[\u3001-\u303f\u3400-\u9fff\uff00-\uffef]+/g;

const dict = JSON.parse(fs.readFileSync(DICT_FILE, 'utf8'));
const used = new Set();
const missing = new Map(); // key -> first place seen
const errors = [];

function translate(text, where) {
  if (!HAN.test(text)) return text;
  const scoped = where.file + '::' + text;
  const key = Object.hasOwn(dict, scoped) ? scoped : text;
  if (typeof dict[key] === 'string' && (dict[key] !== '' || config.emptyOk?.includes(key))) {
    used.add(key);
    if (/["<>]/.test(dict[key])) errors.push(`translation of "${text}" must not contain " < or >`);
    // Inside a JavaScript string the quote character of that string has to be escaped.
    return where.quote ? dict[key].replaceAll(where.quote, '\\' + where.quote) : dict[key];
  }
  if (!missing.has(text)) missing.set(text, where.file);
  return text;
}

// Text between tags, with surrounding whitespace kept as it is.
function translateMarkupText(text, where) {
  return text.replace(/[^<>]+/g, (run, offset, whole) => {
    const before = whole.lastIndexOf('<', offset), closed = whole.lastIndexOf('>', offset);
    if (before > closed) return translateAttrs(run, where); // inside a tag
    if (!HAN.test(run)) return run;
    const m = run.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return m[1] + translate(m[2], where) + m[3];
  });
}
function translateAttrs(tagBody, where) {
  return tagBody.replace(/"([^"]*)"/g, (all, v) => (HAN.test(v) ? '"' + translate(v, where) + '"' : all));
}

function translateHtml(src, where) {
  return translateMarkupText(src, where);
}

// JavaScript: translate string literals and the text parts of template literals.
// Chinese anywhere else (comments, regex literals) must be handled by a patch.
function translateJs(src, where) {
  let i = 0, out = '';
  const n = src.length;
  // Escaped quotes split a literal too, so CSS like content:\"…\" inside a string is its own piece.
  const lit = (text, quote) => (HAN.test(text) ? text.split(/(\\["'])/).map((part, k) => (k % 2 ? part : translateMarkupText(part, { ...where, quote }))).join('') : text);
  function regexAllowed() {
    const prev = out.trimEnd().slice(-1);
    return prev === '' || '(,=:[!&|?{};'.includes(prev);
  }
  function code(untilBrace) {
    let depth = 0;
    while (i < n) {
      const c = src[i], d = src[i + 1];
      if (c === '/' && d === '/') { const e = src.indexOf('\n', i); const j = e < 0 ? n : e; out += src.slice(i, j); i = j; continue; }
      if (c === '/' && d === '*') { const e = src.indexOf('*/', i) + 2; out += src.slice(i, e); i = e; continue; }
      if (c === '/' && regexAllowed()) {
        let j = i + 1, cls = false;
        for (; j < n; j++) { const x = src[j]; if (x === '\\') j++; else if (x === '[') cls = true; else if (x === ']') cls = false; else if (x === '/' && !cls) break; }
        out += src.slice(i, j + 1); i = j + 1; continue;
      }
      if (c === "'" || c === '"') {
        let j = i + 1; for (; j < n && src[j] !== c; j++) if (src[j] === '\\') j++;
        out += c + lit(src.slice(i + 1, j), c) + c; i = j + 1; continue;
      }
      if (c === '`') { i++; out += '`'; template(); continue; }
      if (untilBrace) { if (c === '{') depth++; else if (c === '}') { if (depth === 0) return; depth--; } }
      out += c; i++;
    }
  }
  function template() {
    let start = i;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { out += lit(src.slice(start, i), '`') + '`'; i++; return; }
      if (c === '$' && src[i + 1] === '{') {
        out += lit(src.slice(start, i), '`') + '${'; i += 2; code(true); out += '}'; i++; start = i; continue;
      }
      i++;
    }
  }
  code(false);
  return out;
}

function applyPatches(text, file, stage) {
  for (const p of config.patches.filter((p) => p.stage === stage && (p.files ? p.files.includes(file) : p.match.test(file)))) {
    const next = text.replace(p.find, p.replace);
    if (next === text && !p.optional) errors.push(`patch "${p.name}" matched nothing in ${file}`);
    text = next;
  }
  return text;
}

function sourceFiles() {
  const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  const assets = fs.readdirSync(path.join(ROOT, 'assets')).map((f) => 'assets/' + f);
  return [...pages, ...assets];
}

fs.rmSync(OUT, { recursive: true, force: true });
for (const file of sourceFiles()) {
  const from = path.join(ROOT, file), to = path.join(OUT, file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const kind = path.extname(file);
  if (!['.html', '.js', '.css'].includes(kind)) { fs.copyFileSync(from, to); continue; }
  let text = fs.readFileSync(from, 'utf8');
  text = applyPatches(text, file, 'before');
  if (kind === '.html') text = translateHtml(text, { file });
  if (kind === '.js') text = translateJs(text, { file });
  text = applyPatches(text, file, 'after');
  const left = (text.replace(config.allowed, '').match(HAN_G) || []).filter((s) => HAN.test(s));
  if (left.length && !missing.size) errors.push(`${file}: Chinese text outside translatable strings: ${[...new Set(left)].slice(0, 8).join(' | ')}`);
  fs.writeFileSync(to, text);
}

// Files in i18n/en-assets/ replace the asset of the same name (for example screenshots of an English interface).
const overrides = path.join(ROOT, 'i18n', 'en-assets');
if (fs.existsSync(overrides)) {
  for (const f of fs.readdirSync(overrides)) {
    if (!fs.existsSync(path.join(ROOT, 'assets', f))) errors.push(`i18n/en-assets/${f} replaces nothing in assets/`);
    fs.copyFileSync(path.join(overrides, f), path.join(OUT, 'assets', f));
  }
}

if (mode === '--extract') {
  for (const k of missing.keys()) dict[k] = '';
  fs.writeFileSync(DICT_FILE, JSON.stringify(dict, null, 1) + '\n');
  console.log(`added ${missing.size} untranslated strings to i18n/en.json`);
  process.exit(0);
}
if (missing.size) {
  errors.push(`${missing.size} strings have no English translation in i18n/en.json (run: node i18n/build.mjs --extract):`);
  for (const [k, f] of missing) errors.push(`  ${f}: ${k}`);
}
if (mode === '--check') {
  const unused = Object.keys(dict).filter((k) => !used.has(k));
  if (unused.length) errors.push(`${unused.length} translations in i18n/en.json are no longer used:`, ...unused.map((k) => '  ' + k));
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`built ${path.relative(ROOT, OUT)} (${used.size} strings translated)`);
