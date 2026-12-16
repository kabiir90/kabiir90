// Profile content you can edit. Numbers and charts come from the GitHub data;
// everything below is copy and curation.

export const config = {
  username: 'kabiir90',
  name: 'Mohamed Oulkabir',
  role: 'Software Developer',
  location: 'Casablanca, Morocco',

  // Typed out in the hero terminal: [command, output]. Keep each under ~48 chars.
  terminal: [
    ['--focus', 'backend & APIs · full-stack · automation'],
    ['--builds', 'scalable apps, services, tooling'],
  ],

  // Languages hidden from the language panel (e.g. 'HTML' for generated docs).
  excludeLanguages: [],
  maxLanguages: 6,

  // Icons: api · ui · data · loop · layers · bolt (see scripts/cards.mjs).
  stack: [
    { layer: 'Backend', note: 'APIs & services', icon: 'api', items: ['Node.js', 'Express', 'C# / .NET', 'REST APIs'] },
    { layer: 'Frontend', note: 'interfaces', icon: 'ui', items: ['TypeScript', 'React', 'Angular', 'Vite', 'HTML/CSS'] },
    { layer: 'Data', note: 'storage & queries', icon: 'data', items: ['MongoDB', 'SQL'] },
    { layer: 'Delivery', note: 'workflow & tooling', icon: 'loop', items: ['Git', 'GitHub Actions', 'Shell', 'Claude Code'] },
  ],
};
