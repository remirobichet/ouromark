import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { buildPage, embedPage, inlineScript, scriptHash } from '../scripts/build.js';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

describe('scriptHash', () => {
  it('returns a CSP sha256 source of the UTF-8 bytes', () => {
    const expected = createHash('sha256').update('é', 'utf8').digest('base64');
    assert.equal(scriptHash('é'), `sha256-${expected}`);
  });
});

describe('inlineScript', () => {
  it('rejects a page with more than one inline script', () => {
    assert.throws(() => inlineScript('<script>a</script><script>b</script>'), /exactly one/);
  });
});

describe('buildPage', () => {
  it('declares the hash of the script as it is after the version is filled in', () => {
    const html = `<meta content="script-src '__SCRIPT_HASH__'"><script>v="__VERSION__"</script>`;
    const built = buildPage(html, { version: '1.2.3' });
    assert.equal(built, `<meta content="script-src '${scriptHash('v="1.2.3"')}'"><script>v="1.2.3"</script>`);
  });

  it('fails when a placeholder is missing', () => {
    assert.throws(() => buildPage('<script></script>', { version: '1' }), /__VERSION__/);
  });
});

describe('embedPage', () => {
  it('embeds the page so that it cannot close the installer script tag', () => {
    const page = '<script>x</script><!-- c -->';
    const installer = embedPage('<script type="application/json">__OUROMARK_PAGE__</script>', page);
    const json = installer.slice('<script type="application/json">'.length, -'</script>'.length);
    assert.ok(!json.includes('<'));
    assert.equal(JSON.parse(json), page);
  });
});

describe('real sources', () => {
  it('build without leftover placeholders', async () => {
    const page = buildPage(await read('src/ouromark.html'), { version: '0.0.0-test' });
    const installer = embedPage(await read('installer/index.html'), page);
    assert.doesNotMatch(installer, /__[A-Z_]+__/);
    assert.match(page, /script-src 'sha256-[A-Za-z0-9+/]+=*'/);
  });
});
