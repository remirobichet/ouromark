// Builds dist/ from src/ouromark.html and installer/index.html. No dependencies.
//
//   dist/ouromark.html  the tool page, not configured yet (it then asks for its destination)
//   dist/index.html     the installer, with the tool page embedded

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);

/** The installer fills this placeholder in the tool page with the bookmark's configuration. */
export const CONFIG_PLACEHOLDER = '__OUROMARK_CONFIG__';

/** The build replaces this comment, in the <style> of both pages, with the design system (src/theme.css). */
export const THEME_PLACEHOLDER = '/* __OUROMARK_THEME__ */';

/** Shrinks CSS: no comments, no needless whitespace. Enough for the hand-written theme. */
export function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

/** Inserts the design system into a page. */
export function insertTheme(html, theme) {
  return replaceOnce(html, THEME_PLACEHOLDER, minifyCss(theme));
}

/** The build replaces this comment, in both pages, with the logo (src/logo.svg) as inline SVG. */
export const LOGO_PLACEHOLDER = '<!-- __OUROMARK_LOGO__ -->';

/** Shrinks SVG markup: no comments, no whitespace between tags. */
export function minifySvg(svg) {
  return svg.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
}

/** Inserts the logo inline, so that it needs no image request. */
export function insertLogo(html, logo) {
  return replaceOnce(html, LOGO_PLACEHOLDER, minifySvg(logo));
}

/** The logo as a data: URL, for the installer's favicon. */
export function faviconUrl(logo) {
  return 'data:image/svg+xml,' + encodeURIComponent(minifySvg(logo));
}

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

/** Fills the tool page's design system, logo, favicon and version, then pins its final script. */
export function buildPage(html, { version, theme, logo }) {
  const styled = replaceOnce(insertLogo(insertTheme(html, theme), logo), '__OUROMARK_FAVICON__', faviconUrl(logo));
  const page = pinScript(replaceOnce(styled, '__VERSION__', version));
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

/** Fills the installer's design system, logo and favicon, embeds the tool page, then pins the installer's own script. */
export function buildInstaller(installerHtml, pageHtml, { theme, logo }) {
  const styled = replaceOnce(insertLogo(insertTheme(installerHtml, theme), logo), '__OUROMARK_FAVICON__', faviconUrl(logo));
  return pinScript(embedPage(styled, pageHtml));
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
  const theme = await readSource('src/theme.css');
  const logo = await readSource('src/logo.svg');
  const page = buildPage(await readSource('src/ouromark.html'), { version, theme, logo });
  const installer = buildInstaller(await readSource('installer/index.html'), page, { theme, logo });

  const dist = new URL('dist/', ROOT);
  await mkdir(dist, { recursive: true });
  await writeFile(new URL('ouromark.html', dist), page);
  await writeFile(new URL('index.html', dist), installer);

  const kb = text => (Buffer.byteLength(text) / 1024).toFixed(1) + ' KB';
  console.log(`Ouromark ${version}`);
  console.log(`  dist/ouromark.html  ${kb(page)}`);
  console.log(`  dist/index.html     ${kb(installer)}`);
}

// Run directly (node scripts/build.js), not imported by the tests. import.meta.main would say it,
// but it only exists from Node 24.2.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
