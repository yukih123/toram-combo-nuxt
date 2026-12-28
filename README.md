# Toram Combo Calculator

Combo MP calculator for the mobile MMORPG "Toram Online".

**Site: https://toram-combo.netlify.app/**

Nuxt 4 / Vue 3 / TypeScript / Element Plus rewrite of [toram-combo](https://github.com/yukih123/toram-combo).
For the specification, see the [wiki](https://github.com/yukih123/toram-combo-nuxt/wiki).

## Development

Requires Node.js 24 (`nvm use`).

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
npm run typecheck
npm run lint       # lint:fix to auto-fix
npm run generate   # static site in .output/public
```

## Structure

- `app/data/` — skills, effects, changelog and site info. Edit `skills.ts` to add skills.
- `app/utils/combo.ts` — MP / combo point / duplicate rules (pure functions)
- `app/composables/useCombo.ts` — form state
- `app/components/ComboForm.vue` — calculator UI
