'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n');
const entry = read('index.html');
const output = entry
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g, (_, file) => '<script>' + read(file) + '</script>');
if (output.includes('<script src=') || output.includes('rel="stylesheet"') ||
    (output.match(/<script>/g) || []).length < 3) {
  throw new Error('Check script and stylesheet references in index.html before bundling.');
}
if (process.argv.includes('--check')) {
  if (output !== read('Puzzle-Vault.html')) {
    throw new Error('The offline copy has changed. Run node tools/build-offline.cjs to rebuild it.');
  }
  console.log('The standalone game matches the editable source.');
} else {
  fs.writeFileSync(path.join(root, 'Puzzle-Vault.html'), output);
  console.log('Built Puzzle-Vault.html');
}
