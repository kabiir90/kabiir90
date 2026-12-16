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

  // Mirrors the "$ ls ~/stack" panel on the site.
  stack: [
    { dir: 'frontend', items: ['React', 'Next.js', 'Angular', 'Vue.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'] },
    { dir: 'backend', items: ['Node.js', 'Express', 'Java', 'Spring Boot', 'PHP', 'Laravel', '.NET'] },
    { dir: 'mobile', items: ['Flutter', 'Dart', 'React Native', 'Expo'] },
    { dir: 'databases', items: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQL Server', 'Firebase'] },
    { dir: 'ecommerce', items: ['Shopify'] },
    { dir: 'devops', items: ['Docker', 'Linux', 'Git', 'GitHub', 'GitHub Actions', 'Vercel', 'Figma'] },
  ],
};
