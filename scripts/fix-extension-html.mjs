import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outputFile = path.join(projectRoot, 'dist', 'extension', 'browser', 'index.html');

if (!existsSync(outputFile)) {
  console.error(`[fix-extension-html] Arquivo não encontrado: ${outputFile}`);
  process.exit(1);
}

const html = await readFile(outputFile, 'utf8');
const fixedHtml = html
  .replace(/ media="print" onload="this\.media='all'"/g, ' media="all"')
  .replace(/ onload="[^"]*"/g, '');

if (fixedHtml !== html) {
  await writeFile(outputFile, fixedHtml, 'utf8');
  console.log('[fix-extension-html] index.html ajustado para remover handlers inline bloqueados pelo CSP.');
} else {
  console.log('[fix-extension-html] Nenhuma alteração necessária.');
}
