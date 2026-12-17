# Contributing a plugin

Plugins run in the game page, so every submission is read by a maintainer before it is listed. This page is the whole process.

## The flow
```
you                              maintainer                       players
 │ fork + add plugin + entry        │                                │
 ├─ pull request ─────────────────► │ read the code, check the entry │
 │                                  │ merge                          │
 │                                  ├─ registry.json on main ───────►│ Store shows the plugin
 │                                  │                                │ (Install / Update)
```
1. **Submit**: fork, add your plugin and its registry entry, open a pull request.
2. **Review**: a maintainer reads the code and checks the entry. They may ask for changes.
3. **Approve**: the maintainer merges. Only merged plugins are in the list.
4. **Appears in the Store**: the extension reads `registry.json` from `main`, so players see the plugin the next time they open or refresh the Store (GitHub caches raw files for a few minutes). Players who already installed it see an **Update** when a newer `version` is merged.

## Rules
- One `.hook` file packed from a JavaScript source with a `// ==HabboPlugin==` header. Max 512 kB. New to this? Read the [plugin-building guide](https://github.com/Femq/habbo-hook/blob/main/docs/PLUGIN-GUIDE.md).
- Public source: put the plugin's source in a public GitHub repo and set `source` in the entry to it. The `.hook` must be built from that source.
- Readable code only: no minified or obfuscated code, no dynamic code loading, no remote scripts, no hidden network calls.
- Declare what it needs. If it sends packets set `permissions.send` to `true`, list them in `permissions.sends`, and match `@permissions send` / `@sends` in the file header. The client refuses a file that asks for more than its entry lists.
- `id` and `version` in the entry equal `@id` and `@version` in the file. Use semantic versions and bump the version on every change.
- Nothing that harms other players, breaks hotel rules, or collects personal data. No Habbo assets.
- One plugin per pull request keeps review quick.

## Walkthrough: submit a plugin
```
git clone https://github.com/<you>/habbo-hook-store && cd habbo-hook-store
git checkout -b add-my-plugin

mkdir plugins/my-plugin
node scripts/pack.js ~/my-plugin.js -o plugins/my-plugin/my-plugin.hook   # the plugin
cp ~/card.png plugins/my-plugin/card.png             # optional image, 360x168
cp ~/icon.png plugins/my-plugin/icon.png             # optional icon, 40x40-64x64; set "icon": "plugins/my-plugin/icon.png"
```
Point `url` at the `.hook`. Add the entry to the `plugins` list in `registry.json` (copy the one in [docs/FORMAT.md](docs/FORMAT.md) and edit it), then:
```
node scripts/hash.js        # fills in sha256 for every local entry
node scripts/validate.js    # must print: registry.json ok (1 plugin)
git add -A && git commit -m "Add my-plugin" && git push -u origin add-my-plugin
```
Open the pull request and tick the checklist.

## Updating a plugin
Edit your source, bump `@version` in it and `version` in the entry, add a changelog item, re-pack the `.hook`, run `node scripts/hash.js` and `node scripts/validate.js`, and open a pull request.

## Removing a plugin
Delete its entry (and files) in a pull request. Players who have it keep what they installed; it just stops being listed.

## Testing before you submit
Import the file in Habbo Hook (Mod Tools → Plugins → Import plugin) and try it on a real hotel. Check its row for errors and that the permissions dialog lists what you expect.
