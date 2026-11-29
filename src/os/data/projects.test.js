import { describe, it, expect } from 'vitest';
import { PROJECTS, getProject, REELS } from './projects';

const REQUIRED = ['id', 'slug', 'title', 'category', 'tags', 'stats', 'hero', 'body', 'links', 'accent', 'icon'];

describe('projects data', () => {
  it('has the phase-1 projects plus ported classic case studies', () => {
    expect(PROJECTS.map((p) => p.id).sort()).toEqual(
      ['ad-variants', 'ai-email-creative', 'ai-hair-extensions', 'ai-voice-assistant', 'callitin', 'chromotion', 'color-the-collection', 'conversational-avatar', 'cookie-heist', 'gizmo-factory', 'mystify', 'paintsong', 'photography', 'real-time-experiments', 'spoonable', 'tonightly', 'urban-projection', 'vr-synesthesia'],
    );
  });
  it('every project has all required fields', () => {
    for (const p of PROJECTS) for (const f of REQUIRED) expect(p, p.id).toHaveProperty(f);
  });
  it('every local media path is absolute (starts with /)', () => {
    const withSrc = ['video', 'image'];
    for (const p of PROJECTS) {
      if (withSrc.includes(p.hero.type)) expect(p.hero.src.startsWith('/')).toBe(true);
      if (p.hero.poster) expect(p.hero.poster.startsWith('/')).toBe(true);
    }
  });
  it('getProject resolves by id', () => {
    expect(getProject('chromotion').title).toBe('Chromotion');
    expect(getProject('nope')).toBeUndefined();
  });
  it('has 8 reels with posters', () => {
    expect(REELS).toHaveLength(8);
    for (const r of REELS) {
      expect(r.src).toMatch(/^\/videos\/.+\.mp4$/);
      expect(r.poster).toMatch(/^\/images\/reels\/.+\.jpg$/);
    }
  });
});
