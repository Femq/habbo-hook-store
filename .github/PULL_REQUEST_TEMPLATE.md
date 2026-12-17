## Plugin
Name / id / version:

Source (public GitHub repo):

What it does:

## Checklist
- [ ] I tested it in the client
- [ ] `source` points at a public GitHub repo and the `.hook` is built from it
- [ ] Permissions are declared (`permissions.send`, `sends`, `injects`) and match the file header
- [ ] `sha256` is filled (`node scripts/hash.js`) and `node scripts/validate.js` passes
- [ ] `id` and `version` match `@id` and `@version` in the file
- [ ] Optional `icon` points at an image in the plugin folder (e.g. `plugins/<id>/icon.png`, max 128 KB) or an `https://` URL
- [ ] Code is readable: no obfuscation or minification, no remote code, no hidden network calls
- [ ] No Habbo assets and no personal data collected
- [ ] Changelog entry added (for updates, the version is bumped)
