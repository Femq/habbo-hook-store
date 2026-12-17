# Habbo Hook Store

The approved plugin store for [Habbo Hook](https://github.com/Femq/habbo-hook). Only plugins listed in [`registry.json`](registry.json) can be installed from the in-game Store. Listed now: Click Tool, Hook Tools, and Room Radar (Habbo Hook plugins).

## Use it
In Habbo Hook open Mod Tools → Plugins → **Store**. It reads this repo's `registry.json` and shows every approved plugin with its description, images, permissions and changelog. **Install** downloads the file, checks it against the SHA-256 in the registry and loads it like an imported plugin; a newer `version` in the registry shows as **Update**.

## Submit a plugin
1. Fork this repo, pack your plugin (`node scripts/pack.js my-plugin.js -o plugins/<id>/<id>.hook`) and add the `.hook` (plus images and, optionally, an `icon.png` referenced by `"icon"` in `registry.json`).
2. Add an entry to `registry.json` ([format and example](docs/FORMAT.md)) and run `node scripts/hash.js`.
3. Run `node scripts/validate.js`, then open a pull request using the template.
4. A trusted maintainer reviews the code and merges.
5. After the merge the plugin appears in everyone's Store automatically, because the extension reads this repo's `registry.json`.

Details, rules and a worked walkthrough: [CONTRIBUTING.md](CONTRIBUTING.md). New to writing plugins? See the [plugin-building guide](https://github.com/Femq/habbo-hook/blob/main/docs/PLUGIN-GUIDE.md).

## Layout
```
registry.json       the approved list (schema 1)
plugins/<id>/       each plugin's .hook, images and optional icon
docs/FORMAT.md      the exact registry format, with examples
scripts/            pack.js (make a .hook), hash.js (fill sha256), validate.js (check the registry)
.github/            pull request template
docs/CHECKS.md      optional automatic check for pull requests
```
