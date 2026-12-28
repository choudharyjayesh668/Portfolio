export const SNAPSHOT_DATE = '28 Dec 2026'

export const SITE = {
  name: 'Jayesh Choudhary',
  roleLine: 'Software developer · Bengaluru, India',
  email: 'choudharyjayesh668@gmail.com',
  githubUsername: 'choudharyjayesh668',
  leetcodeUsername: 'Jayeshchoudhary9503',
  resumeFilename: 'Jayesh Choudhary Resume.pdf',
  availability:
    'I’m open to software engineering internships and entry-level roles in Bengaluru, especially in backend and full-stack development.',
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
  prUrl: 'https://github.com/adobe/react-spectrum/pull/11126',
  issueLabel: '#10626',
  issueUrl: 'https://github.com/adobe/react-spectrum/issues/10626',
  status: 'Merged',
  title: 'Keeping custom inputs accessible',
  problem:
    'A custom text or search field could lose its accessible name because its label sat outside the React context it needed. Popovers and tooltips had a related problem with arrow positioning.',
  solution:
    'I moved the context providers around the custom render roots in TextField, SearchField, Popover and Tooltip. I added regression tests, including a browser check that clicks a label, verifies focus and types into the field.',
  stack: ['React Aria Components', 'TypeScript', 'Jest', 'Browser testing'],
}

export const OPEN_SOURCE_ACTIVE = [
  {
    id: 'adobe-skills-1118',
    repo: 'Adobe Skills',
    prLabel: '#1118',
    url: 'https://github.com/adobe/skills/pull/1118',
    status: 'Open',
    summary:
      'I added a dedicated GitHub Actions job for five Stardust browser test files that the existing CI setup skipped. It runs Playwright and Chromium with pinned dependencies.',
    localEvidence:
      'Local test evidence reported in the PR: 5 browser test files and 13 runner tests passing locally. Upstream CI status is tracked separately on GitHub.',
  },
  {
    id: 'lightningcss-1474',
    repo: 'Lightning CSS',
    prLabel: '#1474',
    url: 'https://github.com/parcel-bundler/lightningcss/pull/1474',
    status: 'Open',
    summary:
      'I clarified when the parser drops a declaration with a warning and when it preserves an unfamiliar value. The changes cover the website and TypeScript docs.',
  },
  {
    id: 'react-spectrum-11193',
    repo: 'Adobe React Spectrum',
    prLabel: '#11193',
    url: 'https://github.com/adobe/react-spectrum/pull/11193',
    status: 'Draft',
    summary:
      'I proposed an API that lets apps plug their own speech recognizer into the prompt field while keeping the built-in microphone button, keyboard controls and transcript insertion.',
    localEvidence:
      'Draft uses an optional createSpeechRecognizer factory with Web Speech as the default. Tested interim and final transcripts, cursor position and controlled inputs. Local test evidence reported in the PR: 171 AI component tests and 75 server-rendering tests passing locally.',
  },
]

export const OPEN_SOURCE_COLLABORATIONS = [
  {
    id: 'nxtassignment-4',
    repo: 'NXTAssignment',
    prLabel: '#4',
    url: 'https://github.com/MahimMehta05/NXTAssignment/pull/4',
    status: 'Merged',
    summary:
      'I added a check that rejects repeat submissions before asking for a timestamp and keeps the original record intact.',
  },
  {
    id: 'nxtassignment-1',
    repo: 'NXTAssignment',
    prLabel: '#1',
    url: 'https://github.com/MahimMehta05/NXTAssignment/pull/1',
    status: 'Merged',
    summary: 'I added a status report for deadlines, marks and submission history.',
  },
]

export const OPEN_SOURCE_ARCHIVE = [
  {
    id: 'rs-5279',
    label: 'React Spectrum #5279',
    url: 'https://github.com/adobe/react-spectrum/issues/5279#issuecomment-7903897143',
    secondaryLabel: 'Storybook reproduction',
    secondaryUrl:
      'https://github.com/choudharyjayesh668/react-spectrum/blob/283e3052e20c6d035de7328bfff75e9d86536567/packages/react-aria-components/stories/GridList.stories.tsx#L252-L309',
    status: 'Reproduction',
    summary:
      'Compared two GridList drag modes. The default mode lost hover and press feedback on the drag button. Reordering worked in both.',
  },
  {
    id: 'rs-9630',
    label: 'React Spectrum #9630',
    url: 'https://github.com/adobe/react-spectrum/issues/9630#issuecomment-8086684610',
    status: 'Reproduction',
    summary:
      'Reproduced a focus ring appearing after a pointer selection in a Spectrum 2 menu.',
  },
  {
    id: 'storybook-37744',
    label: 'Storybook #37744',
    url: 'https://github.com/storybookjs/storybook/pull/37744',
    status: 'Closed without merge',
    summary:
      'Proposed resolving aliased story exports so the Code panel could display the function source.',
  },
  {
    id: 'checkstyle-22504',
    label: 'Checkstyle #22504',
    url: 'https://github.com/checkstyle/checkstyle/pull/22504',
    status: 'Closed without merge',
    summary:
      'Investigated misplaced comments on declarations without explicit access modifiers and proposed XPath rule changes.',
  },
  {
    id: 'tastecode-2852',
    label: 'TasteCode #2852',
    url: 'https://github.com/Leonxlnx/tastecode/issues/2852',
    status: 'Proposal only',
    summary: 'Filed a feature request for an integrated editor.',
  },
]

export const PROJECTS = [
  {
    id: 'quickquit',
    kind: 'quickquit',
    label: 'Native macOS utility',
    title: 'QuickQuit',
    tagline: 'One shortcut to quit your apps and keep your save prompts.',
    summary:
      'I built a Mac utility that asks open Dock apps to quit with Control + Shift + Q. Each app can still ask you to save your work. Finder stays open, and you can add exceptions to a Keep Open list.',
    technicalChoice:
      'Uses standard macOS quit events so unsaved-document prompts behave normally rather than force-terminating processes.',
    details: [
      'Supports macOS 13+ with optional LaunchAgent startup at login.',
      'Published the installer on npm and automated releases with GitHub Actions.',
    ],
    extraLinks: [
      {
        label: 'Background app exclusions & Quick Look (#31)',
        url: 'https://github.com/choudharyjayesh668/QuickQuit/pull/31',
      },
      {
        label: 'Settings crash fix (#33)',
        url: 'https://github.com/choudharyjayesh668/QuickQuit/pull/33',
      },
      {
        label: 'Companion website repository',
        url: 'https://github.com/choudharyjayesh668/QuickQuit-Website',
      },
    ],
    stack: ['Swift', 'SwiftUI', 'AppKit', 'Node.js', 'Bun', 'GitHub Actions'],
    links: [
      { label: 'Website', url: 'https://www.quickquit.site/', primary: true },
      { label: 'Watch the demo', url: 'https://www.quickquit.site/#demo' },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/QuickQuit' },
      { label: 'npm', url: 'https://www.npmjs.com/package/quickquit' },
    ],
  },
  {
    id: 'voltdex',
    kind: 'voltdex',
    label: 'Offline Android catalogue',
    title: 'VoltDex',
    tagline: 'Find a 6A switch without getting 16A results.',
    summary:
      'I built VoltDex for electrical retailers who need to check a product code or reference price while a customer waits. The catalogue works offline. A search for “6 amp” also finds “6A”, while “16A” stays separate.',
    technicalChoice:
      'SQLite FTS4 with unit normalisation indexes “6 amp” and “6A” as exact rating tokens so substring matches do not leak 16A items.',
    note:
      'Six example queries took 3–4 ms each in a SQLite benchmark on one Android emulator with 10,000 synthetic products (database time only). Demonstration prices.',
    details: [
      'Search by product code, brand or specification without network access.',
      'Filter by price and colour, save favourites and share product details.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Room', 'SQLite FTS4', 'Coil', 'DataStore'],
    links: [
      {
        label: 'Android source & benchmark',
        url: 'https://github.com/choudharyjayesh668/voltdex',
        primary: true,
      },
    ],
  },
  {
    id: 'j-drive',
    kind: 'j-drive',
    label: 'Full-stack file manager',
    title: 'J-Drive',
    tagline: 'Find a file without scrolling through months of Telegram messages.',
    summary:
      'I built a folder view over a user’s own Telegram channel. Users can upload several files, track progress, preview documents and download them. Telegram stores the files. MongoDB stores account data and file metadata.',
    technicalChoice:
      'A compound index and cursor-based pagination fetch ten file records at a time as the user scrolls.',
    details: [
      'Authenticated with JWT cookies over Express and Mongoose.',
      'Multiple-file uploads with progress tracking, previews, downloads and folder organisation.',
    ],
    stack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT cookies', 'Telegram Bot API'],
    links: [
      { label: 'Open J-Drive', url: 'https://j-drive.vercel.app/', primary: true },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/J-Drive' },
    ],
  },
  {
    id: 'speakfree',
    kind: 'speakfree',
    label: 'macOS dictation',
    title: 'SpeakFree',
    tagline: 'Hold Fn, speak, then release to type at the cursor.',
    summary:
      'I built a menu bar app that transcribes speech with Gemini and inserts the result into the active text field. The recording overlay follows the active display without taking focus. If the app needs to paste text, it preserves the previous clipboard contents.',
    technicalChoice:
      'Captures microphone input only during active dictation and restores the prior clipboard buffer after fallback pasting.',
    details: [
      'Uses macOS Accessibility APIs for cursor insertion and Keychain for API key storage.',
      'Transcription runs through the Gemini cloud service.',
    ],
    extraLinks: [
      {
        label: 'Companion website repository',
        url: 'https://github.com/choudharyjayesh668/speakfree-website',
      },
    ],
    stack: ['Swift', 'macOS Accessibility APIs', 'Gemini API', 'Keychain'],
    links: [
      { label: 'Website', url: 'https://speakfree-website.vercel.app/', primary: true },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/speakfree' },
    ],
  },
  {
    id: 'monsoon-twin',
    kind: 'monsoon-twin',
    label: 'Team project · Yugaantar DevForge',
    title: 'Monsoon Twin',
    tagline: 'What changes if the Bay of Bengal starts 3°C warmer?',
    summary:
      'Our team built a weather model for India that compares a baseline forecast with a modified starting condition. It uses three days of weather on a 32 × 36 grid to simulate up to 14 days and visualises changes on a map.',
    technicalChoice:
      'Evaluates a baseline trajectory alongside a perturbed initial grid state across six meteorological variables and renders the delta.',
    note:
      'Hackathon model. The project README reports 0.09–0.14 seconds for a ten-day inference request on a laptop CPU.',
    details: [
      'Built for Track 2: Multiverse of Monsoon at Yugaantar DevForge.',
      'Includes flood-risk visualisation over India via Leaflet.',
    ],
    extraLinks: [
      {
        label: 'CI workflow PR (#4)',
        url: 'https://github.com/choudharyjayesh668/monsoon-twin/pull/4',
      },
    ],
    stack: ['Python', 'PyTorch', 'Apple MLX', 'NumPy', 'FastAPI', 'Leaflet'],
    links: [
      {
        label: 'Source & results',
        url: 'https://github.com/choudharyjayesh668/monsoon-twin',
        primary: true,
      },
      {
        label: 'CI work (#4)',
        url: 'https://github.com/choudharyjayesh668/monsoon-twin/pull/4',
      },
    ],
  },
  {
    id: 'jiludb',
    kind: 'jiludb',
    label: 'Java document database',
    title: 'JiluDB',
    tagline: 'How does a document survive a restart?',
    summary:
      'I wrote a small document database in Java to understand storage engines. It groups records into collections, uses hash maps for in-memory operations and saves them to disk with a custom serializer. A parser reconstructs the data on startup.',
    technicalChoice:
      'Separates the collection API layer from the in-memory HashMap store and custom disk serializer/parser.',
    details: [
      'Supports insert, find, update and delete operations.',
      'Built using standard Java Collections, NIO and file I/O with no external database library.',
    ],
    stack: ['Java', 'Collections', 'NIO', 'File I/O'],
    links: [
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/JiluDB', primary: true },
    ],
  },
]

export const ARCHIVE_PROJECTS = [
  {
    title: 'URL Shortener',
    url: 'https://github.com/choudharyjayesh668/url-shortner',
    summary:
      'Node.js, Express and MongoDB. Generates shortened links, redirects visitors and rate-limits requests.',
  },
  {
    title: 'JWT Authentication Setup',
    url: 'https://github.com/choudharyjayesh668/JWT-Authentication-Setup',
    summary:
      'Reusable Express 5 authentication API with MongoDB, Mongoose and an optional React demo.',
  },
  {
    title: 'LogicVault',
    url: 'https://github.com/choudharyjayesh668/LogicVault',
    summary: 'Java problem-solving practice.',
  },
  {
    title: 'Smart Task Management System',
    url: 'https://github.com/choudharyjayesh668/Smart-Task-Management-System',
    summary: 'Java console app for tracking tasks, priorities and status.',
  },
  {
    title: 'Java Contact Manager',
    url: 'https://github.com/choudharyjayesh668/Java-Contact-Manager',
    summary: 'Java terminal app with contact search, sorting and editing.',
  },
]

export const CLIENT_WORK = [
  {
    name: 'BillNest',
    summary: 'Billing, inventory and quotations app built with React and SQL.',
  },
  {
    name: 'Lakshmi Industries',
    summary: 'Product website built with React, Express and MongoDB.',
  },
]

export const EXPERIENCE = [
  {
    role: 'Software Developer Intern',
    company: 'Glowish Technologies LLP',
    period: 'February–August 2026',
    summary:
      'I built React interfaces and connected them to Java and Spring Boot REST APIs. I worked on PostgreSQL queries and database operations behind those features.',
  },
  {
    role: 'Freelance Software Developer',
    company: 'Independent',
    period: 'October 2025–January 2026',
    summary:
      'I built a React and SQL billing app that generates PDF invoices, receipts and quotations. The UPI QR code updates with the final bill amount so customers can scan and pay the correct total.',
  },
]

export const EDUCATION = [
  {
    degree: 'Master of Computer Applications',
    institution: 'PES University, Ring Road Campus, Bengaluru',
    period: '2026–2028 expected',
    status: 'Currently pursuing',
    current: true,
  },
  {
    degree: 'Bachelor of Computer Applications',
    institution: 'OM Sai Degree College, Bangalore University',
    period: '2023–June 2026',
    status: 'Completed',
    current: false,
  },
]

export const SKILL_GROUPS = [
  {
    group: 'Web',
    items: 'JavaScript, TypeScript, React, React Router, HTML, CSS, Tailwind CSS, Vite',
  },
  {
    group: 'Backend',
    items: 'Java, Spring Boot, Node.js, Express, REST APIs',
  },
  {
    group: 'Databases',
    items: 'PostgreSQL, MongoDB, MySQL, SQLite',
  },
  {
    group: 'Native apps',
    items: 'Swift, SwiftUI, AppKit, Kotlin, Jetpack Compose, Room',
  },
  {
    group: 'Systems and modelling',
    items: 'C, C++, Python, NumPy, PyTorch, Apple MLX',
  },
  {
    group: 'Testing and delivery',
    items: 'Jest, Storybook, Playwright, Git, GitHub Actions, Docker, npm, Bun',
  },
  {
    group: 'Currently learning',
    items: 'Data structures and algorithms in C++, backend architecture and distributed systems',
  },
]

export const SNAPSHOT_STATS = {
  date: SNAPSHOT_DATE,
  githubAll: {
    total: 21,
    merged: 15,
    open: 4,
    closedUnmerged: 2,
  },
  githubExternal: {
    total: 8,
    merged: 3,
    openForReview: 2,
    draft: 1,
    closedUnmerged: 2,
  },
  leetcode: {
    total: 34,
    easy: 23,
    medium: 10,
    hard: 1,
  },
}
