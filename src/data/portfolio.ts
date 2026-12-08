/**
 * portfolio.ts
 * ------------------------------------------------------------------
 * ALL website content lives here. Edit this file to change text, links,
 * skills, projects, journey and certifications. No component changes
 * are required.
 *
 * Adding a project: append an object to `projects` (screenshots must be
 * downloaded by scripts/fetch-assets.mjs, see README). A billboard is
 * created automatically on the 3D road.
 * ------------------------------------------------------------------
 */

export interface Screenshot {
  /** Optimised WebP (max 1600px) */
  src: string;
  /** Original PNG fallback */
  png: string;
  /** 480px WebP thumbnail (billboards + cards) */
  thumb: string;
  /** Accessible description, e.g. "SehtSnap – History screen" */
  alt: string;
}

export type ProjectStatus = 'Live' | 'Completed' | 'In Progress';

export interface ProjectLinks {
  live?: string;
  github?: string;
  apk?: string;
}

export interface Project {
  slug: string;
  name: string;
  /** Short title shown on the billboard */
  shortName: string;
  category: string;
  oneLiner: string;
  problem?: string;
  description: string;
  features: string[];
  tech: string[];
  links: ProjectLinks;
  status: ProjectStatus;
  screenshots: Screenshot[];
  /** "phone" shows screenshots inside a phone mockup frame */
  device: 'phone' | 'desktop';
  /** Visual theme for the billboard */
  theme: 'neon' | 'terminal';
  /** Billboard accent colour */
  accent: string;
}

/** Build the local asset paths for a screenshot written by fetch-assets. */
const shot = (slug: string, projectName: string, file: string, label?: string): Screenshot => {
  const base = `/projects/${slug}/${file}`;
  const pretty =
    label ??
    file
      .split('-')
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ');
  return {
    src: `${base}.webp`,
    png: `${base}.png`,
    thumb: `${base}-thumb.webp`,
    alt: `${projectName} – ${pretty} screen`,
  };
};

/* ================================================================== */
/* Personal details                                                    */
/* ================================================================== */
export const profile = {
  name: 'Khizar Hayat',
  firstName: 'Khizar',
  initials: 'KH',
  headline: 'Full-Stack Developer | AI Developer | Software Engineer',
  roles: [
    'Full-Stack Developer',
    'AI Developer',
    'Software Engineer',
    'Python & Django Developer',
    'Flutter Developer',
  ],
  tagline: 'Turning ideas into practical, intelligent software.',
  about:
    "I'm Khizar Hayat, a Software Engineering student at Riphah International University and a full-stack developer passionate about AI and modern software. I enjoy turning ideas into practical applications through clean architecture and problem-solving. I've built an AI nutrition app that recognizes South Asian food from photos, a full-stack event booking platform in Django, a framework-free e-commerce store, and even a file locker written entirely in 8086 Assembly.",
  interests: [
    'Full-Stack Development',
    'AI Engineering',
    'Multi-Agent AI Systems',
    'SaaS Development',
    'Backend Development',
    'Mobile Apps',
  ],
  openTo: 'Software development roles, internships, remote work and technical collaborations',
  location: 'Chichawatni, Punjab, Pakistan',
  photo: '/profile.jpg',
  resume: '/resume.pdf',
  githubUser: 'khizarsys',
  socials: {
    github: 'https://github.com/khizarsys',
    linkedin: 'https://www.linkedin.com/in/khizar-hayat-dev/',
    email: 'khizardogar.pk@gmail.com',
  },
};

/** Animated counters in the About section */
export const stats = [
  { value: 4, suffix: '', label: 'Shipped Projects' },
  { value: 3, suffix: '', label: 'Live Deployments' },
  { value: 20, suffix: '+', label: 'Technologies' },
  { value: 1, suffix: '', label: 'AWS Certification' },
];

/* ================================================================== */
/* Skills                                                              */
/* `icon` is a Devicon folder name downloaded to /public/icons/<icon>.svg.
/* Skills without an icon (or whose icon failed) render as a text chip. */
/* ================================================================== */
export interface Skill {
  name: string;
  icon?: string;
}

export interface SkillGroup {
  title: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: 'Languages',
    skills: [
      { name: 'Python', icon: 'python' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Dart', icon: 'dart' },
      { name: 'HTML5', icon: 'html5' },
      { name: 'CSS3', icon: 'css3' },
      { name: 'C++', icon: 'cplusplus' },
      { name: 'Java', icon: 'java' },
      { name: '8086 Assembly' },
    ],
  },
  {
    title: 'Backend',
    skills: [
      { name: 'Django', icon: 'django' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'Express.js', icon: 'express' },
      { name: 'REST APIs' },
    ],
  },
  {
    title: 'Frontend',
    skills: [
      { name: 'React.js', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'Tailwind CSS', icon: 'tailwindcss' },
      { name: 'Bootstrap', icon: 'bootstrap' },
    ],
  },
  {
    title: 'Mobile & Desktop',
    skills: [{ name: 'Flutter', icon: 'flutter' }, { name: 'Flet' }],
  },
  {
    title: 'AI',
    skills: [
      { name: 'Google Gemini API', icon: 'google' },
      { name: 'OpenAI API' },
      { name: 'AI-powered Apps' },
      { name: 'Multi-Agent AI' },
    ],
  },
  {
    title: 'Databases',
    skills: [
      { name: 'MySQL', icon: 'mysql' },
      { name: 'SQLite', icon: 'sqlite' },
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'Firebase', icon: 'firebase' },
    ],
  },
  {
    title: 'Tools',
    skills: [
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github' },
      { name: 'VS Code', icon: 'vscode' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Postman', icon: 'postman' },
      { name: 'Figma', icon: 'figma' },
      { name: 'Unity', icon: 'unity' },
      { name: 'Render' },
      { name: 'GitHub Pages' },
    ],
  },
];

/* ================================================================== */
/* Education + certifications                                          */
/* ================================================================== */
export const education = [
  {
    degree: "Bachelor's in Software Engineering",
    school: 'Riphah International University, Sahiwal',
    period: 'Sep 2024 – 2028 (expected)',
    focus:
      'OOP, Data Structures & Algorithms, DBMS, Software Engineering, Web & Mobile Development, AI integration',
  },
  {
    degree: 'Intermediate (ICS)',
    school: 'Punjab Group of Colleges',
    period: '2022 – 2024',
    focus: 'Computer Science, Mathematics, Physics',
  },
];

export interface Certification {
  title: string;
  issuer: string;
  issued: string;
  link: string;
  /** Visual style of the card */
  brand: 'aws' | 'generic';
}

export const certifications: Certification[] = [
  {
    title: 'AWS Student Community Day Participant',
    issuer: 'Amazon Web Services (AWS) Community',
    issued: 'Nov 2026',
    link: 'https://www.credly.com/badges/62220f38-c52a-4910-8484-e28b85dfc0e0',
    brand: 'aws',
  },
];

/* ================================================================== */
/* Journey timeline                                                    */
/* ================================================================== */
export interface JourneyItem {
  date: string;
  title: string;
  text: string;
  kind: 'education' | 'project' | 'cert' | 'next';
  /** Optional project slug: clicking the card opens the project */
  project?: string;
}

export const journey: JourneyItem[] = [
  {
    date: '2022 – 2024',
    title: 'Intermediate (ICS)',
    text: 'Punjab Group of Colleges: first steps in programming and computer science.',
    kind: 'education',
  },
  {
    date: '2024',
    title: 'Started BS Software Engineering',
    text: 'Riphah International University: OOP, DSA, DBMS and software design.',
    kind: 'education',
  },
  {
    date: 'Low-level',
    title: 'Built Eclipse Vault 8086',
    text: 'A password-protected file locker in pure 8086 Assembly: registers, interrupts and XOR crypto.',
    kind: 'project',
    project: 'eclipse-vault',
  },
  {
    date: 'Web fundamentals',
    title: 'Built SmartCart',
    text: 'A complete e-commerce store with zero frameworks: vanilla JS, ES modules and localStorage.',
    kind: 'project',
    project: 'smartcart',
  },
  {
    date: 'Full-stack',
    title: 'Built Eventora',
    text: 'A Django event booking platform with roles, dashboards and row-locked seat capacity.',
    kind: 'project',
    project: 'eventora',
  },
  {
    date: 'AI + mobile',
    title: 'Built SehtSnap',
    text: 'An AI nutrition app that recognizes South Asian food from photos with Gemini / OpenAI.',
    kind: 'project',
    project: 'sehtsnap',
  },
  {
    date: 'Nov 2026',
    title: 'AWS Student Community Day',
    text: 'Participant at the AWS Student Community Day, AWS Community.',
    kind: 'cert',
  },
  {
    date: 'Next',
    title: 'Open to internships & remote roles',
    text: "Looking for software development roles, internships and collaborations. Let's build something.",
    kind: 'next',
  },
];

/* ================================================================== */
/* Projects (one billboard each, in this order)                       */
/* ================================================================== */
export const projects: Project[] = [
  {
    slug: 'sehtsnap',
    name: 'SehtSnap: AI Nutrition App',
    shortName: 'SehtSnap',
    category: 'AI · Mobile',
    oneLiner: 'Snap a photo of your desi meal and get its calories, macros and health guidance.',
    problem:
      'Most nutrition apps target Western packaged food, so dishes like biryani, nihari, daal chawal and karahi are missing or wrong.',
    description:
      'AI app focused on South Asian food. Recognizes dishes from a photo, understands English, Urdu and Roman Urdu dish names, estimates nutrition, and gives guidance for people managing diabetes, high blood pressure or high cholesterol.',
    features: [
      'Onboarding & authentication',
      'Profile with goals and health conditions',
      'Daily calorie/macro targets (Mifflin-St Jeor)',
      'AI food detection with Gemini or OpenAI',
      'Fuzzy matching across 74 dishes and aliases',
      'Adjustable servings and meal logging',
      'Calorie ring and macro bars',
      '7-day history chart',
      'Health warnings and healthier alternatives',
      'Demo mode',
    ],
    tech: [
      'Python 3.11', 'Flet', 'Firebase Auth & Firestore', 'FastAPI', 'Gemini / OpenAI',
      'Pydantic', 'RapidFuzz', 'SQLite', 'Pillow', 'pytest',
    ],
    links: {
      live: 'https://sehtsnap-nutrition-app-python-1.onrender.com/',
      github: 'https://github.com/khizarsys/sehtsnap-nutrition-app-python',
      apk: 'https://github.com/khizarsys/sehtsnap-nutrition-app-python/releases/download/v0.3.2/sehtsnap.apk',
    },
    status: 'Live',
    device: 'phone',
    theme: 'neon',
    accent: '#22d3a6',
    screenshots: [
      shot('sehtsnap', 'SehtSnap', 'home'),
      shot('sehtsnap', 'SehtSnap', 'food-detail'),
      shot('sehtsnap', 'SehtSnap', 'history'),
      shot('sehtsnap', 'SehtSnap', 'advice'),
    ],
  },
  {
    slug: 'eventora',
    name: 'Eventora: Event Management & Booking Platform',
    shortName: 'Eventora',
    category: 'Full-Stack · Django',
    oneLiner: 'Discover, publish and book events, all in one place.',
    problem:
      'Small organizers manage registrations with spreadsheets and messages, causing double bookings and no clear view of capacity.',
    description:
      'Full-stack Django platform where organizers publish events and track bookings, and attendees search and reserve seats. Capacity is enforced at the database level with row locking, so events can never be overbooked.',
    features: [
      'Organizer / Attendee roles',
      'Create, edit and draft events with banner, venue, capacity and price',
      'Organizer dashboard: events, seats booked, revenue, occupancy bars',
      'Attendee lists',
      'Search and filters',
      'Live seat availability',
      'Book 1–10 seats with a booking reference',
      'Cancellation',
    ],
    tech: ['Python', 'Django', 'SQL', 'HTML', 'CSS', 'Render'],
    links: {
      live: 'https://eventora-2usq.onrender.com',
      github: 'https://github.com/khizarsys/eventora-django',
    },
    status: 'Live',
    device: 'desktop',
    theme: 'neon',
    accent: '#8b5cf6',
    screenshots: [
      shot('eventora', 'Eventora', 'home'),
      shot('eventora', 'Eventora', 'event-detail'),
      shot('eventora', 'Eventora', 'booking-confirmation'),
      shot('eventora', 'Eventora', 'my-bookings'),
      shot('eventora', 'Eventora', 'dashboard', 'Organizer Dashboard'),
      shot('eventora', 'Eventora', 'create-event'),
      shot('eventora', 'Eventora', 'admin'),
      shot('eventora', 'Eventora', 'mobile', 'Mobile'),
    ],
  },
  {
    slug: 'smartcart',
    name: 'SmartCart: E-commerce Web App',
    shortName: 'SmartCart',
    category: 'Web · Vanilla JS',
    oneLiner: 'A complete storefront with cart, checkout and admin panel, built with zero frameworks.',
    description:
      'A polished store built only with the web platform. Catalog in JSON, all state in localStorage, hosted as a static site.',
    features: [
      'Home and shop with live search, filters and sorting synced to the URL',
      'Product pages',
      'Persistent cart with free-shipping meter',
      'Validated checkout with printable receipt',
      'Dark / light mode and toasts',
      'Fully responsive',
      'Demo admin panel: product CRUD, order status, dashboard stats',
    ],
    tech: ['HTML5', 'CSS3', 'Vanilla JavaScript (ES modules)', 'localStorage', 'GitHub Pages'],
    links: {
      live: 'https://khizarsys.github.io/smartcart-ecommerce',
      github: 'https://github.com/khizarsys/smartcart-ecommerce',
    },
    status: 'Live',
    device: 'desktop',
    theme: 'neon',
    accent: '#00e5ff',
    screenshots: [
      shot('smartcart', 'SmartCart', 'home'),
      shot('smartcart', 'SmartCart', 'shop'),
      shot('smartcart', 'SmartCart', 'product'),
      shot('smartcart', 'SmartCart', 'cart'),
      shot('smartcart', 'SmartCart', 'checkout'),
      shot('smartcart', 'SmartCart', 'admin', 'Admin Panel'),
      shot('smartcart', 'SmartCart', 'dark-mode'),
      shot('smartcart', 'SmartCart', 'mobile', 'Mobile'),
    ],
  },
  {
    slug: 'eclipse-vault',
    name: 'Eclipse Vault 8086: Assembly File Locker',
    shortName: 'Eclipse Vault',
    category: 'Low-level · Assembly',
    oneLiner: 'A password-protected file locker written entirely in 8086 Assembly Language.',
    description:
      'Locks files behind a password from a colored DOS menu, with no runtime library: just registers, memory, macros and direct DOS/BIOS interrupts. (Educational project.)',
    features: [
      'Colored DOS menu',
      'Masked password input',
      'Hashed password',
      'Lockout after 3 wrong attempts',
      'XOR encryption with a password-derived keystream',
      'Any file size in 512-byte blocks',
      'Original filename restored on unlock',
      'Safe error handling',
    ],
    tech: ['8086 Assembly (MASM/TASM)', 'DOS INT 21h', 'BIOS INT 10h', 'DOSBox'],
    links: {
      github: 'https://github.com/khizarsys/eclipse-vault-8086',
    },
    status: 'Completed',
    device: 'desktop',
    theme: 'terminal',
    accent: '#33ff66',
    screenshots: [
      shot('eclipse-vault', 'Eclipse Vault', 'menu'),
      shot('eclipse-vault', 'Eclipse Vault', 'password', 'Password Prompt'),
      shot('eclipse-vault', 'Eclipse Vault', 'lock', 'Lock File'),
      shot('eclipse-vault', 'Eclipse Vault', 'unlock', 'Unlock File'),
    ],
  },
];

/** Navigation entries (id = section element id) */
export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

/** Compile-time flags injected by vite.config.ts (see assetManifest plugin). */
export const HAS_RESUME: boolean = __HAS_RESUME__;
export const AVAILABLE_ICONS: ReadonlySet<string> = new Set(__ICONS__);
export const iconUrl = (icon?: string) =>
  icon && AVAILABLE_ICONS.has(icon) ? `/icons/${icon}.svg` : undefined;
