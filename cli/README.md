# hop-ui

Add [Hop UI](https://hop-ui.pages.dev) components to a React project.

> Not on npm yet. From a clone, use `node cli/bin/hop-ui.mjs` in place of `npx hop-ui`.

```bash
npx hop-ui list
npx hop-ui add step-tray action-button
npx hop-ui add --all
```

Each component is copied into your components folder as source you own. The CLI also installs `motion` and `lucide-react` with your package manager and adds the `--hop-*` colour tokens to your global CSS.

Options: `--dir`, `--css`, `--overwrite`, `--no-install`, `--registry`.

The registry uses the shadcn format, so `npx shadcn@latest add https://hop-ui.pages.dev/r/<name>.json` works too.

## Publishing

```bash
cd cli
npm publish
```
