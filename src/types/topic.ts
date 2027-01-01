export type TopicCategory =
  | 'Tech'
  | 'Science'
  | 'History'
  | 'Psychology'
  | 'Design';

export const TOPIC_CATEGORIES: readonly TopicCategory[] = [
  'Tech',
  'Science',
  'History',
  'Psychology',
  'Design',
] as const;

export const TOTAL_DAYS = 365;

export type SocialPlatform = 'X' | 'Threads' | 'LinkedIn';

export interface TopicDraft {
  title: string;
  category: TopicCategory;
  hook: string;
  bullets: [string, string, string];
  analogy: string;
}

export interface TopicEntry extends TopicDraft {
  id: string;
  dayNumber: number;
  createdAt: string;
}
