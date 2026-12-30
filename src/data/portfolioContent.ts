import type {
  EducationEntry,
  ExperienceEntry,
  ExternalLink,
  HackathonEntry,
  ProjectItem,
} from '../types/portfolio';

export const PROFILE = {
  name: 'Jayesh Choudhary',
  pageTitle: 'Jayesh Choudhary · Software developer in Bengaluru',
  openingLine1: 'I build the tools I wish I had',
  openingLine2: 'and improve the ones I use',
  email: 'choudharyjayesh@muse.ai',
  resumeHref: '/Jayesh-Choudhary-Resume.pdf',
  interests: 'Backend engineering, distributed systems and fintech.',
} as const;

export const SKIP_LINKS = [
  { label: 'Open source', href: '#open-source' },
  { label: 'Activity', href: '#activity' },
  { label: 'Projects', href: '#work' },
  { label: 'Background', href: '#background' },
  { label: 'Contact', href: '#contact' },
] as const;

export interface PosterProject extends ProjectItem {
  posterTheme: 'black' | 'white' | 'vermilion-wipe';
  revealStyle: 'weight' | 'wipe' | 'squares' | 'slide';
  posterSentence: string;
  primaryAction: { label: string; href: string; internalRoute?: string };
  secondaryAction: { label: string; href: string };
}

export const HERO_PROJECTS: PosterProject[] = [
  {
    id: 'quickquit',
    name: 'QuickQuit',
    category: 'macOS',
    posterTheme: 'white',
    revealStyle: 'weight',
    posterSentence: 'One shortcut closes your Mac apps and keeps their save prompts.',
    primaryAction: { label: 'Visit site', href: 'https://www.quickquit.site/' },
    secondaryAction: { label: 'GitHub', href: 'https://github.com/choudharyjayesh668/QuickQuit' },
    whoItHelps: 'Mac users closing open Dock apps at the end of a session without losing unsaved work',
    headline: 'One shortcut asks open Dock apps to quit.',
    summary:
      'Standard macOS quit requests let apps show their usual save prompts. Finder and apps on the Keep Open list stay open.',
    engineeringDecision:
      'Uses standard AppKit termination requests instead of force-quitting, preserving save dialogs and user-configured Keep Open exclusions.',
    details: [
      'Built natively with Swift, SwiftUI and AppKit, distributed with an npm installer package and automated GitHub Actions releases.',
      '2,129 npm package downloads between Dec 30, 2025 and Dec 29, 2026 (1,392 in the last 30 days; source: npm registry). Downloads are distinct from users.',
    ],
    stack: ['Swift', 'SwiftUI', 'AppKit', 'npm installer', 'GitHub Actions'],
    links: [
      { label: 'Source', href: 'https://github.com/choudharyjayesh668/QuickQuit' },
      { label: 'Website', href: 'https://www.quickquit.site/' },
      { label: 'npm', href: 'https://www.npmjs.com/package/quickquit' },
    ],
    note: '2,129 npm downloads (Dec 30, 2025–Dec 29, 2026, npm registry; downloads are distinct from users).',
  },
  {
    id: 'j-drive',
    name: 'J-Drive',
    category: 'File manager',
    posterTheme: 'vermilion-wipe',
    revealStyle: 'wipe',
    posterSentence: 'Organise files from your Telegram channel into folders you can browse.',
    primaryAction: { label: 'How it works', href: '/project/j-drive', internalRoute: '/project/j-drive' },
    secondaryAction: { label: 'GitHub', href: 'https://github.com/choudharyjayesh668/J-Drive' },
    whoItHelps: 'People who want folder-based file storage backed by their own Telegram channel',
    headline: 'Organise files in your own Telegram channel using folders.',
    summary:
      'Users can upload multiple files, preview them and download them later. Telegram stores the files, while MongoDB tracks folders and metadata.',
    engineeringDecision:
      'Keeps binary file payloads in the user’s Telegram channel through the Bot API while MongoDB indexes folders, metadata and cursor-paginated listings.',
    details: [
      'Cursor pagination reads each page from the previous item’s sort boundary instead of offset skips, avoiding duplicate or skipped items when files are added or deleted.',
      'Uses bcryptjs password hashing and JWT authentication; each user supplies their own Telegram bot token and private channel ID.',
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Telegram Bot API'],
    links: [
      { label: 'Live site', href: 'https://j-drive.vercel.app/' },
      { label: 'Source', href: 'https://github.com/choudharyjayesh668/J-Drive' },
    ],
  },
  {
    id: 'voltdex',
    name: 'VoltDex',
    category: 'Android catalogue',
    posterTheme: 'black',
    revealStyle: 'squares',
    posterSentence: 'Find an electrical part and check its price, even when the shop is offline.',
    primaryAction: { label: 'How it works', href: '/project/voltdex', internalRoute: '/project/voltdex' },
    secondaryAction: { label: 'GitHub', href: 'https://github.com/choudharyjayesh668/voltdex' },
    whoItHelps: 'Electrical retailers checking brand catalogues and reference prices at the counter',
    headline: 'Find a product while the customer is still at the counter.',
    summary:
      'Electrical retailers can search across brands and check a reference price on their phone, even offline after the catalogue has synced.',
    engineeringDecision:
      'SearchQueryBuilder normalises electrical units such as "6 amp" to the exact SQLite FTS4 token "6a" without a prefix wildcard, so 16A and 60A stay out of 6A matches while product words like "switch" prefix-match as "switch*".',
    details: [
      'Both indexed rows and live user queries pass through the same normaliser ("6 amp" → "6a", "2.5 sq mm" → "2_5mm", "cable" → "wire") before querying the local SQLite FTS4 index.',
      'Shop owners import Excel price lists, validate rows, and publish updates through Supabase PostgreSQL with Row Level Security. Android devices sync changes into local Room staging tables and swap cleanly without an app update.',
      'The phone screen shown uses VoltDex’s built-in public Demo Data (labelled Demo Data, DEMO LP and DEMO MRP) rather than private shop pricing.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'StateFlow', 'Room', 'SQLite FTS4', 'Supabase', 'PostgreSQL'],
    links: [
      { label: 'Website', href: 'https://voltdex.vercel.app/' },
      { label: 'Android source', href: 'https://github.com/choudharyjayesh668/voltdex' },
      { label: 'Public Supabase source', href: 'https://github.com/choudharyjayesh668/voltdex-supabase' },
      { label: 'Website assets', href: 'https://github.com/choudharyjayesh668/voltdex-website' },
    ],
  },
  {
    id: 'zerohour',
    name: 'ZEROHOUR',
    category: 'Network security',
    posterTheme: 'white',
    revealStyle: 'slide',
    posterSentence: 'Flag possible interception of encrypted traffic from changes in TLS handshakes.',
    primaryAction: { label: 'Visit site', href: 'https://zerohour-pi.vercel.app/' },
    secondaryAction: { label: 'GitHub', href: 'https://github.com/choudharyjayesh668/zerohour' },
    whoItHelps: 'Security teams spotting suspicious TLS interception without decrypting traffic',
    headline: 'Flag possible interception of encrypted traffic from changes in TLS handshakes.',
    summary:
      'I led a team that compared changes in TLS handshake fingerprints against a baseline. The C/C++ tool combines observations across connections to flag suspicious changes.',
    engineeringDecision:
      'Combines handshake fingerprint shifts across connections with Threshold Random Walk scoring while leaving encrypted payloads untouched.',
    details: [
      'Built in C/C++ for the state-level ZEROHOUR cybersecurity hackathon, where our team placed second.',
      'Separates single-connection variance from sustained fingerprint changes before raising an alert.',
    ],
    stack: ['C', 'C++', 'TLS Handshake Analysis'],
    links: [
      { label: 'GitHub', href: 'https://github.com/choudharyjayesh668/zerohour' },
      { label: 'Project site', href: 'https://zerohour-pi.vercel.app/' },
    ],
  },
  {
    id: 'monsoon-twin',
    name: 'Monsoon Twin',
    category: 'Weather simulation',
    posterTheme: 'black',
    revealStyle: 'slide',
    posterSentence: 'Compare two simulations of India’s weather after warming the Bay of Bengal.',
    primaryAction: {
      label: 'How it works',
      href: '/project/monsoon-twin',
      internalRoute: '/project/monsoon-twin',
    },
    secondaryAction: { label: 'GitHub', href: 'https://github.com/choudharyjayesh668/monsoon-twin' },
    whoItHelps: 'Teams exploring how warmer starting sea temperatures shift Indian weather simulations',
    headline: 'Compare two simulations of India’s weather after warming the Bay of Bengal.',
    summary:
      'A hackathon model built with our Yugaantar team. It starts with three days of observations on a 32 × 36 grid and simulates up to 14 days across India.',
    engineeringDecision:
      'Runs paired baseline and +3°C Bay of Bengal rollouts on the same 32 × 36 grid with PyTorch and Leaflet so visual differences reflect the initial perturbation.',
    details: [
      'Presented as a hackathon weather simulation model built for the Multiverse of Monsoon track at Yugaantar DevForge rather than an operational forecast.',
      'Simulates six meteorological variables using Python, PyTorch, NumPy and Leaflet.',
    ],
    stack: ['Python', 'PyTorch', 'NumPy', 'Leaflet'],
    links: [{ label: 'GitHub', href: 'https://github.com/choudharyjayesh668/monsoon-twin' }],
  },
];

export const ALL_PROJECTS: ProjectItem[] = [...HERO_PROJECTS];

export const VOLTDEX_DIAGRAMS = {
  searchPath: [
    { step: 'SearchScreen', detail: 'Jetpack Compose input: "6 amp switch"' },
    { step: 'SearchViewModel', detail: 'StateFlow debounce & active filters' },
    { step: 'SearchQueryBuilder', detail: 'Normalises to exact "6a" + prefix "switch*"' },
    { step: 'ProductRepository & ProductDao', detail: 'Joins local FTS4 matches with product rows' },
    { step: 'products_fts ⋈ products', detail: 'SQLite FTS4 returns 6A switches offline; excludes 16A' },
  ],
  updatePath: [
    { step: 'Owner Excel price list', detail: 'Brand sheets imported in AdminImportTab' },
    { step: 'ExcelStreamParser', detail: 'Validates columns, ratings & prices in paise' },
    { step: 'Supabase PostgreSQL', detail: 'Publishes versioned rows behind RLS policies' },
    { step: 'CatalogueSyncEngine', detail: 'Pulls changes on FCM hint or manual sync' },
    { step: 'staging_* → Room swap', detail: 'Updates companies, products & products_fts cleanly' },
  ],
  roomEntities: [
    {
      table: 'companies',
      entity: 'CompanyEntity',
      keys: 'id (PK), remote_id (unique), name, active, is_demo',
      relation: '1 → N products',
    },
    {
      table: 'products',
      entity: 'ProductEntity',
      keys: 'id (PK), company_id (FK → companies.id), product_code, current_rating, price_paise',
      relation: '1 ↔ 1 products_fts (rowid = id)',
    },
    {
      table: 'products_fts',
      entity: 'ProductFtsEntity',
      keys: 'rowid (PK), product_name, product_code, company_name, current_rating, colour',
      relation: 'SQLite FTS4 simple tokenizer index',
    },
    {
      table: 'sync_metadata',
      entity: 'SyncMetadataEntity',
      keys: 'id = 1 (singleton), catalogue_version, last_sync_timestamp_ms, real_catalogue_activated',
      relation: 'Tracks synced catalogue version',
    },
    {
      table: 'staging_companies & staging_products',
      entity: 'StagingEntities',
      keys: 'remote_id (PK), catalogue_version, updated_at_epoch_ms',
      relation: 'Holds incoming sync rows before atomic Room swap',
    },
  ],
} as const;

export const JDRIVE_ARCHITECTURE = {
  uploadPath: [
    { step: 'React Folder UI', detail: 'Selects one or multiple files for a folder' },
    { step: 'verifyToken + telegramConfig', detail: 'Verifies JWT and loads user bot token & channel ID' },
    { step: 'multer.memoryStorage()', detail: 'Buffers files in memory (up to 50 MB each, zero server disk writes)' },
    { step: 'Telegram sendDocument', detail: 'Uploads binary payload to the user’s private Telegram channel' },
    { step: 'MongoDB File model', detail: 'Stores fileName, telegramFileId, messageId, mimeType, owner & folder' },
  ],
  streamPath: [
    { step: 'View / Download request', detail: 'GET /files/:fileId/view (inline) or /download (attachment)' },
    { step: 'Ownership lookup', detail: 'File.findOne({ _id: fileId, owner: req.userId }) enforces isolation' },
    { step: 'Telegram getFile', detail: 'Resolves temporary file_path server-side; bot token stays private' },
    { step: 'Axios stream pipe', detail: 'Pipes Telegram response stream directly to Express res with MIME headers' },
  ],
  collections: [
    {
      model: 'User',
      fields: 'username, email, password (bcryptjs hash), telegramBotToken, telegramChannelId',
      index: '_id (PK)',
      role: 'Authentication & per-user Telegram storage configuration',
    },
    {
      model: 'Folder',
      fields: 'folderName, owner (ObjectId → User), createdAt, updatedAt',
      index: '{ owner: 1, createdAt: -1, _id: -1 }',
      role: 'Directory structure owned by each user',
    },
    {
      model: 'File',
      fields: 'fileName, telegramFileId, messageId, mimeType, owner (→ User), folder (→ Folder)',
      index: '{ owner: 1, folder: 1, createdAt: -1, _id: -1 }',
      role: 'Metadata pointer to Telegram messages (zero binary data in MongoDB)',
    },
  ],
} as const;

export const FEATURED_ADOBE_PR = {
  repo: 'adobe/react-spectrum',
  number: 11126,
  role: 'Contributor',
  posterLine1: 'Adobe',
  posterLine2: 'React Spectrum',
  posterSentence: 'I fixed missing labels on custom inputs and misplaced tooltip arrows.',
  url: 'https://github.com/adobe/react-spectrum/pull/11126',
  summary:
    'Custom inputs could lose their accessible labels, and tooltip arrows could point to the wrong place. I moved the React context providers around the custom render roots and added regression tests.',
  relatedRefs: [
    {
      repo: 'adobe/react-spectrum',
      number: 11193,
      url: 'https://github.com/adobe/react-spectrum/pull/11193',
      note: 'Custom speech recognizers in PromptFieldVoiceButton',
    },
    {
      repo: 'adobe/skills',
      number: 1118,
      url: 'https://github.com/adobe/skills/pull/1118',
      note: 'Browser tests in CI',
    },
  ],
} as const;

export const HACKATHONS: HackathonEntry[] = [
  {
    id: 'machzero-2026',
    title: 'MachZero 2026',
    placement: '2nd place, software track',
    role: 'Team lead, Team CHACHA',
    description:
      'I led Team CHACHA at PES University’s open-source hackathon across Biome and Nuxt contributions.',
    teamPrs: [
      { label: 'Biome #12999', href: 'https://github.com/biomejs/biome/pull/12999', status: 'Merged' },
      { label: 'Nuxt #36886', href: 'https://github.com/nuxt/nuxt/pull/36886', status: 'Open' },
    ],
    note: 'Teammates opened both PRs; credited to the team and excluded from my personal PR count.',
    links: [
      {
        label: 'Standings',
        href: 'https://github.com/pesos/MachZero-2026/blob/main/Participants%20and%20Winners/WinningTeams-and-Repos.md',
      },
      { label: 'Event', href: 'https://machzero.vercel.app' },
    ],
  },
  {
    id: 'zerohour-hackathon',
    title: 'ZEROHOUR',
    placement: '2nd place, state-level cybersecurity hackathon',
    role: 'Team lead',
    description:
      'Led the team behind ZEROHOUR, a C/C++ tool flagging possible TLS interception from handshake fingerprint shifts.',
    links: [
      { label: 'Project details', href: '/project/zerohour', kind: 'internal' },
      { label: 'Event', href: 'https://unstop.com/p/zerohour-shunya-club-1797247' },
      {
        label: 'Second-place certificate',
        href: 'https://drive.google.com/file/d/1kKPR7A2BqrFtwFOK3XfbyIUFFCHwVhq6/view?usp=sharing',
      },
      {
        label: 'Participation certificate',
        href: 'https://unstop.com/certificate-preview/c6acb76d-91c4-42f1-90ba-d6a61be4b19a',
      },
    ],
  },
  {
    id: 'yugaantar-devforge',
    title: 'Yugaantar DevForge',
    placement: 'Top 8 of 130 teams',
    role: 'Team member, Monsoon Twin',
    description:
      'Multiverse of Monsoon track — compared baseline and warmer Bay of Bengal weather simulations across India.',
    links: [
      { label: 'Project details', href: '/project/monsoon-twin', kind: 'internal' },
      { label: 'Event', href: 'https://yugaantar.org' },
      {
        label: 'Certificate',
        href: 'https://yugaantar.org/certificates/m57axm2fhs77eanr98zkvzakts8hghq9-q579fqhjjvgm1w0w8pebjtfzzs8kbxt0',
      },
    ],
  },
  {
    id: 'pixels-community',
    title: 'PIXELS',
    placement: 'PES University community',
    role: 'Member and video editor',
    description: 'I edit videos with PES University’s photography and visual media community.',
    links: [{ label: 'Club', href: 'https://pixels.framer.photos' }],
  },
];

export const EXPERIENCE: ExperienceEntry[] = [
  {
    role: 'Software Developer Intern',
    organization: 'Glowish Technologies LLP',
    period: 'February–August 2026',
    summary:
      'Built React interfaces connected to Java and Spring Boot REST APIs and worked with PostgreSQL queries.',
  },
  {
    role: 'Freelance Software Developer',
    organization: 'Independent',
    period: 'October 2025–January 2026',
    summary:
      'Built a React and SQL billing application that generated PDF invoices and UPI QR codes matching the invoice amount.',
  },
];

export const EDUCATION: EducationEntry[] = [
  {
    degree: 'Master of Computer Applications',
    institution: 'PES University, Ring Road Campus, Bengaluru',
    period: '2026–2028, expected',
    status: 'Currently pursuing',
  },
  {
    degree: 'Bachelor of Computer Applications',
    institution: 'OM Sai Degree College, Bangalore University',
    period: '2023–2026',
    status: 'Completed',
  },
];

export const FOOTER_LINKS: ExternalLink[] = [
  { label: 'GitHub', href: 'https://github.com/choudharyjayesh668' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jayesh-choudhary-8b7201360/' },
  { label: 'X', href: 'https://x.com/jilu_choudhary' },
];
