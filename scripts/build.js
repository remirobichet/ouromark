// Builds dist/ from src/ouromark.html and installer/index.html. No dependencies.
//
//   dist/ouromark.html  the tool page, not configured yet (it then asks for its destination)
//   dist/index.html     the installer, with the tool page embedded

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);

/** The installer fills this placeholder in the tool page with the bookmark's configuration. */
export const CONFIG_PLACEHOLDER = '__OUROMARK_CONFIG__';

/** Returns the content of the page's single inline <script> (data blocks with a type are ignored). */
export function inlineScript(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (scripts.length !== 1) {
    throw new Error(`Expected exactly one inline <script>, found ${scripts.length}.`);
  }
  return scripts[0][1];
}

/** CSP source expression for an inline script: 'sha256-<base64>'. */
export function scriptHash(source) {
  return 'sha256-' + createHash('sha256').update(source, 'utf8').digest('base64');
}

/** Allows the page's inline script, and only it, by writing its hash into the CSP. */
export function pinScript(html) {
  return replaceOnce(html, '__SCRIPT_HASH__', scriptHash(inlineScript(html)));
}

/** Fills the tool page's version, then pins its final script. */
export function buildPage(html, { version }) {
  const page = pinScript(replaceOnce(html, '__VERSION__', version));
  if (page.split(CONFIG_PLACEHOLDER).length !== 2) {
    throw new Error(`Expected ${CONFIG_PLACEHOLDER} exactly once in the tool page.`);
  }
  return page;
}

/**
 * Embeds the tool page into the installer as a JSON string.
 * Escaping "<" keeps "</script>" and "<!--" in the page from closing the installer's tag.
 */
export function embedPage(installerHtml, pageHtml) {
  const json = JSON.stringify(pageHtml).replaceAll('<', '\\u003c');
  return replaceOnce(installerHtml, '__OUROMARK_PAGE__', json);
}

/** Embeds the tool page, then pins the installer's own script. */
export function buildInstaller(installerHtml, pageHtml) {
  return pinScript(embedPage(installerHtml, pageHtml));
}

function replaceOnce(text, placeholder, value) {
  const parts = text.split(placeholder);
  if (parts.length !== 2) {
    throw new Error(`Expected ${placeholder} exactly once, found it ${parts.length - 1} times.`);
  }
  return parts[0] + value + parts[1];
}

/** Reads a source file with LF line endings, as browsers see it when they hash a script. */
export async function readSource(path) {
  return (await readFile(new URL(path, ROOT), 'utf8')).replaceAll('\r\n', '\n');
}

async function main() {
  const { version } = JSON.parse(await readSource('package.json'));
  const page = buildPage(await readSource('src/ouromark.html'), { version });
  const installer = buildInstaller(await readSource('installer/index.html'), page);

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
