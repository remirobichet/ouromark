// Writes dist/large-export.html: a fake Chrome export, big enough that its cleaned version
// exceeds 1 MB, the size above which GitHub's API stops inlining file contents.
//
//   node scripts/make-large-export.js [number of bookmarks, 20000 by default]

import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICON = 'data:image/png;base64,' + 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9h'.repeat(20);

/** A Chrome-like export: folders of 100 bookmarks each, in the bookmarks bar. */
export function largeExport(count) {
  const lines = [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    '<TITLE>Bookmarks</TITLE>',
    '<H1>Bookmarks</H1>',
    '<DL><p>',
    '    <DT><H3 ADD_DATE="1734340000" LAST_MODIFIED="1734349999" PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>',
    '    <DL><p>',
  ];
  for (let i = 0; i < count; i++) {
    if (i % 100 === 0) {
      if (i > 0) lines.push('        </DL><p>');
      lines.push(`        <DT><H3 ADD_DATE="1734340000" LAST_MODIFIED="1734340000">Folder ${i / 100 + 1}</H3>`, '        <DL><p>');
    }
    lines.push(`            <DT><A HREF="https://example.com/articles/${i}/a-reasonably-long-slug-like-real-urls-have" ADD_DATE="${1734340000 + i}" ICON="${ICON}">Bookmark number ${i}, with a title of usual length</A>`);
  }
  if (count > 0) lines.push('        </DL><p>');
  lines.push('    </DL><p>', '</DL><p>');
  return lines.join('\n') + '\n';
}

// Run directly (node scripts/make-large-export.js), not imported by the tests. import.meta.main would say it,
// but it only exists from Node 24.2.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const count = Number(process.argv[2] ?? 20000);
  const dist = new URL('../dist/', import.meta.url);
  await mkdir(dist, { recursive: true });
  const text = largeExport(count);
  await writeFile(new URL('large-export.html', dist), text);
  console.log(`dist/large-export.html: ${count} bookmarks, ${(Buffer.byteLength(text) / 1024 / 1024).toFixed(1)} MB`);
}
