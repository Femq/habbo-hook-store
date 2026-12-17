#!/usr/bin/env node
// node scripts/pack.js <file.js> -o plugins/<id>/<id>.hook   pack a plugin source into its .hook (the store ships .hook only)
const fs = require('fs'), path = require('path');
const { pack, unpack, headerMeta, safeIcon } = require('./hook-format');

function packFile(js, out) {
  const source = fs.readFileSync(js, 'utf8');
  const h = headerMeta(source);
  if (!h.id || !h.version) throw new Error(`${js}: missing @id or @version`);
  const meta = { id: h.id, version: h.version, api: Number(h.api || 1) };
  const icon = safeIcon(h.icon);
  if (icon) meta.icon = icon;
  else if (h.icon) console.warn(`${js}: @icon ignored (use an https:// URL or a data:image/... URI)`);
  const text = pack(source, meta);
  if (unpack(text).source !== source) throw new Error(`${js}: round-trip mismatch`);
  out = out || js.replace(/\.js$/i, '') + '.hook';
  fs.writeFileSync(out, text);
  console.log(`${path.relative(process.cwd(), out)}  (${source.length} -> ${text.length} bytes)`);
}

const args = process.argv.slice(2), o = args.indexOf('-o');
if (!args[0] || args[0] === '-o' || (o > 0 && !args[o + 1])) { console.error('usage: node scripts/pack.js <file.js> -o plugins/<id>/<id>.hook'); process.exit(1); }
packFile(args[0], o > 0 ? args[o + 1] : null);
