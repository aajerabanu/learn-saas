import { additions } from './catalog';
import {
  LayoutDashboard,
  Compass,
  Library,
  Users,
  Bell,
  ChartPie,
  GraduationCap,
  Target,
  Award,
  Route,
  BookOpen,
  ClipboardCheck,
  Timer,
  FlaskConical,
  FolderKanban,
  RotateCcw,
  Bookmark,
  CalendarDays,
  ChartNoAxesCombined,
  Sparkles,
  LibraryBig,
  Settings,
} from 'lucide-react';

export const navigation = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    group: 'WORKSPACE',
  },
  {
    id: 'career-path',
    label: 'Cloud Career Path',
    icon: Compass,
    group: 'WORKSPACE',
  },
  {
    id: 'certifications/clf-c02/syllabus',
    label: 'Official Syllabus',
    icon: Library,
    group: 'WORKSPACE',
  },
  {
    id: 'learning-hub',
    label: 'AWS Learning Hub',
    icon: GraduationCap,
    group: 'RESOURCES',
  },
  { id: 'community', label: 'Community Hub', icon: Users, group: 'RESOURCES' },
  {
    id: 'certifications/clf-c02/readiness',
    label: 'Exam Readiness',
    icon: ChartPie,
    group: 'INTELLIGENCE',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: Bell,
    group: 'PRODUCTIVITY',
  },
  { id: 'goals', label: 'My Goals', icon: Target, group: 'WORKSPACE' },
  {
    id: 'certifications',
    label: 'Certifications',
    icon: Award,
    group: 'WORKSPACE',
  },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Route, group: 'WORKSPACE' },
  { id: 'daily', label: 'Daily Learning', icon: BookOpen, group: 'WORKSPACE' },
  {
    id: 'assessments',
    label: 'Assessments',
    icon: ClipboardCheck,
    group: 'PRACTICE',
  },
  { id: 'mock-exams', label: 'Mock Exams', icon: Timer, group: 'PRACTICE' },
  { id: 'labs', label: 'Hands-on Labs', icon: FlaskConical, group: 'PRACTICE' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, group: 'PRACTICE' },
  {
    id: 'revision',
    label: 'Smart Revision',
    icon: RotateCcw,
    group: 'INTELLIGENCE',
  },
  {
    id: 'notes',
    label: 'Notes & Bookmarks',
    icon: Bookmark,
    group: 'PRODUCTIVITY',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: CalendarDays,
    group: 'PRODUCTIVITY',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: ChartNoAxesCombined,
    group: 'INTELLIGENCE',
  },
  {
    id: 'ai-assistant',
    label: 'AI Learning Assistant',
    icon: Sparkles,
    group: 'INTELLIGENCE',
  },
  {
    id: 'resources',
    label: 'Resource Library',
    icon: LibraryBig,
    group: 'RESOURCES',
  },
  {
    id: 'admin',
    label: 'Admin Portal',
    icon: Settings,
    group: 'SYSTEM',
  },
  {
    id: 'settings',
    label: 'Profile & Settings',
    icon: Settings,
    group: 'ACCOUNT',
  },
];

export const publicPages = [
  'welcome',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'onboarding',
];
export const adminPages = [
  'admin',
  ...[
    ...additions,
    'certifications',
    'roadmaps',
    'modules',
    'lessons',
    'assessments',
    'mock-exams',
    'projects',
    'labs',
    'resources',
    'grading',
    'questions',

    'users',
    'settings',
  ].map((page) => 'admin/' + page),
];
export const paths = [
  {
    id: 'aws',
    name: 'AWS Solutions Architect',
    provider: 'Amazon Web Services',
    level: 'Associate',
    stages: [
      'Cloud Foundations',
      'Core AWS Services',
      'Architecture & Design',
      'Exam Preparation',
    ],
  },
  {
    id: 'devops',
    name: 'DevOps Foundations',
    provider: 'CloudPath',
    level: 'Foundational',
    stages: [
      'DevOps Foundations',
      'Delivery Workflows',
      'Infrastructure & Operations',
      'Portfolio Review',
    ],
  },
];

export type Goal = {
  id: string;
  title: string;
  date: string;
  done: boolean;
  path?: string;
};
export type Session = {
  id: string;
  date: string;
  minutes: number;
  path: string;
};
export type StudyPlan = {
  targets: Record<string, string>;
  achievements: Record<string, string>;
  checklists: Record<string, string[]>;
  dates: Record<string, string>;
  paused: boolean;
  records: Record<string, string>;
  reviews: Record<string, { date: string; level: number }>;
  history: string[];
  selected?: string;
};
export type Profile = {
  plan?: StudyPlan;
  name: string;
  level: string;
  interest: string;
  minutes: number;
  path: string;
  goals: Goal[];
  sessions: Session[];
  finishedSteps?: string[];
  completed: Record<string, number[]>;
  starts: Record<string, string>;
  theme: 'light' | 'dark';
};

export const blank: Profile = {
  name: '',
  level: 'Beginner',
  interest: 'Cloud architecture',
  minutes: 30,
  path: '',
  goals: [],
  sessions: [],
  completed: {},
  starts: {},
  theme: 'light',
};

export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function demoName(value?: string) {
  return value?.trim().toLowerCase() === 'aajera' ? 'aajera' : 'aajerabanu';
}

export function demoProfile(): Profile {
  return {
    ...blank,
    name: demoName(),
    path: 'aws',
    completed: { aws: [0] },
    starts: { aws: day(-4) },
    goals: [
      {
        id: 'sample',
        title: 'Prepare for the AWS Solutions Architect exam',
        date: day(42),
        done: false,
        path: 'aws',
      },
    ],
    sessions: [25, 40, 20, 55, 35].map((minutes, index) => ({
      id: 'sample-' + index,
      date: day(index - 4),
      minutes,
      path: 'aws',
    })),
  };
}

export function roadmapDates(
  start: string,
  target: string | undefined,
  steps: number,
) {
  const startTime = Date.parse(start);
  const dayLength = 86_400_000;
  const span = target
    ? Math.max(0, (Date.parse(target) - startTime) / dayLength)
    : steps - 1;
  return Array.from({ length: steps }, (_, index) => {
    const offset = steps > 1 ? Math.round((index * span) / (steps - 1)) : 0;
    return new Date(startTime + offset * dayLength).toISOString().slice(0, 10);
  });
}

export function streak(sessions: Session[]) {
  const dates = new Set(sessions.map((session) => session.date));
  let offset = dates.has(day()) ? 0 : -1;
  let count = 0;
  while (dates.has(day(offset--))) count++;
  return count;
}
