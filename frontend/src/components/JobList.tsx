import { useEffect } from "react";
import { useJobsStore } from "@//store/useJobsStore";
import { STATUS_LABELS } from "@//constants";

export function JobList() {
  const { jobs, jobsLoading, activeJobId, loadJobs, selectJob } = useJobsStore(
    (s) => s,
  );

  useEffect(() => {
    void loadJobs();
    const interval = setInterval(() => void loadJobs(), 4000);
    return () => clearInterval(interval);
  }, [loadJobs]);

  if (jobsLoading && jobs.length === 0) {
    return <p className="muted">Loading jobs…</p>;
  }

  if (jobs.length === 0) {
    return <p className="muted">No jobs yet. Create one to get started.</p>;
  }

  return (
    <ul className="job-list">
      {jobs.map((job) => (
        <li
          key={job.id}
          className={`job-list__item ${job.id === activeJobId ? "job-list__item--active" : ""}`}
          onClick={() => selectJob(job.id)}
        >
          <div className="job-list__row">
            <span className={`status-badge status-badge--${job.status}`}>
              {STATUS_LABELS[job.status]}
            </span>
            <span className="job-list__date">
              {new Date(job.createdAt).toLocaleString()}
            </span>
          </div>
          <div className="job-list__row job-list__stats">
            <span>{job.total} URL(s)</span>
            <span className="ok">{job.successCount} ok</span>
            <span className="fail">{job.errorCount} errors</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
