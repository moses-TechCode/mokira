import { resolve, sep } from 'node:path';
import { compile, scan, unknownClasses } from './compiler.js';

const ID = '\0litestyle.css';

// Serves `mokira/css` from the classes in your source, in dev and in builds.
export default function liteStyle({ content = ['index.html', 'src'], config } = {}) {
  let paths = [], logger;
  const warned = new Set();
  const inContent = file => paths.some(p => resolve(file) === p || resolve(file).startsWith(p + sep));
  return {
    name: 'litestyle', enforce: 'pre',
    configResolved(c) { paths = content.map(p => resolve(c.root, p)); logger = c.logger; },
    resolveId(source) { if (source === 'mokira/css') return ID; },
    load(id) {
      if (id !== ID) return;
      for (const cls of unknownClasses(paths, config)) {
        if (!warned.has(cls)) logger.warn(`[litestyle] unknown utility "${cls}"`);
        warned.add(cls);
      }
      return compile(paths.flatMap(scan), config);
    },
    configureServer(server) {
      server.watcher.add(paths);
      const refresh = file => {
        const mod = server.moduleGraph.getModuleById(ID);
        if (mod && inContent(file)) server.reloadModule(mod);
      };
      server.watcher.on('add', refresh).on('unlink', refresh);
    },
    handleHotUpdate({ file, server, modules }) {
      const mod = server.moduleGraph.getModuleById(ID);
      if (!mod || !inContent(file)) return;
      server.moduleGraph.invalidateModule(mod);
      return [...modules, mod];
    }
  };
}
