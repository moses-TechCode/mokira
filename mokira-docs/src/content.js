import { parse } from './utils/markdown';

const files = import.meta.glob('./content/*.md', { eager: true, query: '?raw', import: 'default' });
export const docs = Object.keys(files).sort().flatMap(k => parse(files[k]));
export const groups = [
  ['Start', ['introduction', 'setup', 'components', 'events-and-forms']],
  ['State', ['hooks', 'effects-and-custom-hooks', 'context']],
  ['Features', ['router', 'litestyle', 'configuration', 'offline-use']],
  ['Reference', ['other-apis', 'limitations', 'troubleshooting']]
];
