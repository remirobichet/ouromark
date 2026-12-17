// Tests the pure logic of the tool page (its `core` object), run in Node outside any browser.

import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import vm from 'node:vm';

import { inlineScript, readSource } from '../scripts/build.js';
import { largeExport } from '../scripts/make-large-export.js';

let core;
before(async () => {
  const script = inlineScript(await readSource('src/ouromark.html'));
  const context = vm.createContext({ TextEncoder, TextDecoder, atob, btoa });
  core = vm.runInContext(`${script}\ncore;`, context);
});

// Objects from the page's realm have another Object.prototype: compare plain copies.
const plain = value => JSON.parse(JSON.stringify(value));
const base64 = text => Buffer.from(text).toString('base64');

describe('cleanExport', () => {
  it('cleans a Chrome export: no dates, no icons, no Ouromark bookmark, fixed layout', async () => {
    const result = core.cleanExport(await readSource('test/fixtures/chrome-export.html'));
    assert.equal(result.html, await readSource('test/fixtures/chrome-export.clean.html'));
    assert.deepEqual({ bookmarks: result.bookmarks, folders: result.folders, removed: result.removed },
      { bookmarks: 4, folders: 4, removed: 1 });
  });

  it('leaves a cleaned file unchanged, so it compares with the next backup', async () => {
    const clean = await readSource('test/fixtures/chrome-export.clean.html');
    assert.equal(core.cleanExport(clean).html, clean);
  });

  it('accepts CRLF line endings and lowercase tags', () => {
    const text = '<!DOCTYPE NETSCAPE-Bookmark-file-1>\r\n<dl><p>\r\n<dt><a href="https://a.example/" add_date="1">A</a>\r\n</dl><p>\r\n';
    assert.match(core.cleanExport(text).html, /^ {4}<DT><A HREF="https:\/\/a\.example\/">A<\/A>$/m);
  });

  it('keeps a title on one line', () => {
    const text = '<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<DL><p>\n<DT><A HREF="https://a.example/">Two\n  lines</A>\n</DL><p>\n';
    assert.match(core.cleanExport(text).html, />Two lines<\/A>/);
  });

  it('rejects a file that is not a bookmarks export', () => {
    assert.throws(() => core.cleanExport('<!doctype html><title>Hello</title>'), /not a bookmarks export/);
  });

  it('rejects a truncated export', async () => {
    const text = (await readSource('test/fixtures/chrome-export.html')).replace(/<\/DL><p>\n$/, '');
    assert.throws(() => core.cleanExport(text), /truncated/);
  });

  it('rejects an export without bookmarks', () => {
    assert.throws(() => core.cleanExport('<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<H1>Bookmarks</H1>\n'), /No bookmarks/);
  });

  it('handles a large export whose cleaned version exceeds 1 MB', () => {
    const result = core.cleanExport(largeExport(20000));
    assert.equal(result.bookmarks, 20000);
    assert.equal(result.folders, 201);
    assert.ok(Buffer.byteLength(result.html) > 1024 * 1024);
    assert.doesNotMatch(result.html, /ICON|ADD_DATE/);
  });
});

describe('isOuromarkUrl', () => {
  const page = '<!doctype html><meta name="ouromark" content="1.0.0"><p>Café</p>';

  it('recognizes an Ouromark bookmark, base64 or percent-encoded', () => {
    assert.equal(core.isOuromarkUrl(`data:text/html;charset=utf-8;base64,${base64(page)}`), true);
    assert.equal(core.isOuromarkUrl(`data:text/html,${encodeURIComponent(page)}`), true);
  });

  it('ignores other pages and invalid data', () => {
    assert.equal(core.isOuromarkUrl(`data:text/html;base64,${base64('<p>ouromark</p>')}`), false);
    assert.equal(core.isOuromarkUrl('data:text/html;base64,%%%'), false);
    assert.equal(core.isOuromarkUrl('data:text/html,%E0%A4%A'), false);
    assert.equal(core.isOuromarkUrl('https://github.com/remirobichet/ouromark'), false);
  });
});

describe('base64', () => {
  it('round-trips UTF-8 text of any size', () => {
    const text = 'Café 💾 '.repeat(50000);
    const encoded = core.utf8ToBase64(text);
    assert.equal(encoded, base64(text));
    assert.equal(core.base64ToUtf8(encoded), text);
  });
});

describe('commitMessage', () => {
  it('gives the profile, the count and the local time', () => {
    assert.equal(core.commitMessage('personal', 1234, new Date(2026, 11, 16, 17, 50)), 'personal · 1,234 bookmarks · 2026-12-16 17:50');
    assert.equal(core.commitMessage('work', 1, new Date(2027, 0, 2, 3, 4)), 'work · 1 bookmark · 2027-01-02 03:04');
  });
});

describe('restore', () => {
  it('describes a backup made by Ouromark by its content, in local time', () => {
    const date = new Date(2026, 11, 16, 17, 50);
    const version = { message: core.commitMessage('personal', 1234, date), date: date.toISOString() };
    assert.deepEqual(plain(core.describeVersion(version)), { when: '2026-12-16 17:50', what: '1,234 bookmarks' });
  });

  it('describes any other commit by its first line', () => {
    const version = { message: 'Fix a title by hand\n\nDetails.', date: new Date(2027, 0, 2, 3, 4).toISOString() };
    assert.deepEqual(plain(core.describeVersion(version)), { when: '2027-01-02 03:04', what: 'Fix a title by hand' });
  });

  it('names the downloaded file after the profile and the time of the backup', () => {
    assert.equal(core.restoreFileName('work', new Date(2026, 11, 16, 7, 5)), 'bookmarks-work-2026-12-16-0705.html');
  });

  it('links to the file\'s whole history', () => {
    assert.equal(core.historyUrl('me/b', 'main', 'work/bookmarks.html'), 'https://github.com/me/b/commits/main/work/bookmarks.html');
    assert.equal(core.historyUrl('me/b', 'my/branch', 'work/bookmarks.html'), 'https://github.com/me/b/commits/my/branch/work/bookmarks.html');
  });
});

describe('configuration', () => {
  it('accepts owner/name or a GitHub URL', () => {
    for (const repo of ['me/bookmarks', ' https://github.com/me/bookmarks.git ', 'https://github.com/me/bookmarks/']) {
      assert.deepEqual(plain(core.normalizeConfig({ repo, profile: 'personal' })), { repo: 'me/bookmarks', profile: 'personal', branch: '' });
    }
  });

  it('rejects a profile that is not a plain folder name', () => {
    for (const profile of ['', '../x', 'a/b', '.hidden', 'per so']) {
      assert.throws(() => core.normalizeConfig({ repo: 'me/b', profile }), /profile/);
    }
  });

  it('reads the configuration written by the installer, or none', () => {
    assert.deepEqual(plain(core.readConfig('{"repo":"me/b","profile":"work","branch":"main"}')), { repo: 'me/b', profile: 'work', branch: 'main' });
    assert.equal(core.readConfig('__OUROMARK_CONFIG__'), null);
    assert.equal(core.readConfig('{"repo":"nope"}'), null);
  });
});

describe('pageTitle', () => {
  it('names the tab after the profile', () => {
    assert.equal(core.pageTitle({ repo: 'me/b', profile: 'work', branch: '' }), 'Ouromark · work');
    assert.equal(core.pageTitle(null), 'Ouromark');
  });
});

describe('exportHelp', () => {
  it('gives the shortcut, the address and the menu of each browser', () => {
    assert.deepEqual(plain(core.exportHelp('chrome', false)), {
      keys: ['Ctrl', 'Shift', 'O'], manager: 'bookmarks manager', address: 'chrome://bookmarks',
      menu: '⋮ menu, Export bookmarks', importMenu: '⋮ menu, Import bookmarks',
    });
    assert.deepEqual(plain(core.exportHelp('chrome', true)).keys, ['⌘', 'Option', 'B']);
    assert.equal(core.exportHelp('brave', false).address, 'brave://bookmarks');
    assert.deepEqual(plain(core.exportHelp('edge', false)), {
      keys: ['Ctrl', 'Shift', 'O'], manager: 'favorites', address: 'edge://favorites',
      menu: '⋯ menu, Export favorites', importMenu: '⋯ menu, Import favorites',
    });
  });
});

describe('GitHub calls', () => {
  /** A fake fetch answering from a list of [status, body] pairs, recording the requests. */
  function fakeGitHub(...answers) {
    const requests = [];
    const fetch = async (url, options) => {
      requests.push({ url, ...options, body: options.body && JSON.parse(options.body) });
      const [status, body] = answers.shift();
      return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => (typeof body === 'string' ? JSON.parse(body) : body),
        text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
      };
    };
    return { requests, github: core.connect('secret-token', fetch) };
  }

  it('reads the repository', async () => {
    const { github, requests } = fakeGitHub([200, { private: true, default_branch: 'main', html_url: 'https://github.com/me/b' }]);
    assert.deepEqual(plain(await github.repository('me/b')), { isPrivate: true, defaultBranch: 'main', url: 'https://github.com/me/b' });
    assert.equal(requests[0].url, 'https://api.github.com/repos/me/b');
    assert.equal(requests[0].headers.Authorization, 'Bearer secret-token');
    assert.equal(requests[0].cache, 'no-store');
  });

  it('reads the last backup', async () => {
    const { github, requests } = fakeGitHub([200, { type: 'file', sha: 'abc', encoding: 'base64', content: base64('Café').replace(/(.{4})/g, '$1\n') }]);
    assert.deepEqual(plain(await github.readFile('me/b', 'work/bookmarks.html', 'main')), { sha: 'abc', text: 'Café' });
    assert.equal(requests[0].url, 'https://api.github.com/repos/me/b/contents/work/bookmarks.html?ref=main');
  });

  it('reads a backup over 1 MB in raw mode', async () => {
    const { github, requests } = fakeGitHub(
      [200, { type: 'file', sha: 'abc', encoding: 'none', content: '' }],
      [200, 'big file'],
    );
    assert.deepEqual(plain(await github.readFile('me/b', 'work/bookmarks.html', 'main')), { sha: 'abc', text: 'big file' });
    assert.equal(requests[1].headers.Accept, 'application/vnd.github.raw+json');
  });

  it('knows when there is no backup yet', async () => {
    const { github } = fakeGitHub([404, { message: 'Not Found' }]);
    assert.equal(await github.readFile('me/b', 'work/bookmarks.html', 'main'), null);
  });

  it('explains an empty repository and a missing branch', async () => {
    await assert.rejects(fakeGitHub([404, { message: 'This repository is empty.' }]).github.readFile('me/b', 'p/bookmarks.html', 'main'), /Add a README/);
    await assert.rejects(fakeGitHub([404, { message: 'No commit found for the ref nope' }]).github.readFile('me/b', 'p/bookmarks.html', 'nope'), /branch "nope"/);
  });

  it('lists the backups of a file, newest first', async () => {
    const commit = (sha, message, date) => ({ sha, html_url: `https://github.com/me/b/commit/${sha}`, commit: { message, committer: { date } } });
    const { github, requests } = fakeGitHub([200, [
      commit('b2', 'work · 2 bookmarks · 2026-12-17 09:00', '2026-12-17T08:00:00Z'),
      commit('a1', 'work · 1 bookmark · 2026-12-16 09:00', '2026-12-16T08:00:00Z'),
    ]]);
    const versions = plain(await github.listVersions('me/b', 'work/bookmarks.html', 'my/branch', 20));
    assert.equal(requests[0].url, 'https://api.github.com/repos/me/b/commits?path=work%2Fbookmarks.html&sha=my%2Fbranch&per_page=20');
    assert.deepEqual(versions.map(v => v.sha), ['b2', 'a1']);
    assert.deepEqual(versions[0], {
      sha: 'b2', url: 'https://github.com/me/b/commit/b2', message: 'work · 2 bookmarks · 2026-12-17 09:00', date: '2026-12-17T08:00:00Z',
    });
  });

  it('reads a past backup at its commit', async () => {
    const { github, requests } = fakeGitHub([200, { type: 'file', sha: 'f', encoding: 'base64', content: base64('old') }]);
    assert.equal((await github.readFile('me/b', 'work/bookmarks.html', 'a1')).text, 'old');
    assert.equal(requests[0].url, 'https://api.github.com/repos/me/b/contents/work/bookmarks.html?ref=a1');
  });

  it('explains why there is no list of backups', async () => {
    const list = (...answer) => fakeGitHub(answer).github.listVersions('me/b', 'p/bookmarks.html', 'nope');
    await assert.rejects(list(409, { message: 'Git Repository is empty.' }), /repository is empty/);
    await assert.rejects(list(404, { message: 'No commit found for SHA: nope' }), /branch "nope"/);
    await assert.rejects(list(404, { message: 'Not Found' }), /Repository not found/);
    await assert.rejects(list(401, { message: 'Bad credentials' }), /invalid or has expired/);
  });

  it('writes the file with its previous version, which creates a commit', async () => {
    const { github, requests } = fakeGitHub([200, { content: { sha: 'new' }, commit: { html_url: 'https://github.com/me/b/commit/123' } }]);
    const result = await github.writeFile('me/b', 'work/bookmarks.html', 'main', { text: 'Café', sha: 'old', message: 'work · 1 bookmark' });
    assert.deepEqual(plain(result), { sha: 'new', commitUrl: 'https://github.com/me/b/commit/123' });
    assert.equal(requests[0].method, 'PUT');
    assert.deepEqual(requests[0].body, { message: 'work · 1 bookmark', content: base64('Café'), branch: 'main', sha: 'old' });
  });

  it('creates the file when there is no previous version', async () => {
    const { github, requests } = fakeGitHub([201, { content: { sha: 'new' }, commit: { html_url: 'u' } }]);
    await github.writeFile('me/b', 'work/bookmarks.html', 'main', { text: 'x', message: 'm' });
    assert.equal('sha' in requests[0].body, false);
  });

  it('explains GitHub errors', async () => {
    const cases = [
      [401, /invalid or has expired/],
      [403, /Contents: Read and write/],
      [404, /Repository not found/],
      [409, /changed on GitHub/],
      [422, /GitHub answered 422: Invalid request/],
    ];
    for (const [status, expected] of cases) {
      await assert.rejects(fakeGitHub([status, { message: 'Invalid request' }]).github.repository('me/b'), expected);
    }
  });

  it('explains a network failure', async () => {
    const github = core.connect('t', async () => { throw new TypeError('Failed to fetch'); });
    await assert.rejects(github.repository('me/b'), /Could not reach GitHub/);
  });
});
