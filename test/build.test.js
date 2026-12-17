import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';

import { buildInstaller, buildPage, embedPage, inlineScript, readSource, scriptHash } from '../scripts/build.js';

describe('scriptHash', () => {
  it('returns a CSP sha256 source of the UTF-8 bytes', () => {
    const expected = createHash('sha256').update('é', 'utf8').digest('base64');
    assert.equal(scriptHash('é'), `sha256-${expected}`);
  });
});

describe('inlineScript', () => {
  it('ignores data blocks and rejects more than one inline script', () => {
    assert.equal(inlineScript('<script type="application/json">{}</script><script>a</script>'), 'a');
    assert.throws(() => inlineScript('<script>a</script><script>b</script>'), /exactly one/);
  });
});

describe('buildPage', () => {
  it('declares the hash of the script as it is after the version is filled in', () => {
    const html = `<meta content="script-src '__SCRIPT_HASH__'">__OUROMARK_CONFIG__<script>v="__VERSION__"</script>`;
    const built = buildPage(html, { version: '1.2.3' });
    assert.equal(built, `<meta content="script-src '${scriptHash('v="1.2.3"')}'">__OUROMARK_CONFIG__<script>v="1.2.3"</script>`);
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
  const build = async () => {
    const page = buildPage(await readSource('src/ouromark.html'), { version: '0.0.0-test' });
    return { page, installer: buildInstaller(await readSource('installer/index.html'), page) };
  };
  const declaredHash = html => html.match(/script-src '(sha256-[A-Za-z0-9+/]+=*)'/)?.[1];

  it('pin the script of both pages in their CSP', async () => {
    const { page, installer } = await build();
    assert.equal(declaredHash(page), scriptHash(inlineScript(page)));
    assert.equal(declaredHash(installer), scriptHash(inlineScript(installer)));
  });

  it('leave only the configuration placeholder, for the installer to fill', async () => {
    const { page, installer } = await build();
    assert.deepEqual(page.match(/__[A-Z_]+__/g), ['__OUROMARK_CONFIG__']);
    // The only one left in the installer is the one inside the embedded page.
    assert.deepEqual(installer.match(/__[A-Z_]+__/g), ['__OUROMARK_CONFIG__']);
  });

  it('embed the built page in the installer', async () => {
    const { page, installer } = await build();
    const json = installer.match(/<script type="application\/json" id="ouromark-page">([^<]*)<\/script>/)[1];
    assert.equal(JSON.parse(json), page);
  });
});
