/**
 * Shared records for Hackathons & Community and direct /certificate/:id routes.
 * Preserves existing certificate IDs: machzero-2026, zerohour-hackathon,
 * yugaantar-devforge, pixels-community.
 */
export const ACHIEVEMENTS_CONFIG = [
  {
    id: 'machzero-2026',
    title: 'MachZero 2026',
    achievement: '2nd Place',
    issuer: 'Open-Source Hackathon · Software Track',
    role: 'Team Lead',
    summary: 'Nuxt and Biome team contributions',
    date: '2026',
    description:
      'Led Team CHACHA at PES University’s open-source hackathon across Biome and Nuxt contributions.',
    longDescription:
      'Led Team CHACHA at PES University’s open-source hackathon, coordinating contributions across Biome and Nuxt. Both pull requests below are team contributions opened by teammates and are excluded from my personal PR totals.',
    tags: ['Open Source', 'Software Track', 'Team CHACHA', 'Biome', 'Nuxt'],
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
    achievement: '2nd Place',
    issuer: 'State-Level Cybersecurity Hackathon',
    role: 'Team Lead',
    summary: 'MITM detection project',
    date: '',
    description:
      'Led a team building a C/C++ tool to flag possible man-in-the-middle attacks in TLS connections without decrypting traffic.',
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
    achievement: 'Top 8 out of 130 teams',
    issuer: 'National-Level Hackathon',
    role: 'Team Member',
    summary: 'Monsoon Twin',
    date: '',
    description:
      'Built Monsoon Twin for the Multiverse of Monsoon track to compare how starting conditions affect simulated weather across India.',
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
    title: 'PIXELS',
    achievement: 'PES University',
    issuer: 'Photography and visual media community',
    role: 'Member and Video Editor',
    summary: 'Video editing & visual storytelling',
    date: '',
    description:
      'Member and video editor in PES University’s photography and visual media community.',
    longDescription:
      'Member and video editor in PES University’s photography and visual media community, collaborating with students on video edits and visual stories.',
    tags: ['Photography', 'Video Editing'],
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
