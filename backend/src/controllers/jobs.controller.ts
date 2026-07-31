import { Request, Response } from 'express';
import * as jobService from '../services/job.service';

function isValidUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export function createJob(req: Request, res: Response): void {
  const { urls } = req.body ?? {};

  if (!Array.isArray(urls) || urls.length === 0) {
    res.status(400).json({ error: '"urls" must be a non-empty array of strings' });
    return;
  }

  const invalidUrls = urls.filter((url) => !isValidUrl(url));
  if (invalidUrls.length > 0) {
    res.status(400).json({ error: 'One or more URLs are invalid', invalidUrls });
    return;
  }

  const job = jobService.createJob(urls);
  res.status(201).json({ jobId: job.id });
}

export function listJobs(_req: Request, res: Response): void {
  const jobs = jobService.getAllJobsSummary();
  res.json(jobs);
}

export function getJob(req: Request, res: Response): void {
  const job = jobService.getJobById(req.params.id);

  if (!job) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }

  res.json(job);
}

export function cancelJob(req: Request, res: Response): void {
  const job = jobService.cancelJob(req.params.id);

  if (!job) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }

  res.json(job);
}
