// node scripts/hash.js [file ...]: prints the SHA-256 of each file; with no arguments, rewrites every local entry in registry.json.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const files = process.argv.slice(2);
if (files.length) { for (const f of files) console.log(sha(f), f); process.exit(0); }
const file = path.join(__dirname, '..', 'registry.json'), reg = JSON.parse(fs.readFileSync(file, 'utf8'));
for (const e of reg.plugins) {
  if (!e.url || /^https?:/i.test(e.url)) continue;
  e.sha256 = sha(path.join(path.dirname(file), e.url)); console.log(e.id, e.sha256);
}
fs.writeFileSync(file, JSON.stringify(reg, null, 2) + '\n');
