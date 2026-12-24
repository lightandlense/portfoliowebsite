// Writes public/street/projects/<id>.json and its phone-sized media from the case studies in src/os/data.
// Run: node scripts/street-projects.mjs [id ...]   No ids means every project. Needs ffmpeg, and the internet for new YouTube thumbnails.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const load = async (f) => { const r = await build({ entryPoints: [f], bundle: true, format: 'esm', write: false }); return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); };
const PROJECTS = [...(await load('src/os/data/projects.js')).PROJECTS, (await load('src/os/data/reels-page.js')).REELS_PAGE], { GLANCE } = await load('src/os/data/glance.js');
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const probe = (f, what) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', `stream=${what}`, '-of', 'csv=p=0:s=x', f]).toString().trim();
const size = (f) => { const [w, h] = probe(f, 'width,height').split('x').map(Number); return { w, h }; };
const still = (from, to) => ff('-i', from, '-vf', "scale='min(1600,iw)':-2", '-frames:v', '1', ...(to.endsWith('.webp') ? ['-c:v', 'libwebp', '-quality', '84'] : ['-q:v', '4']), to);

const ids = process.argv.slice(2);
for (const id of ids.length ? ids : PROJECTS.map((p) => p.id)) {
  const p = PROJECTS.find((x) => x.id === id); if (!p) throw new Error(`No project called ${id}`);
  const dir = `media/${id}`, used = new Map(); mkdirSync(`public/street/${dir}`, { recursive: true }); mkdirSync('public/street/projects', { recursive: true });
  const media = (src, poster) => {
    const from = 'public' + src; if (!existsSync(from)) throw new Error(`Missing file ${from}`);
    const isFilm = /\.(mov|mp4|webm)$/i.test(src), ext = isFilm ? 'mp4' : /rgba|ya8|pal8/.test(probe(from, 'pix_fmt')) ? 'webp' : 'jpg';
    const out = `${dir}/${basename(src, extname(src)).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${ext}`, to = `public/street/${out}`;
    if ((used.get(out) ?? src) !== src) throw new Error(`${src} and ${used.get(out)} would share the name ${out}`); used.set(out, src);
    if (!existsSync(to)) {
      if (!isFilm) still(from, to);
      else {
        ff('-i', from, '-vf', "scale='if(gt(iw,ih),min(1280,iw),min(540,iw))':-2", '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', to);
        if (/\.mp4$/i.test(src) && statSync(from).size < statSync(to).size) copyFileSync(from, to);
        const face = to.replace('.mp4', '-poster.jpg'); if (poster) still('public' + poster, face); else ff('-ss', '1', '-i', to, '-frames:v', '1', '-q:v', '4', face);
      }
    }
    return { src: out, ...size(to) };
  };
  const tube = async (v, portrait) => {
    const out = `${dir}/yt-${v}.jpg`, to = `public/street/${out}`;
    for (const n of portrait ? ['oardefault', 'hqdefault'] : ['maxresdefault', 'hqdefault']) { if (existsSync(to)) break; const r = await fetch(`https://i.ytimg.com/vi/${v}/${n}.jpg`); if (r.ok) writeFileSync(to, Buffer.from(await r.arrayBuffer())); }
    return { src: out, ...size(to) };
  };
  const item = (v) => { const { poster, ...rest } = v; return typeof v.src === 'string' && v.src.startsWith('/') ? { ...rest, ...media(v.src, poster) } : rest; };
  const block = async (b) => {
    if (b.type === 'youtube') return { ...b, thumb: await tube(b.id) };
    if (b.type === 'youtube-grid') return { ...b, items: await Promise.all(b.items.map(async (v) => ({ ...v, thumb: await tube(v.id, b.portrait) }))) };
    if (b.type === 'experiment-cards') return { ...b, items: b.items.map(({ src, image, ...v }) => ({ ...v, url: src, thumb: media(image) })) };
    return b.items ? { ...b, items: b.items.map(item) } : item(b);
  };
  const body = await Promise.all(p.body.map(block)), embed = p.hero.type === 'iframe' && p.hero.src.match(/embed\/([\w-]{11})/)?.[1];
  // The old site's drawn header has no file, so that page starts with the picture of the first experiment.
  const hero = embed ? { type: 'youtube', id: embed, thumb: await tube(embed) } : p.hero.type === 'interactive' ? { type: 'image', ...body.find((b) => b.type === 'experiment-cards').items[0].thumb } : item(p.hero);
  writeFileSync(`public/street/projects/${id}.json`, JSON.stringify({ id, title: p.title, glance: p.glance ?? GLANCE[p.slug], hero, body, links: p.links || [] }, null, 1) + '\n');
  console.log('wrote', id);
}
