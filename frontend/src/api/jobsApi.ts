import axios from 'axios';
import { JobDetails, JobSummary } from '../types';

// Relative base URL: proxied to the backend by Vite in dev,
// and by nginx in the Docker/production build.
const client = axios.create({ baseURL: '/api' });

export async function createJob(urls: string[]): Promise<{ jobId: string }> {
  const { data } = await client.post<{ jobId: string }>('/jobs', { urls });
  return data;
}

export async function fetchJobs(): Promise<JobSummary[]> {
  const { data } = await client.get<JobSummary[]>('/jobs');
  return data;
}

export async function fetchJobDetails(jobId: string): Promise<JobDetails> {
  const { data } = await client.get<JobDetails>(`/jobs/${jobId}`);
  return data;
}

export async function cancelJob(jobId: string): Promise<JobDetails> {
  const { data } = await client.delete<JobDetails>(`/jobs/${jobId}`);
  return data;
}
