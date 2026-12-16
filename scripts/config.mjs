// Profile content you can edit. Numbers and charts come from the GitHub data;
// everything below is copy and curation.

export const config = {
  username: 'kabiir90',
  name: 'Mohamed Oulkabir',
  role: 'Software Developer',
  location: 'Casablanca, MA',

  // Languages hidden from the language chart (e.g. 'HTML' for generated docs).
  excludeLanguages: [],
  maxLanguages: 6,

  capabilities: [
    { icon: 'api', title: 'Backend & APIs', text: 'REST services, auth, integrations' },
    { icon: 'data', title: 'Data', text: 'SQL & NoSQL modeling, queries' },
    { icon: 'ui', title: 'Frontend', text: 'React, Angular, responsive UI' },
    { icon: 'bolt', title: 'Automation', text: 'Scripts, pipelines, tooling' },
    { icon: 'layers', title: 'Architecture', text: 'Clean, layered, testable code' },
    { icon: 'loop', title: 'Delivery', text: 'Git workflows, CI, releases' },
  ],

  stack: [
    { layer: 'Frontend', items: ['TypeScript', 'JavaScript', 'React', 'Angular', 'Vite', 'HTML/CSS'] },
    { layer: 'Backend', items: ['Node.js', 'Express', 'C# / .NET', 'REST APIs'] },
    { layer: 'Data', items: ['MongoDB', 'SQL'] },
    { layer: 'Tooling', items: ['Git', 'GitHub Actions', 'Shell', 'Claude Code'] },
  ],

  // Repos shown as cards. `blurb` overrides the GitHub description when set.
  featured: [
    { repo: 'Software-Engineering-Skills', blurb: null },
    { repo: 'data-canvas-', blurb: null },
    { repo: 'Canva-Clone', blurb: null },
    { repo: 'API-Gest-Personell-.NET', blurb: null },
    { repo: 'shop-app-back', blurb: null },
    { repo: 'planing-week', blurb: null },
  ],
};
