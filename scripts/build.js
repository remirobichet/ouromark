// Builds dist/ from src/ouromark.html and installer/index.html. No dependencies.
//
//   dist/ouromark.html  the tool page, ready to be stored in a bookmark
//   dist/index.html     the installer, with the tool page embedded

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);

/** Returns the content of the page's single inline <script>. */
export function inlineScript(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (scripts.length !== 1) {
    throw new Error(`Expected exactly one inline <script> in the tool page, found ${scripts.length}.`);
  }
  return scripts[0][1];
}

/** CSP source expression for an inline script: 'sha256-<base64>'. */
export function scriptHash(source) {
  return 'sha256-' + createHash('sha256').update(source, 'utf8').digest('base64');
}

/** Fills the tool page's placeholders: version, then the hash of its final script. */
export function buildPage(html, { version }) {
  const withVersion = replaceOnce(html, '__VERSION__', version);
  return replaceOnce(withVersion, '__SCRIPT_HASH__', scriptHash(inlineScript(withVersion)));
}

/**
 * Embeds the tool page into the installer as a JSON string.
 * Escaping "<" keeps "</script>" and "<!--" in the page from closing the installer's tag.
 */
export function embedPage(installerHtml, pageHtml) {
  const json = JSON.stringify(pageHtml).replaceAll('<', '\\u003c');
  return replaceOnce(installerHtml, '__OUROMARK_PAGE__', json);
}

function replaceOnce(text, placeholder, value) {
  const parts = text.split(placeholder);
  if (parts.length !== 2) {
    throw new Error(`Expected ${placeholder} exactly once, found it ${parts.length - 1} times.`);
  }
  return parts[0] + value + parts[1];
}

async function main() {
  const read = path => readFile(new URL(path, ROOT), 'utf8');
  const { version } = JSON.parse(await read('package.json'));

  const page = buildPage(await read('src/ouromark.html'), { version });
  const installer = embedPage(await read('installer/index.html'), page);

  const dist = new URL('dist/', ROOT);
  await mkdir(dist, { recursive: true });
  await writeFile(new URL('ouromark.html', dist), page);
  await writeFile(new URL('index.html', dist), installer);

  const kb = text => (Buffer.byteLength(text) / 1024).toFixed(1) + ' KB';
  console.log(`Ouromark ${version}`);
  console.log(`  dist/ouromark.html  ${kb(page)}`);
  console.log(`  dist/index.html     ${kb(installer)}`);
}

if (import.meta.main) {
  await main();
}
