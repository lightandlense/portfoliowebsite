// Runs after `vite build`. The street becomes the front page, and the older site moves to app.html,
// which .htaccess serves for /classic and every other address that is not a file.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'dist/app.html');
const page = readFileSync('dist/street/index.html', 'utf8'), home = page.replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="/street/">');
if (home === page) throw new Error('street/index.html has no <meta charset="utf-8"> to add the base after');
writeFileSync('dist/index.html', home);
console.log('The street is the front page. The older site is app.html.');
