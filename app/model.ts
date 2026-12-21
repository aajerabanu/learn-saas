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

// The first destination in each section is its sidebar entry point.
export const sections = [
  { group: 'Aajera Space’s', label: 'Dashboard', pages: ['dashboard'] },
  {
    group: 'Aajera Space’s',
    label: 'Certifications',
    pages: ['certifications', 'career-path', 'certifications/clf-c02'],
  },
  {
    group: 'Aajera Space’s',
    label: 'Official syllabus',
    pages: ['certifications/clf-c02/syllabus'],
  },
  {
    group: 'Aajera Space’s',
    label: 'Study plan',
    pages: ['roadmap', 'goals', 'calendar'],
  },
  { group: 'Aajera Space’s', label: 'Daily lesson', pages: ['daily'] },
  {
    group: 'Practice',
    label: 'Exam practice',
    pages: ['assessments', 'mock-exams', 'revision'],
  },
  { group: 'Practice', label: 'Labs & projects', pages: ['labs', 'projects'] },
  {
    group: 'Practice',
    label: 'Progress',
    pages: ['analytics', 'certifications/clf-c02/readiness'],
  },
  {
    group: 'Study tools',
    label: 'Library',
    pages: ['knowledge-base', 'learning-hub', 'resources', 'community'],
  },
  { group: 'Study tools', label: 'Notebook', pages: ['notes'] },
  { group: 'Study tools', label: 'Study assistant', pages: ['ai-assistant'] },
  { group: 'Manage', label: 'Administration', pages: ['admin'] },
];

export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'career-path', label: 'Career path', icon: Compass },
  {
    id: 'certifications/clf-c02',
    label: 'Cloud Practitioner',
    icon: GraduationCap,
  },
  {
    id: 'certifications/clf-c02/syllabus',
    label: 'Official syllabus',
    icon: Library,
  },
  { id: 'roadmap', label: 'Roadmap', icon: Route },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'daily', label: 'Daily lesson', icon: BookOpen },
  { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
  { id: 'mock-exams', label: 'Mock exams', icon: Timer },
  { id: 'revision', label: 'Revision', icon: RotateCcw },
  { id: 'labs', label: 'Hands-on labs', icon: FlaskConical },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  {
    id: 'certifications/clf-c02/readiness',
    label: 'Exam readiness',
    icon: ChartPie,
  },
  { id: 'knowledge-base', label: 'AWS knowledge base', icon: Library },
  { id: 'learning-hub', label: 'AWS training', icon: GraduationCap },
  { id: 'resources', label: 'Resources', icon: LibraryBig },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'notes', label: 'Notebook', icon: Bookmark },
  { id: 'ai-assistant', label: 'Study assistant', icon: Sparkles },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'admin', label: 'Administration', icon: Settings },
  { id: 'settings', label: 'Profile & settings', icon: Settings },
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
    provider: 'Aajera Space’s',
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
  assignments?: Record<string, string>;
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
  progressResetAt?: number;
  plan?: StudyPlan;
  name: string;
  level: string;
  interest: string;
  minutes: number;
  path: string;
  goals: Goal[];
  sessions: Session[];
  readingDays?: Record<string, string[]>;
  catmateMuted?: boolean;
  catmateDismissed?: string;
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
