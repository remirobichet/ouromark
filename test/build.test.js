import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';

import { buildInstaller, buildPage, embedPage, inlineScript, minifyCss, minifySvg, readSource, scriptHash } from '../scripts/build.js';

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

describe('minifyCss', () => {
  it('drops comments and needless whitespace, but keeps descendant selectors and calc()', () => {
    const css = '/* tokens */\n:root {\n  --a: #fff;\n}\n.step h2 { margin: 0 0 .6rem; }\n.b { width: calc(100% - .3rem); }\n';
    assert.equal(minifyCss(css), ':root{--a:#fff}.step h2{margin:0 0 .6rem}.b{width:calc(100% - .3rem)}');
  });
});

describe('minifySvg', () => {
  it('drops comments and whitespace between tags', () => {
    assert.equal(minifySvg('<svg>\n  <!-- note -->\n  <circle r="1"/>\n</svg>\n'), '<svg><circle r="1"/></svg>');
  });
});

describe('buildPage', () => {
  const theme = '.a { color: red; }';
  const logo = '<svg>\n  <circle/>\n</svg>';

  it('inserts the theme and the logo, and declares the hash of the script as it is after the version is filled in', () => {
    const html = `<meta content="script-src '__SCRIPT_HASH__'"><link rel="icon" href="__OUROMARK_FAVICON__"><style>/* __OUROMARK_THEME__ */</style><!-- __OUROMARK_LOGO__ -->__OUROMARK_CONFIG__<script>v="__VERSION__"</script>`;
    const built = buildPage(html, { version: '1.2.3', theme, logo });
    assert.equal(built, `<meta content="script-src '${scriptHash('v="1.2.3"')}'"><link rel="icon" href="data:image/svg+xml,%3Csvg%3E%3Ccircle%2F%3E%3C%2Fsvg%3E"><style>.a{color:red}</style><svg><circle/></svg>__OUROMARK_CONFIG__<script>v="1.2.3"</script>`);
  });

  it('fails when a placeholder is missing', () => {
    const all = '<link rel="icon" href="__OUROMARK_FAVICON__"><style>/* __OUROMARK_THEME__ */</style><!-- __OUROMARK_LOGO__ --><script>__VERSION__</script>';
    assert.throws(() => buildPage(all.replace('__VERSION__', ''), { version: '1', theme, logo }), /__VERSION__/);
    assert.throws(() => buildPage(all.replace('/* __OUROMARK_THEME__ */', ''), { version: '1', theme, logo }), /__OUROMARK_THEME__/);
    assert.throws(() => buildPage(all.replace('<!-- __OUROMARK_LOGO__ -->', ''), { version: '1', theme, logo }), /__OUROMARK_LOGO__/);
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
    const theme = await readSource('src/theme.css');
    const logo = await readSource('src/logo.svg');
    const page = buildPage(await readSource('src/ouromark.html'), { version: '0.0.0-test', theme, logo });
    return { theme, logo, page, installer: buildInstaller(await readSource('installer/index.html'), page, { theme, logo }) };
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

  it('share the same design system and logo', async () => {
    const { theme, logo, page, installer } = await build();
    for (const html of [page, installer]) {
      assert.ok(html.includes(minifyCss(theme)));
      assert.ok(html.includes(minifySvg(logo)));
    }
    assert.match(page, /<link rel="icon" href="data:image\/svg\+xml,%3Csvg/);
    assert.match(installer, /<link rel="icon" href="data:image\/svg\+xml,%3Csvg/);
  });

  it('keep the tool page\'s security policy exactly as reviewed: network to api.github.com only', async () => {
    // Any change to this policy must be a deliberate decision: update this test with it.
    const { page } = await build();
    const policy = page.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/)[1];
    assert.equal(policy.replace(/'sha256-[^']+'/, "'sha256-…'"),
      "default-src 'none'; connect-src https://api.github.com; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-…'; base-uri 'none'; form-action 'none'");
  });

  it('embed the built page in the installer', async () => {
    const { page, installer } = await build();
    const json = installer.match(/<script type="application\/json" id="ouromark-page">([^<]*)<\/script>/)[1];
    assert.equal(JSON.parse(json), page);
  });
});
