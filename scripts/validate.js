// node scripts/validate.js: checks registry.json (JSON, required fields, unique ids, local files and their sha256, optional icons).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), errors = [];
const fail = m => errors.push(m);
let reg;
try { reg = JSON.parse(fs.readFileSync(path.join(root, 'registry.json'), 'utf8')); } catch (e) { console.error('registry.json is not valid JSON: ' + e.message); process.exit(1); }
if (reg.schema !== 1) fail('schema must be 1');
if (!Array.isArray(reg.plugins)) fail('"plugins" must be a list');
const seen = new Set(), ID = /^[a-z0-9][a-z0-9._-]{1,62}$/, SEMVER = /^\d+\.\d+\.\d+(-[\w.]+)?$/;
for (const e of Array.isArray(reg.plugins) ? reg.plugins : []) {
  const t = `[${e && e.id}]`;
  if (!e || typeof e !== 'object') { fail('entry is not an object'); continue; }
  if (!ID.test(e.id || '')) fail(`${t} invalid id`);
  if (seen.has(e.id)) fail(`${t} duplicate id`); seen.add(e.id);
  for (const k of ['name', 'version', 'url', 'sha256']) if (!e[k] || typeof e[k] !== 'string') fail(`${t} missing ${k}`);
  if (e.version && !SEMVER.test(e.version)) fail(`${t} version must look like 1.2.3`);
  if (e.sha256 && !/^[0-9a-f]{64}$/i.test(e.sha256)) fail(`${t} sha256 must be 64 hex characters`);
  if (e.permissions && typeof e.permissions !== 'object') fail(`${t} permissions must be an object`);
  if (e.permissions && e.permissions.send && !(e.permissions.sends || []).length) fail(`${t} permissions.send needs a "sends" list`);
  for (const k of ['images', 'builds', 'changelog']) if (e[k] != null && !Array.isArray(e[k])) fail(`${t} ${k} must be a list`);
  const local = u => u && !/^https?:/i.test(u);
  for (const img of e.images || []) if (local(img) && !fs.existsSync(path.join(root, img))) fail(`${t} image not found: ${img}`);
  if (e.icon != null) {
    const ic = e.icon, show = JSON.stringify(typeof ic === 'string' ? ic.slice(0, 80) : ic);
    if (typeof ic !== 'string' || !ic.trim()) fail(t + ' icon must be a non-empty string');
    else if (/^https:/i.test(ic)) {
      if (!/^https:\/\/[^\s"'<>\\]+$/i.test(ic) || ic.length > 2048) fail(t + ' icon URL must be https:// with no spaces or quotes, max 2048 characters: ' + show);
    } else if (/^data:/i.test(ic)) {
      if (!/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)[;,]/i.test(ic) || ic.length > 92000) fail(t + ' icon data URI must be data:image/(png|jpeg|jpg|webp|gif|svg+xml), max 92000 characters');
    } else if (/^[a-z][a-z0-9+.-]*:/i.test(ic) || /^[\/\\]/.test(ic) || ic.includes('\\') || ic.split('/').includes('..')) {
      fail(t + ' icon must be a path inside the repo (e.g. plugins/<id>/icon.png), an https:// URL, or a data:image/... URI: ' + show);
    } else if (!/\.(png|jpe?g|webp|gif|svg)$/i.test(ic)) {
      fail(t + ' icon must be a .png, .jpg, .jpeg, .webp, .gif or .svg file: ' + show);
    } else {
      const f = path.resolve(root, ic);
      if (!f.startsWith(path.resolve(root) + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) fail(t + ' icon not found: ' + ic);
      else if (fs.statSync(f).size > 131072) fail(t + ' icon is over 128 kB: ' + ic);
    }
  }
  if (!/^https:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\/\S*)?$/i.test(String(e.source || ''))) fail(`${t} source must be a public https://github.com/<user>/<repo> URL`);
  if (e.url && !/\.hook$/i.test(e.url)) fail(`${t} url must point at a .hook file`);
  if (local(e.url)) {
    const f = path.join(root, e.url);
    if (!fs.existsSync(f)) { fail(`${t} file not found: ${e.url}`); continue; }
    const buf = fs.readFileSync(f), raw = buf.toString('utf8');
    if (buf.length > 512 * 1024) fail(`${t} file is over 512 kB`);
    if (crypto.createHash('sha256').update(buf).digest('hex') !== String(e.sha256).toLowerCase()) fail(`${t} sha256 does not match ${e.url} (run node scripts/hash.js)`);
    let txt = raw;
    if (/\.hook$/i.test(e.url)) {
      try { const u = require('./hook-format').unpack(raw); txt = u.source; if (u.meta.id !== e.id || u.meta.version !== e.version) fail(`${t} .hook header says ${u.meta.id} ${u.meta.version}`); }
      catch (err) { fail(`${t} bad .hook file: ${err.message}`); continue; }
    }
    const id = (txt.match(/^\/\/\s*@id\s+(\S+)/m) || [])[1], ver = (txt.match(/^\/\/\s*@version\s+(\S+)/m) || [])[1];
    if (id !== e.id) fail(`${t} file @id is "${id}"`);
    if (ver !== e.version) fail(`${t} file @version is "${ver}", entry says "${e.version}"`);
    const wantsSend = /^\/\/\s*@permissions\b.*\bsend\b/m.test(txt);
    if (wantsSend && !(e.permissions && e.permissions.send)) fail(`${t} file asks to send but permissions.send is not set`);
  } else if (!/^https:/i.test(e.url || '')) fail(`${t} url must be relative or https`);
}
if (errors.length) { console.error(errors.map(x => '✗ ' + x).join('\n')); process.exit(1); }
console.log(`registry.json ok (${seen.size} plugin${seen.size === 1 ? '' : 's'})`);
