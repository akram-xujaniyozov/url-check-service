export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';

export interface UrlResult {
  url: string;
  status: UrlStatus;
  httpStatus?: number;
  error?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
}

export interface JobSummary {
  id: string;
  createdAt: string;
  status: JobStatus;
  total: number;
  successCount: number;
  errorCount: number;
}

export interface JobDetails {
  id: string;
  createdAt: string;
  status: JobStatus;
  cancelled: boolean;
  urls: UrlResult[];
}

export const TERMINAL_STATUSES: JobStatus[] = ['completed', 'cancelled', 'failed'];
