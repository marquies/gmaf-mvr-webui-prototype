import config from '../../../config/config';
import { pluginImports } from './pluginLoader';

const configuredPaths = Object.values(config.plugins)
  .flatMap((type) => Object.values(type.paths || {}))
  .map((path) => path.replace(/^\//, '').replace(/\.jsx$/, ''));

test.each(configuredPaths)('configured plugin %s is importable and has a default export', async (path) => {
  expect(pluginImports[path]).toBeDefined();
  const module = await pluginImports[path]();
  expect(typeof module.default).toBe('function');
});
