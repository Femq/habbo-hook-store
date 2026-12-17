# Registry format

`registry.json` at the root of this repo is the list the in-game Store reads. This page is the exact format.

## Example
An illustrative registry with one plugin (the `sha256` must be the real hash of the file at `url`; fill it with `node scripts/hash.js`):

```json
{
  "schema": 1,
  "name": "Habbo Hook Store",
  "plugins": [
    {
      "id": "example-plugin",
      "name": "Example Plugin",
      "author": "Femq",
      "version": "1.0.0",
      "description": "One line for the card.",
      "icon": "plugins/example-plugin/icon.png",
      "longDescription": "Shown in the details. Line breaks are kept.",
      "images": [
        "plugins/example-plugin/card.png"
      ],
      "url": "plugins/example-plugin/example-plugin.hook",
      "sha256": "<64 hex characters>",
      "source": "https://github.com/you/example-plugin",
      "permissions": {
        "send": false,
        "sends": [],
        "injects": []
      },
      "minExtVersion": "1.9.1",
      "builds": [
        "*"
      ],
      "changelog": [
        {
          "version": "1.0.0",
          "date": "2026-12-04",
          "notes": [
            "First release"
          ]
        }
      ]
    }
  ]
}
```

The files for that entry sit in the repo like this:

```
registry.json
plugins/example-plugin/example-plugin.hook
plugins/example-plugin/card.png
plugins/example-plugin/icon.png
```

## Top level
| Field | Required | Meaning |
|---|---|---|
| `schema` | yes | Always `1` |
| `name` | no | Shown by tools that read the list |
| `plugins` | yes | The approved list. `[]` means an empty store |

## Plugin entry
| Field | Required | Meaning |
|---|---|---|
| `id` | yes | The plugin's `@id`: 2-63 chars of `a-z 0-9 . _ -`, unique in the list |
| `name` | yes | Card title (60 chars) |
| `author` | no | Shown on the card (60 chars) |
| `version` | yes | Semantic version (`1.2.3`), equal to the file's `@version`. Bump it for every change; this is how the client knows there is an update |
| `description` | no | One line for the card (200 chars) |
| `longDescription` | no | The full text in the details view. Line breaks are kept (8000 chars) |
| `images` | no | Up to 6 PNG/JPG paths or https URLs. The first is the card image. 360×168 looks best |
| `icon` | no | The plugin's icon in the Store: a path relative to `registry.json` such as `plugins/<id>/icon.png`, an `https://` URL, or a `data:image/...` URI. PNG/JPG/WebP/GIF/SVG, max 128 KB. A square 40×40–64×64 image with a transparent background looks best. Without it the Store shows a beveled badge with the first letter of the name. Standalone `.js` / `.hook` plugins can also set `// @icon` in their header |
| `url` | yes | The plugin file (`.hook`): a path relative to `registry.json`, or an absolute https URL |
| `sha256` | yes | Lowercase hex SHA-256 of the exact bytes at `url` |
| `source` | yes | Public GitHub repo with the plugin's source, `https://github.com/<user>/<repo>`. Shown as **View source** in the Store |
| `permissions` | no | What the plugin does, shown before install. See below |
| `minExtVersion` | no | Oldest Habbo Hook version that can run it |
| `builds` | no | `["*"]` (default) or client build numbers such as `["134"]`. A mismatch only shows a warning |
| `changelog` | no | Newest first: `{ "version", "date", "notes": ["..."] }` |

### `permissions`
| Field | Meaning |
|---|---|
| `send` | `true` if the plugin sends packets (it has `@permissions send` in its header) |
| `sends` | The packet names it may send. Must match the header's `@sends`; required when `send` is true |
| `injects` | The packet names it may show to the player's own client (`@injects`) |
| `rate` | Typical packets per second, shown to the user (the user's own rate limits always apply) |

A plugin that only reads packets uses `"permissions": { "send": false }` (or leaves it out).

A plugin that sends:

```json
{
  "id": "example-send",
  "name": "Example Send",
  "author": "Femq",
  "version": "1.0.0",
  "description": "A plugin that sends one packet.",
  "url": "plugins/example-send/example-send.hook",
  "sha256": "<64 hex characters>",
  "source": "https://github.com/you/example-send",
  "permissions": {
    "send": true,
    "sends": [
      "AvatarExpression"
    ],
    "rate": 1
  }
}
```

## What the client checks before installing
The install is refused when:
- the downloaded file's SHA-256 differs from `sha256`;
- the file's `@id` or `@version` differ from the entry;
- the file asks for `send` but `permissions.send` is not `true`, or its `@sends` / `@injects` list a packet the entry does not;
- the plugin is larger than 512 kB;
- the extension is older than `minExtVersion`.

Entries without `id`, `name`, `version`, `url` or `sha256` are skipped by the client.

## Folder convention
```
registry.json
plugins/<id>/<id>.hook     the plugin (one file)
plugins/<id>/card.png      images, referenced from "images"
plugins/<id>/icon.png      optional icon, referenced from "icon"
```
Use paths relative to `registry.json` so the list keeps working from a fork or a different URL.

## .hook files
Plugins ship as `.hook` only: the source packed into one compressed container (`HOOK/1` header + deflate + base64). Build with `node scripts/pack.js <source.js> -o plugins/<id>/<id>.hook`. Point `url` at the `.hook`; `sha256` is taken over the delivered `.hook` file. The client and `validate.js` decode it and still check `@id` / `@version`. It only deters casual reading; page code is recoverable.

## Tools
- `node scripts/hash.js` rewrites the `sha256` of every entry whose `url` is a local path (or `node scripts/hash.js <file>` prints one hash).
- `node scripts/pack.js <source.js> -o plugins/<id>/<id>.hook` packs a plugin into its `.hook`.
- `node scripts/validate.js` checks everything above that can be checked offline: JSON, required fields, unique ids, a GitHub `source`, files, images and icons exist, hash, `@id` / `@version`, and that a sending plugin declares `send`.
