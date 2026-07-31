import { create } from 'zustand';
import * as jobsApi from '../api/jobsApi';
import { JobDetails, JobSummary, TERMINAL_STATUSES } from '../types';

const POLL_INTERVAL_MS = 1500;

interface JobsState {
  jobs: JobSummary[];
  jobsLoading: boolean;
  activeJobId: string | null;
  activeJob: JobDetails | null;
  activeJobLoading: boolean;
  error: string | null;

  loadJobs: () => Promise<void>;
  submitJob: (urls: string[]) => Promise<void>;
  selectJob: (id: string) => void;
  cancelActiveJob: () => Promise<void>;
  clearError: () => void;
}

// Polling state lives outside the store object itself so we can reliably
// tear it down (setTimeout id + a "which job is this poll for" guard)
// whenever the active job changes, and so stale responses for a
// previously-active job never overwrite newer state.
let pollTimeoutId: ReturnType<typeof setTimeout> | null = null;
let pollingForJobId: string | null = null;

function stopPolling(): void {
  if (pollTimeoutId !== null) {
    clearTimeout(pollTimeoutId);
    pollTimeoutId = null;
  }
  pollingForJobId = null;
}

export const useJobsStore = create<JobsState>((set, get) => ({
  jobs: [],
  jobsLoading: false,
  activeJobId: null,
  activeJob: null,
  activeJobLoading: false,
  error: null,

  loadJobs: async () => {
    set({ jobsLoading: true });
    try {
      const jobs = await jobsApi.fetchJobs();
      set({ jobs, jobsLoading: false });
    } catch (err) {
      set({ error: toMessage(err), jobsLoading: false });
    }
  },

  submitJob: async (urls: string[]) => {
    set({ error: null });
    try {
      const { jobId } = await jobsApi.createJob(urls);
      await get().loadJobs();
      get().selectJob(jobId);
    } catch (err) {
      set({ error: toMessage(err) });
    }
  },

  selectJob: (id: string) => {
    // Switching the active job invalidates any in-flight poll for the
    // previous one; its response (if it arrives late) is ignored below.
    stopPolling();
    set({ activeJobId: id, activeJob: null, activeJobLoading: true });
    pollingForJobId = id;
    void pollActiveJob(set, get, id);
  },

  cancelActiveJob: async () => {
    const jobId = get().activeJobId;
    if (!jobId) return;
    try {
      const job = await jobsApi.cancelJob(jobId);
      // Only apply the result if this job is still the active one.
      if (get().activeJobId === jobId) {
        set({ activeJob: job });
      }
      await get().loadJobs();
    } catch (err) {
      set({ error: toMessage(err) });
    }
  },

  clearError: () => set({ error: null }),
}));

async function pollActiveJob(
  set: (partial: Partial<JobsState>) => void,
  get: () => JobsState,
  jobId: string
): Promise<void> {
  try {
    const job = await jobsApi.fetchJobDetails(jobId);

    // Guard: if the user switched to a different job (or none) while this
    // request was in flight, this response is stale — discard it.
    if (pollingForJobId !== jobId || get().activeJobId !== jobId) {
      return;
    }

    set({ activeJob: job, activeJobLoading: false });

    if (TERMINAL_STATUSES.includes(job.status)) {
      stopPolling();
      // Refresh the summary list so counts/status badges stay in sync.
      void get().loadJobs();
      return;
    }

    pollTimeoutId = setTimeout(() => void pollActiveJob(set, get, jobId), POLL_INTERVAL_MS);
  } catch (err) {
    if (pollingForJobId !== jobId || get().activeJobId !== jobId) {
      return;
    }
    set({ error: toMessage(err), activeJobLoading: false });
    // Keep retrying — a transient network blip shouldn't kill polling.
    pollTimeoutId = setTimeout(() => void pollActiveJob(set, get, jobId), POLL_INTERVAL_MS);
  }
}

function toMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const response = (err as { response?: { data?: { error?: string } } }).response;
    if (response?.data?.error) return response.data.error;
  }
  if (err instanceof Error) return err.message;
  return 'Something went wrong';
}
