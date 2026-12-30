import { apiFetch } from '@/lib/api';
import type { JobView } from '@/lib/learning-paths-api';

// Mirrors the lessons, dashboard and learning-paths controllers in packages/api.
export type StreakView = { current: number; longest: number; learnedToday: boolean; today: string; week: boolean[] };
export type PathSummary = {
  id: string;
  title: string;
  summary: string;
  done: number;
  total: number;
  next: { id: string; title: string } | null;
  lastActiveAt: string;
  /** Copied from a Community course: deleting removes it (an original is only hidden from the learner). */
  isCopy: boolean;
};
export type Dashboard = {
  streak: StreakView;
  continue: { lessonId: string; lessonTitle: string; pathId: string; pathTitle: string; done: number; total: number } | null;
  paths: PathSummary[];
  totals: { completedLessons: number; quizAttempts: number; paths: number };
};
export type LessonContent = {
  intro: string;
  sections: { heading: string; body: string; example?: string }[];
  takeaways: string[];
  practice?: string;
};
export type Lesson = {
  id: string;
  title: string;
  status: 'not_started' | 'in_progress' | 'completed';
  path: { id: string; title: string; status: 'draft' | 'active' };
  moduleTitle: string;
  previous: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
  content: LessonContent | null;
  contentJob: JobView | null;
  videos: { videoId: string; title: string; channel: string | null; thumbnailUrl: string | null }[];
  searchQuery: string;
  quiz: { id: string; questionCount: number; lastAttempt: { correct: number; total: number } | null } | null;
  quizJob: JobView | null;
};
export type Quiz = {
  id: string;
  lessonId: string;
  questions: { prompt: string; options: string[] }[];
  attempts: number;
  best: { correct: number; total: number } | null;
};
export type AttemptResult = {
  id: string;
  correct: number;
  total: number;
  results: { selected: number; answer: number; correct: boolean; explanation: string }[];
  streak: StreakView;
};
export type CheckResult = Omit<AttemptResult['results'][number], 'selected'>;
export type CompleteResult = { status: 'completed'; pathProgress: { done: number; total: number }; streak: StreakView };
export type Me = {
  id: string;
  email: string;
  fullName: string;
  dateOfBirth: string;
  timezone: string;
  avatarUrl: string | null;
};

export const getDashboard = () => apiFetch<Dashboard>('/dashboard');
export const listPaths = () => apiFetch<PathSummary[]>('/learning-paths');
export const deletePath = (id: string) => apiFetch<void>(`/learning-paths/${id}`, { method: 'DELETE' });
export const getLesson = (id: string) => apiFetch<Lesson>(`/lessons/${id}`);
export const generateLesson = (id: string) => apiFetch<JobView>(`/lessons/${id}/generate-content`, { method: 'POST' });
export const completeLesson = (id: string) => apiFetch<CompleteResult>(`/lessons/${id}/complete`, { method: 'POST' });
export type LessonMessage = { role: 'user' | 'assistant'; content: string };
export const getQuestions = (lessonId: string) => apiFetch<LessonMessage[]>(`/lessons/${lessonId}/questions`);
export const askQuestion = (lessonId: string, content: string) =>
  apiFetch<{ reply: string }>(`/lessons/${lessonId}/questions`, { method: 'POST', json: { content } });
export const generateQuiz = (lessonId: string) => apiFetch<JobView>(`/lessons/${lessonId}/quiz/generate`, { method: 'POST' });
export const getQuiz = (lessonId: string) => apiFetch<Quiz>(`/lessons/${lessonId}/quiz`);
export const checkAnswer = (quizId: string, question: number, answer: number) =>
  apiFetch<CheckResult>(`/quizzes/${quizId}/check`, { method: 'POST', json: { question, answer } });
export const submitAttempt = (quizId: string, answers: number[]) =>
  apiFetch<AttemptResult>(`/quizzes/${quizId}/attempts`, { method: 'POST', json: { answers } });
export const getMe = () => apiFetch<Me>('/auth/me');

/** `jpeg` is already resized; /api/avatar puts it on S3 and makes it the profile photo. */
export const uploadAvatar = (jpeg: Blob) =>
  apiFetch<Me>('/avatar', { method: 'POST', body: jpeg, headers: { 'Content-Type': 'image/jpeg' } });
export const updateProfile = (body: { fullName: string; dateOfBirth: string }) =>
  apiFetch<Me>('/auth/me', { method: 'PATCH', json: body });
export const updateTimezone = (timezone: string) => apiFetch<Me>('/auth/me', { method: 'PATCH', json: { timezone } });
