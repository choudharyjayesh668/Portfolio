export const SNAPSHOT_DATE = '28 Dec 2026'

export const SITE = {
  name: 'Jayesh Choudhary',
  roleLine: 'Bengaluru, India',
  email: 'choudharyjayesh@muse.ai',
  githubUsername: 'choudharyjayesh668',
  leetcodeUsername: 'Jayeshchoudhary9503',
  resumeFilename: 'Jayesh Choudhary Resume.pdf',
  about:
    'I build tools for problems I run into — QuickQuit for closing Mac apps without losing save prompts, and JiluDB for exploring how storage engines persist data to disk. I’m focused on backend engineering, distributed systems, and fintech, and I edit video with PIXELS at PES University.',
  links: {
    github: 'https://github.com/choudharyjayesh668',
    linkedin: 'https://www.linkedin.com/in/jayesh-choudhary-8b7201360/',
    leetcode: 'https://leetcode.com/u/Jayeshchoudhary9503/',
    x: 'https://x.com/jilu_choudhary',
    instagram: 'https://www.instagram.com/jayeshchoudhayy/',
    adobePr: 'https://github.com/adobe/react-spectrum/pull/11126',
    externalComments:
      'https://github.com/issues?q=is%3Aissue%20is%3Apublic%20commenter%3Achoudharyjayesh668%20-user%3Achoudharyjayesh668',
    allPrs:
      'https://github.com/pulls?q=is%3Apr+is%3Apublic+author%3Achoudharyjayesh668',
    externalPrs:
      'https://github.com/pulls?q=is%3Apr+is%3Apublic+author%3Achoudharyjayesh668+-user%3Achoudharyjayesh668',
  },
}

export const FEATURED_OPEN_SOURCE = {
  repo: 'Adobe React Spectrum',
  prLabel: '#11126',
  originalTitle: 'fix: provide field and overlay context to custom render roots',
  prUrl: 'https://github.com/adobe/react-spectrum/pull/11126',
  issueLabel: '#10626',
  issueUrl: 'https://github.com/adobe/react-spectrum/issues/10626',
  status: 'Merged',
  title: 'Keeping custom inputs accessible',
  summary:
    'I fixed an accessibility issue in Adobe React Spectrum that caused custom input fields to lose their labels and affected tooltip and popover positioning.',
  problem:
    'Custom TextField and SearchField labels sat outside React context and lost their accessible names; Popover and Tooltip arrows mispositioned.',
  solution:
    'Moved context providers around custom render roots and added regression and browser focus tests.',
  stack: ['React Aria Components', 'TypeScript', 'Jest'],
}

export const OPEN_SOURCE_ISSUES = [
  {
    id: 'rs-5279',
    label: 'React Spectrum #5279',
    url: 'https://github.com/adobe/react-spectrum/issues/5279#issuecomment-7903897143',
    secondaryLabel: 'Storybook repro',
    secondaryUrl:
      'https://github.com/choudharyjayesh668/react-spectrum/blob/283e3052e20c6d035de7328bfff75e9d86536567/packages/react-aria-components/stories/GridList.stories.tsx#L252-L309',
    status: 'Reproduction',
    summary: 'Compared two GridList drag modes; default mode lost drag button hover and press feedback.',
  },
  {
    id: 'rs-9630',
    label: 'React Spectrum #9630',
    url: 'https://github.com/adobe/react-spectrum/issues/9630#issuecomment-8086684610',
    status: 'Reproduction',
    summary: 'Reproduced focus ring appearing after pointer selection in a Spectrum 2 menu.',
  },
  {
    id: 'tastecode-2852',
    label: 'TasteCode #2852',
    url: 'https://github.com/Leonxlnx/tastecode/issues/2852',
    status: 'Proposal only',
    summary: 'Requested an integrated editor.',
  },
]

export const PROJECTS = [
  {
    id: 'voltdex',
    kind: 'voltdex',
    label: 'Android catalogue',
    title: 'VoltDex',
    tagline: 'Offline electrical catalogue: “6 amp” matches “6A”, never “16A”.',
    summary:
      'Built for electrical retailers checking codes and reference prices offline without network delays.',
    technicalChoice:
      'SQLite FTS4 unit normalisation indexes exact rating tokens so substring matches do not leak 16A items.',
    note: '6 queries averaged 3–4 ms (SQLite DB time only, Android emulator, 10,000 synthetic products). Demo prices.',
    details: [
      'Search by code, brand, or specification; filter by price and colour.',
      'Favourites and product detail sharing.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Room', 'SQLite FTS4', 'Coil', 'DataStore'],
    links: [
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/voltdex', primary: true },
    ],
  },
  {
    id: 'quickquit',
    kind: 'quickquit',
    label: 'macOS utility',
    title: 'QuickQuit',
    tagline: 'Quit open Dock apps with Control + Shift + Q while keeping save prompts.',
    summary:
      'Finder stays open and exceptions live in a Keep Open list. Published on npm with automated GitHub Actions releases.',
    technicalChoice:
      'Sends standard macOS quit events instead of force-terminating processes, preserving unsaved-document prompts.',
    details: [
      'macOS 13+ with optional LaunchAgent startup at login.',
      'npm CLI installer and automated releases.',
    ],
    extraLinks: [
      { label: 'Quick Look & exclusions (#31)', url: 'https://github.com/choudharyjayesh668/QuickQuit/pull/31' },
      { label: 'Settings crash fix (#33)', url: 'https://github.com/choudharyjayesh668/QuickQuit/pull/33' },
      { label: 'Website repo', url: 'https://github.com/choudharyjayesh668/QuickQuit-Website' },
    ],
    stack: ['Swift', 'SwiftUI', 'AppKit', 'Node.js', 'Bun', 'GitHub Actions'],
    links: [
      { label: 'Website', url: 'https://www.quickquit.site/', primary: true },
      { label: 'Demo', url: 'https://www.quickquit.site/#demo' },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/QuickQuit' },
      { label: 'npm', url: 'https://www.npmjs.com/package/quickquit' },
    ],
  },
  {
    id: 'j-drive',
    kind: 'j-drive',
    label: 'File manager',
    title: 'J-Drive',
    tagline: 'Folder UI over a user’s own Telegram channel.',
    summary:
      'Multi-file uploads, progress tracking, previews, and downloads. Telegram stores files; MongoDB stores metadata.',
    technicalChoice:
      'Compound index with cursor pagination fetches 10 records per scroll page.',
    details: [
      'JWT cookie auth over Express and Mongoose.',
      'Folder management, previews, downloads, and uploads.',
    ],
    stack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT cookies', 'Telegram Bot API'],
    links: [
      { label: 'Live', url: 'https://j-drive.vercel.app/', primary: true },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/J-Drive' },
    ],
  },
  {
    id: 'speakfree',
    kind: 'speakfree',
    label: 'macOS dictation',
    title: 'SpeakFree',
    tagline: 'Hold Fn, speak, release to type at the cursor.',
    summary:
      'Menu bar dictation app powered by Gemini with a non-focus-stealing overlay.',
    technicalChoice:
      'Captures audio only while active and restores the prior clipboard after fallback paste.',
    details: [
      'macOS Accessibility APIs for insertion; Keychain for API keys.',
      'Cloud transcription via Gemini API.',
    ],
    extraLinks: [
      { label: 'Website repo', url: 'https://github.com/choudharyjayesh668/speakfree-website' },
    ],
    stack: ['Swift', 'Accessibility APIs', 'Gemini API', 'Keychain'],
    links: [
      { label: 'Website', url: 'https://speakfree-website.vercel.app/', primary: true },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/speakfree' },
    ],
  },
  {
    id: 'monsoon-twin',
    kind: 'monsoon-twin',
    label: 'Hackathon model',
    title: 'Monsoon Twin',
    tagline: 'India weather simulation comparing baseline vs +3°C Bay of Bengal.',
    summary:
      '32 × 36 grid using three days of weather to forecast up to 14 days with flood-risk mapping.',
    technicalChoice:
      'Runs baseline and perturbed initial states across six meteorological variables and visualises deltas.',
    note: 'Hackathon model. README reports 0.09–0.14 s for 10-day inference on a laptop CPU.',
    details: [
      'Yugaantar DevForge Track 2: Multiverse of Monsoon.',
      'Flood-risk visualisation over India with Leaflet.',
    ],
    extraLinks: [
      { label: 'CI PR (#4)', url: 'https://github.com/choudharyjayesh668/monsoon-twin/pull/4' },
    ],
    stack: ['Python', 'PyTorch', 'Apple MLX', 'NumPy', 'FastAPI', 'Leaflet'],
    links: [
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/monsoon-twin', primary: true },
      { label: 'CI (#4)', url: 'https://github.com/choudharyjayesh668/monsoon-twin/pull/4' },
    ],
  },
  {
    id: 'zerohour',
    kind: 'zerohour',
    label: 'Cybersecurity',
    title: 'ZEROHOUR',
    tagline: 'Detects potential MITM attacks in TLS connections without decrypting traffic.',
    summary:
      'A network security tool that detects potential man-in-the-middle attacks in TLS connections without decrypting network traffic.',
    technicalChoice:
      'Monitors TLS handshake fingerprint changes and applies the Threshold Random Walk (TRW) algorithm to flag suspicious deviations.',
    note: '2nd Place — State-Level Cybersecurity Hackathon · Team Lead',
    details: [
      'Role: Team Lead.',
      'Achievement: 2nd Place — State-Level Cybersecurity Hackathon.',
    ],
    stack: ['C', 'C++', 'TLS', 'Network Security', 'TRW Algorithm'],
    links: [
      { label: 'Demo', url: 'https://zerohour-pi.vercel.app/', primary: true },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/zerohour' },
    ],
  },
  {
    id: 'jiludb',
    kind: 'jiludb',
    label: 'Document database',
    title: 'JiluDB',
    tagline: 'Small Java document database exploring disk persistence.',
    summary:
      'Groups records into collections using in-memory hash maps, a custom serializer, and a startup parser.',
    technicalChoice:
      'Separates collection API from HashMap store and disk serializer/parser using pure Java NIO.',
    details: [
      'Supports insert, find, update, and delete.',
      'Zero external database libraries.',
    ],
    stack: ['Java', 'Collections', 'NIO', 'File I/O'],
    links: [
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/JiluDB', primary: true },
    ],
  },
]

export const EXPERIENCE = [
  {
    role: 'Software Developer Intern',
    company: 'Glowish Technologies LLP',
    period: 'February 2026 – August 2026',
    summary: 'Built React UIs connected to Java/Spring Boot REST APIs and PostgreSQL queries.',
  },
  {
    role: 'Freelance Software Developer',
    company: 'Independent',
    period: 'October 2025 – January 2026',
    summary: 'Built a React & SQL billing app generating PDF invoices and amount-synced UPI QR codes.',
  },
]

export const EDUCATION = [
  {
    degree: 'Master of Computer Applications',
    institution: 'PES University',
    sub: 'Ring Road Campus, Bengaluru',
    period: '2026 – 2028 (Expected)',
    status: 'Currently pursuing',
    current: true,
  },
  {
    degree: 'Bachelor of Computer Applications',
    institution: 'OM Sai Degree College',
    sub: 'Bangalore University',
    period: '2023 – 2026',
    status: 'Completed',
    current: false,
  },
]

export const SNAPSHOT_STATS = {
  date: SNAPSHOT_DATE,
  leetcode: { total: 34, easy: 23, medium: 10, hard: 1 },
}
