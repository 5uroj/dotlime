export interface AuthStatusResponse {
  logged: boolean;
  username?: string;
  theme?: 'dark' | 'light';
  'notification-number'?: number;
  admin?: boolean;
}

export type Theme = 'dark' | 'light';

export interface NavLink {
  label: string;
  path: string;
}

export interface Resource {
  link: string;
  topic: string;
}

export interface FailureSummary {
  id: string;
  title: string;
  snippet: string;
  originalGoal?: string; // Added
  timeSaved: string;
  costSaved: string;
  thanksCount: number;
  field: string;
  author: string;
  date: string;
  isLocked: boolean;
}

export interface FailureDetails extends FailureSummary {
  content: string;
  solutions?: string; // Added
  tags: string[];
  resources: Resource[];
  hasThanked?: boolean; // Added
  stats: {
    thanks: number;
    savedTimeCount: number;
    savedMoneyCount: number;
  };
  struct: {
    timeUnit: string;
    costCurrency: string;
  };
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface UserStats {
  failuresPosted: number;
  thanksReceived: number;
  timeSavedOthers: string;
  moneySavedOthers: string;
}

export interface UserProfile {
  username: string;
  email?: string;
  bio?: string;
  joinDate: string;
  thanksMessage?: string;
  stats: UserStats;
}

export type NotificationType = 'unlock_request' | 'saved_resource' | 'like' | 'award' | 'comment' | 'system' | 'unlock_approved' | 'unlock_declined';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
  requestMessage?: string;
}