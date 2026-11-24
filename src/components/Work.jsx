import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import './Work.css';

const projects = [
    {
        id: 8,
        filters: ['installations', 'projection'],
        category: 'Creative Technology — Physical-Digital Installation',
        title: 'Gizmo Factory',
        description: 'A physical-digital puzzle wall where cardboard becomes physics. Players arrange real blocks in front of a projection. A camera reads each block. The simulation responds within one frame. Twenty-five mechanics, two block types, vanilla JavaScript.',
        tags: ['Computer Vision', 'Matter.js', 'Projection Mapping'],
        image: '/images/casestudyimages/GizmoFactory/mechanic-grid.jpg',
        slug: 'gizmo-factory',
    },
    {
        id: 14,
        filters: ['installations', 'projection', 'ai'],
        category: "Real-Time AI Character: Projection + Pepper's Ghost",
        title: 'Conversational Avatar',
        description: 'A face you can talk to out loud. It listens, answers live in its own voice and moves its mouth in sync, all on one local graphics card. Project it onto a tree, fit it onto a mannequin, or float it in glass from an iPhone.',
        tags: ['Voice AI', 'Three.js', 'Local LLM'],
        image: '/work/conversational-avatar/images/tree.jpg',
        slug: 'conversational-avatar',
    },
    {
        id: 13,
        filters: ['installations', 'projection', 'apps'],
        category: 'Interactive Game — Projection Wall + iPhone',
        title: 'Paintsong',
        description: 'Your real shadow pushes a glowing ball across a projected wall, and the ball paints the wall in neon as it goes. The same ball and paint became Paintsong Phone, an iPhone puzzle game with 100 levels where every bounce plays a note.',
        tags: ['Projection', 'Computer Vision', 'iOS'],
        image: '/work/paintsong/images/wall-hero.jpg',
        slug: 'paintsong',
    },
    {
        id: 9,
        filters: ['installations'],
        category: 'Creative Technology — Interactive Installation',
        title: 'Chromotion',
        description: 'Color a printed template with crayons. Hold it up to the camera. A computer vision pipeline reads each region, extracts the exact crayon colors, and brings the subject to life on screen. The same pipeline now powers three more installations.',
        tags: ['Computer Vision', 'Pixi.js', 'Python'],
        image: '/images/casestudyimages/Chromotion/plane-pacific.jpg',
        slug: 'chromotion',
    },
    {
        id: 19,
        filters: ['installations', 'ai'],
        category: 'Interactive Museum Prototype',
        title: 'Color the Collection',
        description: 'Color a page of The Starry Night, The Scream or the Mona Lisa, scan it, and the painting comes alive in your colors with the original brushwork still on top.',
        tags: ['Three.js', 'Computer Vision', 'AI-Assisted'],
        image: '/work/color-the-collection/images/ctc-poster.jpg',
        slug: 'color-the-collection',
    },
    {
        id: 15,
        filters: ['ai'],
        category: 'AI Assistant — AWS Bedrock + Evals',
        title: 'Tonightly',
        description: 'A TV-style "what should I watch tonight" app with a Claude assistant on AWS Bedrock, plus the evals that prove it got better, not just different: score 4.24 to 4.53, failed chats 4 to 1.',
        tags: ['AWS Bedrock', 'Claude', 'Evals'],
        image: '/work/tonightly/images/home.jpg',
        slug: 'tonightly',
    },
    {
        id: 1,
        filters: ['ai'],
        category: 'Generative Art — AI Workflow',
        title: 'AI Hair Extensions',
        description: '10,000 commercial hair catalog assets produced in weeks — not months. A custom ComfyUI pipeline replaced a $150K+ photography workflow with AI-generated variations at 95% cost reduction.',
        tags: ['ComfyUI', 'Generative AI', 'Commercial'],
        image: '/images/work/hair-extensions/hair extension example.png',
        slug: 'ai-hair-extensions',
    },
    {
        id: 16,
        filters: ['ai'],
        category: 'Motion Automation — Ad Versioning',
        title: 'AdVariants',
        description: 'One animated ad design renders into every placement, copy variant and personalized version, and every variant is checked for readable text and safe zones before it renders: 24 ads from one job file in about 4 minutes.',
        tags: ['Remotion', 'React', 'Creative Automation'],
        image: '/work/ad-variants/images/four-placements-poster.jpg',
        slug: 'ad-variants',
    },
    {
        id: 17,
        filters: ['ai'],
        category: 'Generative AI — ComfyUI Brand Color Lock',
        title: 'On-Brand AI Email',
        description: 'Three lifecycle emails with AI fashion images held to one brand hex. My open-source ProductColorLock node in ComfyUI cut the worst color error from 20.1 to 4.6 ΔE, and a check blocks any image that drifts.',
        tags: ['ComfyUI', 'SDXL', 'Open Source'],
        image: '/work/ai-email/images/hero_strip.jpg',
        slug: 'ai-email-creative',
    },
    {
        id: 18,
        filters: ['ai'],
        category: 'Gen-AI Animation R&D — Seedance vs Wan 2.2',
        title: 'Cookie Heist',
        description: 'One stylized shot made two ways: hosted Seedance, and Wan 2.2 + VACE on my own 4090 guided by a Blender previz. Nine versions, what broke in each, and which pipeline wins for what.',
        tags: ['Wan 2.2', 'ComfyUI', 'Blender'],
        image: '/work/cookie-heist/images/wan-v9-poster.jpg',
        slug: 'cookie-heist',
    },
    {
        id: 3,
        filters: ['installations', 'projection'],
        category: 'Projection Mapping — Urban Activation',
        title: 'Urban Projection',
        description: 'Five projection mapping installations across downtown Colorado Springs murals — deployed by a 2-person team in a single 6-hour window. Zero structural modification. A feasibility study that built the proof of concept for city-scale programmable public art.',
        tags: ['Projection Mapping', 'Urban', 'Feasibility Study'],
        image: '/images/casestudyimages/butterflies.png',
        slug: 'projection-mapping-colorado-springs',
    },
    {
        id: 10,
        filters: ['installations'],
        category: 'Creative Technology — Real-Time & Interactive',
        title: 'Real-Time Experiments',
        description: 'A collection of camera-driven, hands-on browser experiences and real-time TouchDesigner interaction studies. Hand-tracking particle fields, an infinity mirror, gesture Tetris, generative weather, and more — all running live in the browser.',
        tags: ['Hand Tracking', 'TouchDesigner', 'WebGL'],
        image: '/images/experiments/interactive-particles.png',
        slug: 'real-time-experiments',
    },
    {
        id: 2,
        filters: ['ai'],
        category: 'AI Automation — Voice Agent',
        title: 'AI Voice Assistant',
        description: 'A 24/7 AI voice agent with MCP and Google Calendar integration that eliminated after-hours owner burnout, lifted call capture rate to 100%, and books technicians in under 3 minutes.',
        tags: ['Voice AI', 'MCP', 'Automation'],
        image: '/images/casestudyimages/ai assistant.jpg',
        slug: 'ai-voice-assistant',
    },
    {
        id: 5,
        filters: ['apps'],
        category: 'Mobile App — Freelance Tools',
        title: 'Callitin',
        description: 'A mobile-first invoicing app for freelancers. Create professional PDF invoices with speech-to-text input, manage clients, and track payments — all from your phone in under a minute.',
        tags: ['React Native', 'Expo', 'Supabase'],
        image: '/images/casestudyimages/callitin/feature-graphic.png',
        slug: 'callitin',
    },
    {
        id: 6,
        filters: ['apps'],
        category: 'Mobile App — Accessibility',
        title: 'Spoonable',
        description: 'A recipe app built for the chronic illness community. Every recipe is rated by real energy cost — spoon tiers based on active steps, pans to wash, and standing time. Offline-first. $4.99 lifetime.',
        tags: ['React Native', 'Expo', 'Offline-First'],
        image: '/images/casestudyimages/Spoonable/spoonable-brand-card.jpg',
        slug: 'spoonable',
    },
];

function WorkCard({ project, index }) {
    return (
        <motion.article
            className="work-card"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: (index % 3) * 0.15 }}  // ponytail: stagger per row, not per card (card 11 waited 1.5s)
        >
            <div className="work-card__image">
                {project.image ? (
                    <img src={project.image} alt={project.title} />
                ) : (
                    <div className="work-card__image-placeholder">
                        <span>// IMAGE PLACEHOLDER</span>
                    </div>
                )}
            </div>

            <div className="work-card__body">
                <p className="work-card__category text-label">{project.category}</p>
                <h3 className="work-card__title">{project.title}</h3>
                <p className="work-card__description">{project.description}</p>

                <div className="work-card__footer">
                    <div className="work-card__tags">
                        {project.tags.map(tag => (
                            <span key={tag} className="work-card__tag">{tag}</span>
                        ))}
                    </div>
                    <Link to={`/classic/work/${project.slug}`} className="work-card__link">
                        View Case Study ↗
                    </Link>
                </div>
            </div>
        </motion.article>
    );
}

const FILTERS = [
    ['all', 'All'],
    ['installations', 'Installations'],
    ['projection', 'Projection'],
    ['ai', 'AI + Automation'],
    ['apps', 'Apps'],
];

export default function Work() {
    const [showAll, setShowAll] = useState(false);
    const [filter, setFilter] = useState('all');
    const visible = filter === 'all' ? projects : projects.filter((p) => p.filters.includes(filter));
    const capped = filter === 'all' && !showAll; // phones: top 6, rest behind a button (CSS)
    return (
        <section className="work" id="work">
            <div className="work__inner">

                <motion.div
                    className="work__header"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                >
                    <p className="work__label text-label">// SELECTED WORK</p>
                    <h2 className="work__title text-display">Case Studies</h2>
                </motion.div>

                <div className="work__filters" role="group" aria-label="Filter projects">
                    {FILTERS.map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            className={`work__chip${filter === key ? ' work__chip--on' : ''}`}
                            aria-pressed={filter === key}
                            onClick={() => setFilter(key)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className={`work__grid${capped ? '' : ' work__grid--all'}`}>
                    {visible.map((project, i) => (
                        <WorkCard key={project.id} project={project} index={i} />
                    ))}
                </div>

                {capped && visible.length > 6 && (
                    <button type="button" className="work__more" onClick={() => setShowAll(true)}>
                        Show all {visible.length} projects ↓
                    </button>
                )}

            </div>
        </section>
    );
}
