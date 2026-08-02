import { JobStatus, UrlStatus } from "@//types";

export const TERMINAL_STATUSES: JobStatus[] = [
  "completed",
  "cancelled",
  "failed",
];

export const URL_STATUS_LABELS: Record<UrlStatus, string> = {
  pending: "Pending",
  in_progress: "Checking…",
  success: "Success",
  error: "Error",
  cancelled: "Cancelled",
};

export const STATUS_LABELS: Record<JobStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};
