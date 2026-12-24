// The one list of what is on the street. Ids must exist in src/os/data/projects.js (tested).
export const BUILDINGS = [
  { id: 'urban-projection', title: 'Urban Projection', img: 'img/urban.jpg', alt: 'The butterfly mural artwork', 
    text: 'Five projection mapping installations on existing downtown Colorado Springs murals, set up by two people in one six-hour window.',
    idle: 'Hold the light on the building.', play: 'Move the light and the butterflies follow. Tap to scatter them.', still: 'The finished mural. Motion is off because your device asks for less movement.' },
  { id: 'gizmo-factory', title: 'Gizmo Factory', img: 'img/gizmo.jpg', alt: 'Gizmo Factory being played on a wall',
    text: 'A puzzle wall where real cardboard blocks become physics. A camera reads each block and the projected balls react to it.',
    idle: 'Turn the yellow block so the ball lands in the lit door.', play: 'You lit the factory. Move the blocks and find another way in.', still: 'The solved puzzle. Motion is off because your device asks for less movement.' },
  { id: 'paintsong', title: 'Paintsong', img: 'img/paintsong.jpg', alt: 'A person using their shadow to push a ball that paints a projected wall',
    text: 'On a wall, your shadow pushes a ball that paints as it goes. On an iPhone, you flick the ball and everything it hits plays a note.',
    idle: 'Drag back anywhere on the wall and let go to flick the ball.', play: 'Keep flicking. Every hit adds paint and a note.', still: 'The painted wall. Motion is off because your device asks for less movement.' },
  { id: 'chromotion', title: 'Chromotion', img: 'img/chromotion.jpg', alt: 'A colored-in plane flying over islands',
    text: 'Color a page with crayons, hold it up to a camera, and it comes alive on screen in your colors. Includes Color the Collection, where famous paintings move in the colors you gave them.',
    more: { label: 'Color the Collection', id: 'color-the-collection' },
    idle: 'Pick a crayon, then tap the painting or the dinosaur to color it.', play: 'It moves in your colors. Color more, or start a new page.', still: 'Both pages colored in. Motion is off because your device asks for less movement.' },
  { id: 'tonightly', title: 'Tonightly', img: 'img/tonightly.jpg', alt: 'The Tonightly TV browse screen',
    text: 'A TV app that helps you decide what to watch. You ask its AI assistant in plain words, and it can only suggest titles it has looked up. The nine films on this building are invented.',
    more: { label: 'Try the live app', href: 'https://tonightly.lightandlense.com' },
    idle: 'What should we watch? Tap a sign above the doors.', play: 'Now showing. Ask again for a different film.', still: 'Now showing. Motion is off because your device asks for less movement.' },
  { id: 'vr-synesthesia', title: 'VR Synesthesia', img: 'img/vr.jpg', alt: 'Sarah reacting while wearing a VR headset',
    text: 'A headset experience that shows sound the way Sarah, who has synesthesia, sees it. Every shape and color comes from her answers.',
    idle: 'Tap the doors, the poster, the window or the roof vent.', play: 'Each sound looks the way Sarah described it. Tap them again.', still: 'What Sarah sees for a door knock and a clap. Motion is off because your device asks for less movement.' },
  { id: 'directory', title: 'Everything else', idle: 'Pick a group on the board, then a name to open it.', play: 'Pick a group on the board, then a name to open it.' },
];
export const PROJECT_IDS = BUILDINGS.map(b => b.id).filter(id => id !== 'directory');

// The names on the station board of the last building. Each id has a small picture in buildings/silents.js.
export const DIRECTORY = [
  { id: 'conversational-avatar', title: 'Conversational Avatar', text: 'A face you can talk to out loud. It listens, answers in its own voice and moves its mouth in sync.' },
  { id: 'real-time-experiments', title: 'Real-Time Experiments', text: 'Interactive sketches with hand tracking and particles, plus real-time visuals made in TouchDesigner.' },
  { id: 'ai-voice-assistant', title: 'AI Voice Assistant', text: 'A phone agent that answers after-hours calls for an HVAC company and books a technician.' },
  { id: 'ad-variants', title: 'AdVariants', text: 'One animated ad design, rendered into every size, headline and personalized version.' },
  { id: 'ai-email-creative', title: 'On-Brand AI Email', text: 'A spec project: three fashion emails made with AI images that keep the product in one exact brand color.' },
  { id: 'cookie-heist', title: 'Cookie Heist', text: 'A test of which AI animation tools can keep two toy characters looking the same from shot to shot.' },
  { id: 'ai-hair-extensions', title: 'AI Hair Extensions', text: 'A product catalog made with AI images: 8 hair products in 50 colors.' },
  { id: 'photography', title: 'Photography', text: 'Portrait, beauty and fashion work, plus light painting and drone photography.', more: { label: 'Photography site', href: 'https://photo.lightandlense.com/' } },
  { id: 'spoonable', title: 'Spoonable', text: 'A recipe app for people with chronic illness. Each recipe is rated by how much energy it costs.' },
  { id: 'callitin', title: 'Callitin', text: 'A phone app for freelancers that sends a professional invoice in under a minute.' },
  { id: 'mystify', title: 'Mystify Festival App', text: 'The app for a three-day magic festival in Las Vegas, with an admin the staff run themselves.' },
  { id: 'reels', title: 'Reels', text: '91M+ combined views and 4.6M+ likes, including an Olympics reel commission for Milano Cortina 2026.', more: { label: 'Watch on Instagram', href: 'https://www.instagram.com/lightnlense/' } },
  { id: 'about', page: true, title: 'About', text: 'Russell Klimas is the creative technologist behind Light & Lense, building interactive installations, projection-mapped experiences and real-time systems where the physical and digital meet.', more: { label: 'Read the resume', site: '/images/Russell Klimas - Creative Technology - Resume.pdf' } },
  { id: 'contact', page: true, title: 'Contact', text: 'Email lightandlense@gmail.com, or send a message on Instagram.', more: { label: 'Send an email', href: 'mailto:lightandlense@gmail.com' }, extra: { label: 'Instagram', href: 'https://www.instagram.com/lightnlense/' } },
  { id: 'resume', page: true, title: 'Resume', text: 'The creative technology resume, as a PDF.', more: { label: 'Open the resume', site: '/images/Russell Klimas - Creative Technology - Resume.pdf' } },
];

// The four choices on the board, in order, with the names each one shows.
export const GROUPS = [
  { title: 'AI work', ids: ['conversational-avatar', 'ai-voice-assistant', 'ad-variants', 'ai-email-creative', 'ai-hair-extensions'] },
  { title: 'Apps', ids: ['spoonable', 'callitin', 'mystify'] },
  { title: 'Photo + video', ids: ['photography', 'reels', 'real-time-experiments', 'cookie-heist'] },
  { title: 'About + contact', ids: ['about', 'contact', 'resume'] },
];

// Every full project page, from projects/<id>.json, and the building it belongs to.
export const PAGES = [...PROJECT_IDS, 'color-the-collection', ...GROUPS.flatMap(g => g.ids).filter(id => !DIRECTORY.find(d => d.id === id).page)];
export const homeOf = id => DIRECTORY.some(d => d.id === id) ? 'directory' : BUILDINGS.find(b => b.id === id || b.more?.id === id)?.id;
export const titleOf = id => [...BUILDINGS, ...DIRECTORY].find(b => b.id === id)?.title ?? BUILDINGS.find(b => b.more?.id === id)?.more.label;

const HOME = 'https://portfolio.lightandlense.com';
export const siteUrl = (path, host = '') => (host === 'portfolio.lightandlense.com' || host === 'localhost' ? '' : HOME) + encodeURI(path);
export const projectUrl = (id, host) => siteUrl(id === 'reels' ? '/?open=reels' : `/?open=project:${id}`, host);
