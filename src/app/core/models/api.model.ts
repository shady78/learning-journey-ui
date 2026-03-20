export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors: string[];
}

export interface DashboardSummary {
  today: string;
  todayTotalTasks: number;
  todayCompletedTasks: number;
  todayCompletionPercentage: number;
  englishStreak: number;
  quranStreak: number;
  technicalStreak: number;
  currentFocusTopic: string | null;
  weekCompletionPercentage: number;
  weekTotalTasks: number;
  weekCompletedTasks: number;
  categorySummaries: CategorySummary[];
  recentActivity: RecentActivity[];
}

export interface CategorySummary {
  category: string;
  total: number;
  completed: number;
  percentage: number;
}

export interface RecentActivity {
  type: string;
  description: string;
  date: string;
}

export interface DailyTask {
  id: string;
  title: string;
  category: string;
  isCompleted: boolean;
  notes?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  recurrenceType: string;
}

export interface CreateTaskRequest {
  title: string;
  category: string;
  notes?: string;
  date: string;
}

export interface UpdateTaskRequest {
  title?: string;
  category?: string;
  isCompleted?: boolean;
  notes?: string;
}

export interface EnglishEntry {
  id: string;
  date: string;
  listeningMinutes: number;
  newWords: string[];
  speakingNotes?: string;
  technicalTopic?: string;
  didTransportListening: boolean;
  dailyNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnglishEntryRequest {
  date: string;
  listeningMinutes: number;
  newWords: string[];
  speakingNotes?: string;
  technicalTopic?: string;
  didTransportListening: boolean;
  dailyNotes?: string;
}

export interface UpdateEnglishEntryRequest {
  listeningMinutes?: number;
  newWords?: string[];
  speakingNotes?: string;
  technicalTopic?: string;
  didTransportListening?: boolean;
  dailyNotes?: string;
}

export interface QuranEntry {
  id: string;
  date: string;
  memorizedFrom?: string;
  memorizedTo?: string;
  revisionNotes?: string;
  durationMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuranEntryRequest {
  date: string;
  memorizedFrom?: string;
  memorizedTo?: string;
  revisionNotes?: string;
  durationMinutes: number;
}

export interface UpdateQuranEntryRequest {
  memorizedFrom?: string;
  memorizedTo?: string;
  revisionNotes?: string;
  durationMinutes?: number;
}

export interface TechnicalTopic {
  id: string;
  title: string;
  level: string;
  progressPercentage: number;
  currentResource?: string;
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTechnicalTopicRequest {
  title: string;
  level: string;
  progressPercentage: number;
  currentResource?: string;
  notes?: string;
  isCompleted: boolean;
}

export interface UpdateTechnicalTopicRequest {
  title?: string;
  level?: string;
  progressPercentage?: number;
  currentResource?: string;
  notes?: string;
  isCompleted?: boolean;
}

export interface WeeklyReview {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  completedSummary?: string;
  missedSummary?: string;
  reflectionNotes?: string;
  nextWeekFocus?: string;
  completionPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWeeklyReviewRequest {
  weekStartDate: string;
  weekEndDate: string;
  completedSummary?: string;
  missedSummary?: string;
  reflectionNotes?: string;
  nextWeekFocus?: string;
  completionPercentage: number;
}

export interface UpdateWeeklyReviewRequest {
  completedSummary?: string;
  missedSummary?: string;
  reflectionNotes?: string;
  nextWeekFocus?: string;
  completionPercentage?: number;
}
