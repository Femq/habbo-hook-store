// Shared .hook container helpers (Node). A .hook is a compressed plugin file:
//   HOOK/1 {"id":"...","version":"...","api":N[,"icon":"..."]}\n<base64 deflate-raw of the .js source>
// It is a deterrent against casual reading, not real protection.
const zlib = require('zlib');
const MAGIC = 'HOOK/1';

function headerMeta(source) {
  const m = /\/\/\s*==HabboPlugin==\s*\r?\n([\s\S]*?)\/\/\s*==\/HabboPlugin==/.exec(source);
  const meta = {};
  if (m) for (const line of m[1].split(/\r?\n/)) { const x = /^\s*\/\/\s*@([A-Za-z]+)\s+(.*?)\s*$/.exec(line); if (x) meta[x[1].toLowerCase()] = x[2]; }
  return meta;
}
// Same rule as the client's safeIcon: an https:// URL (max 2048 chars) or a data:image/... URI.
const ICON_MAX = 64 * 1024;
function safeIcon(v) {
  v = String(v || '').trim(); if (!v) return null;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)[;,]/i.test(v)) {
    const b64 = /;base64,/i.test(v), n = b64 ? Math.floor((v.length - v.indexOf(',') - 1) * 3 / 4) : v.length;
    return n <= ICON_MAX && v.length <= ICON_MAX * 1.4 + 64 ? v : null;
  }
  if (/^https:\/\/[^\s"'<>\\]+$/i.test(v) && v.length <= 2048) return v;
  return null;
}

function pack(source, meta) {
  const comp = zlib.deflateRawSync(Buffer.from(source, 'utf8'), { level: 9 });
  return `${MAGIC} ${JSON.stringify(meta)}\n${comp.toString('base64')}\n`;
}
function unpack(text) {
  if (!text.startsWith(MAGIC + ' ')) throw new Error('not a .hook file');
  const nl = text.indexOf('\n'); if (nl < 0) throw new Error('bad .hook file');
  const meta = JSON.parse(text.slice(MAGIC.length, nl).trim());
  const source = zlib.inflateRawSync(Buffer.from(text.slice(nl + 1).replace(/\s+/g, ''), 'base64')).toString('utf8');
  return { meta, source };
}
module.exports = { MAGIC, headerMeta, pack, unpack, safeIcon };
