// Profile content you can edit. Numbers and charts come from the GitHub data;
// everything below is copy and curation, kept in step with oulkabir.com.

export const config = {
  username: 'kabiir90',
  name: 'Mohamed Oulkabir',
  location: 'Casablanca, MA',
  // Typed into the terminal chip above the name.
  prompt: 'whoami',
  // Line under the name; [text, isLink] parts.
  roleLine: [['Software Developer at ', false], ['maxmind.ma', true], [' · Final-year Master’s student at ESTEM', false]],

  // The site's fact strip.
  facts: [
    ['CURRENTLY', 'MaxMind.ma'],
    ['STUDYING', 'Master’s · ESTEM'],
    ['EXPERIENCE', '2+ years · pro & freelance'],
    ['SPEAKS', 'AR · FR · EN · IT'],
  ],

  // Languages hidden from the analytics strip (e.g. 'HTML' for generated docs).
  excludeLanguages: [],
  maxLanguages: 6,

  // Mirrors the "$ ls ~/stack" panel and the Engineering section on the site.
  // Optional `note` shows under the directory name.
  stack: [
    { dir: 'frontend', items: ['React', 'Next.js', 'Angular', 'Vue.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'] },
    { dir: 'backend', items: ['Node.js', 'Express', 'Java', 'Spring Boot', 'PHP', 'Laravel', '.NET'] },
    { dir: 'mobile', items: ['Flutter', 'Dart', 'React Native', 'Expo'] },
    { dir: 'databases', items: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQL Server', 'Firebase'] },
    { dir: 'system-design', items: ['Layered architecture', 'MVC', 'SOLID', 'Design patterns', 'REST API design', 'Caching', 'Pagination', 'SQL indexes', 'CDN & ISR'] },
    { dir: 'infra', items: ['Docker', 'Linux servers', 'CI/CD', 'GitHub Actions', 'Vercel', 'Environments'] },
    // The site marks Agile as studied, not yet used in a professional Scrum team.
    { dir: 'agile', note: 'studied', items: ['Scrum', 'Sprints & backlog', 'User stories', 'Retrospectives', 'ISO/IEC 25010'] },
    { dir: 'ecommerce', items: ['Shopify'] },
    { dir: 'tools', items: ['Git', 'GitHub', 'Figma'] },
  ],
};
