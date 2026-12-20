export const additions = [
  'career',
  'domains',
  'objectives',
  'hub',
  'community',
];
export const content = [
  ...additions,
  'certifications',
  'modules',
  'roadmaps',
  'lessons',
  'questions',
  'assessments',
  'mock-exams',
  'labs',
  'projects',
  'resources',
  'settings',
];
export const personal = [
  'notes',
  'bookmarks',
  'events',
  'cards',
  'work',
  'progress',
  'favorites',
  'studied',
];
export const exams = ['assessments', 'mock-exams'];
export type Item = Record<string, string>;
export type Entry = {
  id: string;
  kind: string;
  status: string;
  data: Item;
  owner: string;
};
export type Attempt = {
  id: string;
  owner: string;
  exam: Item;
  kind: string;
  questions: Item[];
  answers: Item;
  flags: string[];
  start: number;
  end: number;
  finished: number;
  grades: Record<string, boolean>;
  score: number | null;
  revision: number;
};
export type Store = {
  admin: boolean;
  manageLearners?: boolean;
  user: string;
  entries: Entry[];
  attempts: Attempt[];
  users: Entry[];
  audit: Entry[];
};
export const modes = [
  'Single choice',
  'Multiple choice',
  'True or false',
  'Scenario',
  'Short answer',
  'Command',
];
export const lines = (value = '') =>
  value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
export const options = (q: Item) =>
  q.type === modes[2] ? ['True', 'False'] : lines(q.options);
export const manual = (q: Item) => modes.slice(4).includes(q.type);
export const title = (s: string) =>
  s.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase());
export const fields: Record<string, string[]> = {
  certifications: [
    'provider',
    'level',
    'version',
    'url',
    'verified',
    'threshold',
    'floor',
  ],
  career: ['level', 'duration', 'skills', 'order', 'prerequisites'],
  domains: ['path', 'domain', 'weight', 'version', 'url', 'verified'],
  objectives: ['path', 'objective', 'version', 'url', 'verified'],
  hub: ['description', 'url', 'verified'],
  community: ['description', 'url', 'verified'],
  modules: ['path', 'prerequisites'],
  roadmaps: ['path', 'module', 'day'],
  lessons: [
    'path',
    'module',
    'day',
    'objective',
    'body',
    'deck',
    'activity',
    'url',
    'verified',
  ],
  questions: [
    'bank',
    'path',
    'objective',
    'domain',
    'difficulty',
    'url',
    'topic',
    'type',
    'options',
    'answer',
    'explanation',
  ],
  assessments: [
    'path',
    'difficulty',
    'instructions',
    'minutes',
    'pass',
    'random',
    'questions',
  ],
  labs: [
    'path',
    'difficulty',
    'mode',
    'prerequisites',
    'steps',
    'expected',
    'url',
  ],
  projects: ['path', 'milestones', 'documentation'],
  resources: ['category', 'format', 'url'],
  settings: ['announcement'],
  notes: ['folder', 'tags', 'lesson', 'body', 'pinned'],
  bookmarks: ['url', 'tags', 'folder'],
  events: ['date', 'time', 'event'],
  cards: ['back', 'topic', 'date'],
  work: ['milestones', 'github', 'documentation', 'date'],
};
fields['mock-exams'] = fields.assessments;
