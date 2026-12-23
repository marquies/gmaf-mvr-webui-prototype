# GMAF Webview

This is a web-based Frontend for the GMAF (Generic Multimedia Analysis Framework). It uses the REST Api of the GMAF Service.

## Development

Requires Node.js 20.19+ or 22.12+ (CI uses 22). Install the locked dependencies with

```sh
npm ci
```

`npm start` (or `npm run dev`) starts the Vite dev server on
[http://localhost:3000](http://localhost:3000); set `PORT` to use another port. The app expects the
GMAF REST API at `baseUrl` in `src/config/config.js` (default
`http://localhost:8242/gmaf/gmafApi`).

`npm run build` writes the production bundle to `build/`; `npm run preview` serves that bundle on
port 4173.

## Plugins

`src/components/plugins/registry/pluginLoader.js` lists every loadable plugin module in
`pluginImports`, keyed by its path below `src/components/plugins`. `config.plugins.*.paths` in
`src/config/config.js` must point to a key in that list; `pluginImports.test.js` checks this.

## Testing & CI

```sh
npm run lint
npm test
npm run build
```

Tests use Jest (`jest.config.cjs`) and React Testing Library and live next to the code as
`src/**/*.test.js(x)`. Shared setup is in `src/setupTests.js`; API calls and external integrations
are mocked, so no running GMAF service is required.

GitHub Actions runs the same three commands (`.github/workflows/ci.yml`) on pushes to `master` and
on all pull requests. Lint errors, test failures and build errors fail CI; lint warnings do not.
