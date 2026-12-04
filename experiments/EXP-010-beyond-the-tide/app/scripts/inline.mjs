import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
let html = await fs.readFile(path.join(root, 'dist/index.html'), 'utf8');
const scriptTag = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const styleTag = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/);
if (!scriptTag || !styleTag) throw new Error('Could not locate built JavaScript and CSS assets.');

const jsPath = path.join(root, 'dist', scriptTag[1].replace(/^\//, ''));
const cssPath = path.join(root, 'dist', styleTag[1].replace(/^\//, ''));
const js = (await fs.readFile(jsPath, 'utf8')).replace(/<\/script/gi, '<\\/script');
const css = (await fs.readFile(cssPath, 'utf8')).replace(/<\/style/gi, '<\\/style');
html = html.replace(styleTag[0], () => `<style>${css}</style>`);
html = html.replace(scriptTag[0], () => `<script type="module">${js}</script>`);

const license = await fs.readFile(path.join(root, 'node_modules/three/LICENSE'), 'utf8');
html = html.replace('</head>', `<!--\nThree.js license:\n${license}\n-->\n</head>`);
const output = path.resolve(root, '..', 'Beyond-Dreams.html');
await fs.writeFile(output, html);
const stat = await fs.stat(output);
console.log(`Single-file dream: ${output} (${(stat.size / 1024).toFixed(1)} KiB)`);
