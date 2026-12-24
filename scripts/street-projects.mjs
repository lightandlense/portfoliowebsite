// Writes public/street/projects/<id>.json and its phone-sized media from the case studies in src/os/data.
// Run: node scripts/street-projects.mjs gizmo-factory   (needs ffmpeg)
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const load = async (f) => { const r = await build({ entryPoints: [f], bundle: true, format: 'esm', write: false }); return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); };
const { getProject } = await load('src/os/data/projects.js'), { GLANCE } = await load('src/os/data/glance.js');
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

for (const id of process.argv.slice(2)) {
  const p = getProject(id); if (!p) throw new Error(`No project called ${id}`);
  const dir = `media/${id}`; mkdirSync(`public/street/${dir}`, { recursive: true }); mkdirSync('public/street/projects', { recursive: true });
  const media = (src) => {
    const from = 'public' + src, name = basename(src, extname(src)).toLowerCase(), film = /\.(mov|mp4|webm)$/i.test(src);
    if (!existsSync(from)) throw new Error(`Missing file ${from}`);
    const out = `${dir}/${name}.${film ? 'mp4' : 'jpg'}`, to = `public/street/${out}`;
    if (!existsSync(to)) {
      if (film) { ff('-i', from, '-vf', "scale='if(gt(iw,ih),min(1280,iw),min(540,iw))':-2", '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', to); ff('-ss', '1', '-i', to, '-frames:v', '1', '-q:v', '4', to.replace('.mp4', '-poster.jpg')); }
      else ff('-i', from, '-vf', "scale='min(1600,iw)':-2", '-q:v', '4', to);
    }
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', to]).toString().trim().split('x').map(Number);
    return { src: out, w, h };
  };
  const swap = (v) => Array.isArray(v) ? v.map(swap) : v && typeof v === 'object' ? { ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])), ...(typeof v.src === 'string' && v.src.startsWith('/') ? media(v.src) : {}) } : v;
  writeFileSync(`public/street/projects/${id}.json`, JSON.stringify({ id, title: p.title, glance: GLANCE[p.slug], hero: swap(p.hero), body: swap(p.body), links: p.links || [] }, null, 1) + '\n');
  console.log('wrote', id);
}
