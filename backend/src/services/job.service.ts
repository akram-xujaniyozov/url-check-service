import { v4 as uuidv4 } from 'uuid';
import { jobStore } from '../models/job.model';
import { checkUrl, randomDelayMs, delay } from './urlChecker.service';
import { Job, JobSummary, UrlResult } from '../types';

const MAX_CONCURRENT_PER_JOB = 5;

/**
 * Creates a new job, persists it with status "pending", and kicks off
 * background processing (fire-and-forget — the HTTP response does not wait).
 */
export function createJob(urls: string[]): Job {
  const job: Job = {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    status: 'pending',
    cancelled: false,
    urls: urls.map((url) => ({ url, status: 'pending' })),
  };

  jobStore.create(job);

  // Do not await — processing happens asynchronously in the background.
  processJob(job).catch((err) => {
    // Guard against an unexpected crash in the processing pipeline.
    job.status = 'failed';
    // eslint-disable-next-line no-console
    console.error(`Job ${job.id} failed unexpectedly:`, err);
  });

  return job;
}

export function getAllJobsSummary(): JobSummary[] {
  return jobStore.findAll().map(toSummary);
}

export function getJobById(id: string): Job | undefined {
  return jobStore.findById(id);
}

/**
 * Marks a job as cancelled. Already in-progress URL checks are allowed to
 * finish; any URL still "pending" is immediately marked "cancelled" and
 * will never be started.
 */
export function cancelJob(id: string): Job | undefined {
  const job = jobStore.findById(id);
  if (!job) return undefined;

  if (job.status === 'completed' || job.status === 'cancelled' || job.status === 'failed') {
    // Nothing to do — job has already reached a terminal state.
    return job;
  }

  job.cancelled = true;
  job.status = 'cancelled';

  for (const urlResult of job.urls) {
    if (urlResult.status === 'pending') {
      urlResult.status = 'cancelled';
    }
  }

  return job;
}

function toSummary(job: Job): JobSummary {
  const successCount = job.urls.filter((u) => u.status === 'success').length;
  const errorCount = job.urls.filter((u) => u.status === 'error').length;

  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    total: job.urls.length,
    successCount,
    errorCount,
  };
}

/**
 * Processes every URL of a job with a bounded worker pool
 * (max MAX_CONCURRENT_PER_JOB concurrent HEAD requests per job).
 * Multiple jobs are processed independently and concurrently, since each
 * call to processJob() runs its own isolated pool.
 */
async function processJob(job: Job): Promise<void> {
  const queue: number[] = job.urls.map((_, index) => index);
  job.status = 'in_progress';

  const worker = async (): Promise<void> => {
    while (true) {
      if (job.cancelled) return;

      const index = queue.shift();
      if (index === undefined) return;

      await processSingleUrl(job.urls[index]);
    }
  };

  const workerCount = Math.min(MAX_CONCURRENT_PER_JOB, job.urls.length) || 1;
  const workers = Array.from({ length: workerCount }, () => worker());
  await Promise.all(workers);

  if (job.cancelled) {
    job.status = 'cancelled';
  } else {
    job.status = 'completed';
  }
}

async function processSingleUrl(urlResult: UrlResult): Promise<void> {
  urlResult.status = 'in_progress';
  urlResult.startedAt = new Date().toISOString();

  try {
    const httpStatus = await checkUrl(urlResult.url);
    // Artificial delay before persisting the result, per task spec.
    await delay(randomDelayMs());

    urlResult.httpStatus = httpStatus;
    urlResult.status = 'success';
  } catch (err) {
    await delay(randomDelayMs());
    urlResult.status = 'error';
    urlResult.error = err instanceof Error ? err.message : 'Unknown error';
  }

  urlResult.finishedAt = new Date().toISOString();
  urlResult.durationMs =
    new Date(urlResult.finishedAt).getTime() - new Date(urlResult.startedAt).getTime();
}
