/**
 * Shared records for Hackathons & Community and direct /certificate/:id routes.
 * Preserves existing certificate IDs: machzero-2026, zerohour-hackathon,
 * yugaantar-devforge, pixels-community.
 */
export const ACHIEVEMENTS_CONFIG = [
  {
    id: 'machzero-2026',
    title: 'MachZero 2026',
    issuer: '2nd place, software track · Team lead · ₹20,000 team prize',
    date: '2026',
    description:
      'I led Team CHACHA at PES University’s open-source hackathon. We worked on a Markdown formatting bug in Biome and a public prefetch API for Nuxt. Our team placed second and won ₹20,000.',
    longDescription:
      'Led Team CHACHA at PES University’s open-source hackathon, coordinating contributions across Biome and Nuxt. Both pull requests below are team contributions opened by teammates and are excluded from my personal PR totals.',
    tags: ['Open Source', 'Team CHACHA', 'Biome', 'Nuxt'],
    teamContributions: [
      {
        label: 'Biome #12999',
        status: 'Merged',
        url: 'https://github.com/biomejs/biome/pull/12999',
        summary: 'Preserves a blank line after a blockquote at the end of a list item.',
      },
      {
        label: 'Nuxt #36886',
        status: 'Open',
        url: 'https://github.com/nuxt/nuxt/pull/36886',
        summary:
          'Proposes letting custom prefetch requests use Nuxt’s scheduling, deduplication and cancellation.',
      },
    ],
    links: [
      {
        label: 'Official standings',
        url: 'https://github.com/pesos/MachZero-2026/blob/main/Participants%20and%20Winners/WinningTeams-and-Repos.md',
        type: 'github',
      },
      { label: 'Event', url: 'https://machzero.vercel.app', type: 'event' },
    ],
  },
  {
    id: 'zerohour-hackathon',
    title: 'ZEROHOUR',
    issuer: '2nd place, state-level cybersecurity hackathon · Team lead',
    date: '',
    description:
      'I led a team that built a C/C++ tool to flag possible man-in-the-middle attacks by monitoring changes in TLS handshake fingerprints without decrypting traffic.',
    longDescription:
      'State-level cybersecurity hackathon project analysing TLS handshake fingerprints in C/C++ with the Threshold Random Walk (TRW) algorithm to flag suspicious changes without decrypting traffic.',
    tags: ['C/C++', 'TLS', 'Cybersecurity'],
    links: [
      { label: 'Demo', url: 'https://zerohour-pi.vercel.app/', type: 'demo' },
      { label: 'Event', url: 'https://unstop.com/p/zerohour-shunya-club-1797247', type: 'event' },
      {
        label: 'Second-place certificate',
        url: 'https://drive.google.com/file/d/1kKPR7A2BqrFtwFOK3XfbyIUFFCHwVhq6/view?usp=sharing',
        type: 'certificate',
      },
      { label: 'Source', url: 'https://github.com/choudharyjayesh668/zerohour', type: 'github' },
      {
        label: 'Participation certificate',
        url: 'https://unstop.com/certificate-preview/c6acb76d-91c4-42f1-90ba-d6a61be4b19a',
        type: 'certificate',
      },
    ],
  },
  {
    id: 'yugaantar-devforge',
    title: 'Yugaantar DevForge',
    issuer: 'Top 8 of 130 teams · National level',
    date: '',
    description:
      'Our team built Monsoon Twin for the Multiverse of Monsoon track. We used it to compare how changes in starting conditions affect simulated weather across India.',
    longDescription:
      'National-level hackathon project simulating a 32 × 36 weather grid over India across six meteorological variables for up to 14 days, comparing baseline and perturbed starting conditions.',
    tags: ['Python', 'PyTorch', 'Apple MLX', 'FastAPI'],
    links: [
      { label: 'Project', url: 'https://github.com/choudharyjayesh668/monsoon-twin', type: 'github' },
      { label: 'Event', url: 'https://yugaantar.org', type: 'event' },
      {
        label: 'Certificate',
        url: 'https://yugaantar.org/certificates/m57axm2fhs77eanr98zkvzakts8hghq9-q579fqhjjvgm1w0w8pebjtfzzs8kbxt0',
        type: 'certificate',
      },
    ],
  },
  {
    id: 'pixels-community',
    title: 'PIXELS · PES University',
    issuer: 'Member & video editor',
    date: '',
    description:
      'I’m a member and video editor in the university’s photography club. I work with other students on video edits and visual stories.',
    longDescription:
      'Member and video editor in PES University’s photography club, collaborating with students on video edits and visual stories.',
    tags: ['Photography Club', 'Video Editing'],
    links: [
      { label: 'Club website', url: 'https://pixels.framer.photos', type: 'event' },
      { label: 'Instagram', url: 'https://www.instagram.com/pixels.pesu/', type: 'event' },
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/company/pixels-photography-club/',
        type: 'event',
      },
    ],
  },
]
