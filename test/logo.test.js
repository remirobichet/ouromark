import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { minifySvg, readSource } from '../scripts/build.js';

describe('logo', () => {
  it('is well formed: every attribute value is followed by a space, / or >', async () => {
    for (const path of ['src/logo.svg', 'docs/logo-dark.svg']) {
      const svg = await readSource(path);
      assert.doesNotMatch(svg, /="[^"]*"(?![\s/>])/, `${path} has attributes stuck together`);
    }
  });

  it('has a dark variant that is the same drawing, in the dark theme verdigris', async () => {
    const light = await readSource('src/logo.svg');
    const dark = await readSource('docs/logo-dark.svg');
    const theme = await readSource('src/theme.css');
    assert.ok(theme.includes('#23705f') && theme.includes('#56bfa3'), 'the logo colors are the verdigris tokens');
    assert.equal(minifySvg(dark), minifySvg(light).replace('color="#23705f"', 'color="#56bfa3"'));
  });
});
