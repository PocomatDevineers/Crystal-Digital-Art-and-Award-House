import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read all module files and compose paths manually
const modulesDir = path.join(__dirname, 'src', 'swagger', 'modules');
const files = fs.readdirSync(modulesDir).filter(f => f.endsWith('.js'));

let allPaths = {};
for (const file of files) {
  const modulePath = path.join(modulesDir, file);
  const mod = await import('file:///' + modulePath.replace(/\\/g, '/'));
  const routes = mod.default;
  for (const route of routes) {
    const { path, ...methods } = route;
    if (!allPaths[path]) allPaths[path] = {};
    Object.assign(allPaths[path], methods);
  }
}
console.log('Total paths:', Object.keys(allPaths).length);
console.log('Paths:', Object.keys(allPaths).sort());