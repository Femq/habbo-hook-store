# Automatic checks on pull requests

`node scripts/validate.js` can run on every pull request so maintainers see a green or red check before merging. Pushing a workflow file needs a token with the `workflow` scope:

```
gh auth refresh -s workflow
```

Then save this as `.github/workflows/validate.yml`, commit and push:

```yaml
name: Validate registry
on:
  pull_request:
  push:
    branches: [main]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: node scripts/validate.js
```

Optionally make it required: Settings → Branches → add a rule for `main` → require the **validate** check.
