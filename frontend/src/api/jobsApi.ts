import axios from "axios";
import { JobDetails, JobSummary } from "@//types";

const Api = axios.create({ baseURL: "/api" });

export async function createJob(urls: string[]): Promise<{ jobId: string }> {
  const { data } = await Api.post<{ jobId: string }>("/jobs", { urls });
  return data;
}

export async function getJobs(): Promise<JobSummary[]> {
  const { data } = await Api.get<JobSummary[]>("/jobs");
  return data;
}

export async function getJobDetails(jobId: string): Promise<JobDetails> {
  const { data } = await Api.get<JobDetails>(`/jobs/${jobId}`);
  return data;
}

export async function cancelJob(jobId: string): Promise<JobDetails> {
  const { data } = await Api.delete<JobDetails>(`/jobs/${jobId}`);
  return data;
}
