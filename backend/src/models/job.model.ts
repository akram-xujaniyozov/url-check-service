import { Job } from '../types';

/**
 * In-memory data store for jobs.
 * A simple Map is enough per the task requirements (no DB needed).
 */
class JobStore {
  private jobs = new Map<string, Job>();

  create(job: Job): Job {
    this.jobs.set(job.id, job);
    return job;
  }

  findAll(): Job[] {
    // Most recent first
    return Array.from(this.jobs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  findById(id: string): Job | undefined {
    return this.jobs.get(id);
  }
}

// Singleton store shared across the app
export const jobStore = new JobStore();
