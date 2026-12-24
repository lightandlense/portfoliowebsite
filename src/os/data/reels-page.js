// The Reels page on the street, in the same shape as a case study. Titles, words and counts come from the old site's reel cards (src/components/VideoWork.jsx).
import { REELS } from './projects';

const WORDS = {
  CosDuregYp4: ["100 Years of Women's Fashion", "AI-animated timeline of women's fashion from the 1910s through the 2010s. The piece that broke through. 59.9M views, 3.4M likes."],
  C6gu4kiC0xf: ['Olympic Uniforms: 100 Years', 'Commissioned by The Olympics for Milano Cortina 2026 promotion. A century of athlete uniforms in one continuous animation. 527K views, 13.6K likes.'],
  CqS9h_bpvSJ: ['100 Years of Hair & Makeup', "A century of women's beauty standards as a single AI-animated reel. 13.8M views, 380K likes."],
  Co43aVOPOgq: ["100 Years of Men's Fashion", "The men's counterpart to the original viral reel. Same prompt-travel approach, new century. 9.6M views, 346K likes."],
  'Cpxh5hcOm-P': ['Mona Lisa: Across Cultures', "Da Vinci's Mona Lisa morphing through ethnicities in a seamless loop. 3.4M views, 283K likes."],
  'Cv-J7e7tf0b': ['Mona Lisa: 100 Years of Fashion', "The Mona Lisa restyled across a century of American women's fashion using prompt-travel. 1.7M views, 80.3K likes."],
  CqDxinDJcGN: ['Pearl Earring: 8 Cultures', "Vermeer's Girl with a Pearl Earring reimagined across eight cultural representations. 1.5M views, 79.9K likes."],
  CrBZHkSsOZf: ['Disney Princesses: Anime', 'Loopback wave technique transforming Disney princesses into anime portraits. 1.1M views, 47.6K likes.'],
};
const reels = Object.entries(WORDS).map(([id, [label, caption]]) => ({ ...REELS.find((r) => r.id === id), label, caption }));
const [top, ...rest] = reels;

export const REELS_PAGE = {
  id: 'reels', slug: 'reels', title: 'Reels',
  glance: { result: '91M+ combined views and 4.6M+ likes, including an Olympics reel commission for Milano Cortina 2026.' },
  hero: { type: 'video', src: top.src, poster: top.poster },
  body: [
    { type: 'h', text: top.label }, { type: 'p', text: top.caption },
    { type: 'h', text: 'More reels' }, { type: 'reels', items: rest.map(({ id: _id, ...r }) => r) },
  ],
  links: [{ label: 'Watch on Instagram', url: 'https://www.instagram.com/lightnlense/' }],
};
