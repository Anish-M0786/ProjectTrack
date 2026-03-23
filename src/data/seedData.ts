import type { Task, User, Priority, Status } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Chen',    color: '#6366f1', initials: 'AC' },
  { id: 'u2', name: 'Bob Martin',   color: '#ec4899', initials: 'BM' },
  { id: 'u3', name: 'Carlos Diaz',  color: '#f59e0b', initials: 'CD' },
  { id: 'u4', name: 'Dana Smith',   color: '#10b981', initials: 'DS' },
  { id: 'u5', name: 'Ethan Park',   color: '#3b82f6', initials: 'EP' },
  { id: 'u6', name: 'Fiona Walsh',  color: '#8b5cf6', initials: 'FW' },
];

const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES: Status[] = ['ToDo', 'InProgress', 'InReview', 'Done'];

const TASK_TITLES = [
  'Implement authentication flow', 'Fix pagination bug', 'Design dashboard layout',
  'Refactor API layer', 'Add unit tests for', 'Update documentation for',
  'Optimize database queries', 'Create onboarding wizard', 'Build notification system',
  'Set up CI/CD pipeline', 'Migrate legacy components', 'Implement dark mode',
  'Add export to CSV', 'Integrate payment gateway', 'Write E2E tests for',
  'Performance audit on', 'Security review of', 'Set up monitoring for',
  'Implement search functionality', 'Add multi-language support', 'Fix memory leak in',
  'Refactor state management', 'Create reusable chart component', 'Add caching layer to',
  'Deploy to staging environment', 'Conduct code review for', 'Implement lazy loading',
  'Add keyboard shortcuts', 'Fix accessibility issues in', 'Update dependencies for',
  'Implement rate limiting', 'Add data validation to', 'Create admin panel for',
  'Build REST API endpoint', 'Implement OAuth integration', 'Set up error tracking',
  'Migrate to TypeScript', 'Optimize bundle size', 'Add logging system',
  'Implement two-factor auth', 'Build user profile page', 'Create settings modal',
  'Fix race condition in', 'Add retry logic to', 'Implement file upload',
  'Create analytics dashboard', 'Add toast notifications', 'Build tooltip component',
  'Implement infinite scroll', 'Fix router issue in', 'Add form validation',
];

const MODULES = [
  'user module', 'checkout flow', 'admin panel', 'reporting service',
  'email system', 'search engine', 'analytics module', 'billing system',
  'notification service', 'media processor', 'data pipeline', 'auth service',
];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function dateOffset(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function generateTasks(count: number = 500): Task[] {
  const tasks: Task[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < count; i++) {
    const status = rand(STATUSES);
    const priority = rand(PRIORITIES);
    const assignee = rand(USERS);

    // Random due date: -30 to +60 days from today
    const dueDaysOffset = randInt(-30, 60);
    const dueDate = dateOffset(today, dueDaysOffset);

    // No start date for ~15% of tasks (edge case testing)
    const hasNoStartDate = Math.random() < 0.15;
    let startDate: string | null = null;

    if (!hasNoStartDate) {
      // Start date 5-20 days before due date
      const startOffset = dueDaysOffset - randInt(5, 20);
      startDate = dateOffset(today, startOffset);
    }

    const titleBase = rand(TASK_TITLES);
    const titleSuffix = titleBase.endsWith('for') || titleBase.endsWith('in')
      ? ` ${rand(MODULES)}`
      : '';

    tasks.push({
      id: `task-${i + 1}`,
      title: `${titleBase}${titleSuffix}`,
      status,
      priority,
      assigneeId: assignee.id,
      startDate,
      dueDate,
      description: `Task #${i + 1}: ${titleBase}${titleSuffix}. Priority: ${priority}, assigned to ${assignee.name}.`,
    });
  }

  return tasks;
}

export const SEED_TASKS: Task[] = generateTasks(500);
