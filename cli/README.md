# hop-ui

Add [Hop UI](https://github.com/psyduckbuilds/hop-ui) components to a React project.

```bash
npx hop-ui list
npx hop-ui add step-tray action-button
npx hop-ui add --all
```

Each component is copied into your components folder as source you own. The CLI also installs `motion` and `lucide-react` with your package manager and adds the `--hop-*` colour tokens to your global CSS.

Options: `--dir`, `--css`, `--overwrite`, `--no-install`, `--registry`.

The registry uses the shadcn format, so `npx shadcn@latest add psyduckbuilds/hop-ui/<name>` works too.

## Publishing

```bash
cd cli
npm publish
```
