import { v4 as uuidv4 } from "uuid";
import { jobStore } from "../models/job.model";
import { checkUrl } from "./urlChecker.service";
import { Job, JobSummary, UrlResult } from "../types";
import { MAX_CONCURRENT_PER_JOB } from "../constants";
import { delay, randomDelayMs } from "../utils";

export function createJob(urls: string[]): Job {
  const job: Job = {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    status: "pending",
    cancelled: false,
    urls: urls.map((url) => ({ url, status: "pending" })),
  };

  jobStore.create(job);

  processJob(job).catch((err) => {
    job.status = "failed";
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

export function cancelJob(id: string): Job | undefined {
  const job = jobStore.findById(id);
  if (!job) return undefined;

  if (
    job.status === "completed" ||
    job.status === "cancelled" ||
    job.status === "failed"
  ) {
    return job;
  }

  job.cancelled = true;
  job.status = "cancelled";

  for (const urlResult of job.urls) {
    if (urlResult.status === "pending") {
      urlResult.status = "cancelled";
    }
  }

  return job;
}

function toSummary(job: Job): JobSummary {
  const successCount = job.urls.filter((u) => u.status === "success").length;
  const errorCount = job.urls.filter((u) => u.status === "error").length;

  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    total: job.urls.length,
    successCount,
    errorCount,
  };
}

async function processJob(job: Job): Promise<void> {
  const queue: number[] = job.urls.map((_, index) => index);
  job.status = "in_progress";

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
    job.status = "cancelled";
  } else {
    job.status = "completed";
  }
}

async function processSingleUrl(urlResult: UrlResult): Promise<void> {
  urlResult.status = "in_progress";
  urlResult.startedAt = new Date().toISOString();

  try {
    const httpStatus = await checkUrl(urlResult.url);
    await delay(randomDelayMs());

    urlResult.httpStatus = httpStatus;
    urlResult.status = "success";
  } catch (err) {
    await delay(randomDelayMs());
    urlResult.status = "error";
    urlResult.error = err instanceof Error ? err.message : "Unknown error";
  }

  urlResult.finishedAt = new Date().toISOString();
  urlResult.durationMs =
    new Date(urlResult.finishedAt).getTime() -
    new Date(urlResult.startedAt).getTime();
}
