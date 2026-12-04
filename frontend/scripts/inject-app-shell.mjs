import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_SHELL_STYLES, HOME_APP_SHELL } from './app-shell-html.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const path = join(root, 'index.html');
let html = readFileSync(path, 'utf8');

if (html.includes('id="app-shell-css"')) {
  html = html.replace(
    /<style id="app-shell-css">[\s\S]*?<\/style>/,
    `<style id="app-shell-css">${APP_SHELL_STYLES}</style>`,
  );
} else {
  html = html.replace('</head>', `    <style id="app-shell-css">${APP_SHELL_STYLES}</style>\n  </head>`);
}

if (html.includes('<!--app-shell-start-->')) {
  html = html.replace(/<!--app-shell-start-->[\s\S]*?<!--app-shell-end-->/, HOME_APP_SHELL);
} else if (html.includes('<div id="root"></div>')) {
  html = html.replace('<div id="root"></div>', `<div id="root">${HOME_APP_SHELL}</div>`);
} else {
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>(\s*<script)/,
    `<div id="root">${HOME_APP_SHELL}</div>$1`,
  );
}

writeFileSync(path, html);
console.log('Injected home app shell into index.html');
