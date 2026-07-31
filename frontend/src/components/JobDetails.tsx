import { useJobsStore } from '../store/useJobsStore';
import { TERMINAL_STATUSES, UrlStatus } from '../types';

const URL_STATUS_LABELS: Record<UrlStatus, string> = {
  pending: 'Pending',
  in_progress: 'Checking…',
  success: 'Success',
  error: 'Error',
  cancelled: 'Cancelled',
};

export function JobDetails() {
  const activeJobId = useJobsStore((s) => s.activeJobId);
  const activeJob = useJobsStore((s) => s.activeJob);
  const activeJobLoading = useJobsStore((s) => s.activeJobLoading);
  const cancelActiveJob = useJobsStore((s) => s.cancelActiveJob);

  if (!activeJobId) {
    return <p className="muted">Select a job from the list, or create a new one.</p>;
  }

  if (activeJobLoading && !activeJob) {
    return <p className="muted">Loading job details…</p>;
  }

  if (!activeJob) {
    return null;
  }

  const processedCount = activeJob.urls.filter((u) =>
    ['success', 'error', 'cancelled'].includes(u.status)
  ).length;

  const canCancel = !TERMINAL_STATUSES.includes(activeJob.status);

  return (
    <div className="job-details">
      <div className="job-details__header">
        <div>
          <h3>Job {activeJob.id.slice(0, 8)}</h3>
          <p className="muted">
            {new Date(activeJob.createdAt).toLocaleString()} · status:{' '}
            <span className={`status-badge status-badge--${activeJob.status}`}>
              {activeJob.status}
            </span>
          </p>
        </div>
        <button
          className="cancel-btn"
          disabled={!canCancel}
          onClick={() => void cancelActiveJob()}
        >
          Cancel job
        </button>
      </div>

      <p className="job-details__progress">
        {processedCount} of {activeJob.urls.length} processed
      </p>

      <table className="url-table">
        <thead>
          <tr>
            <th>URL</th>
            <th>Status</th>
            <th>HTTP</th>
            <th>Duration</th>
            <th>Error</th>
          </tr>
        </thead>
        <tbody>
          {activeJob.urls.map((u) => (
            <tr key={u.url}>
              <td className="url-cell" title={u.url}>
                {u.url}
              </td>
              <td>
                <span className={`url-status url-status--${u.status}`}>
                  {URL_STATUS_LABELS[u.status]}
                </span>
              </td>
              <td>{u.httpStatus ?? '—'}</td>
              <td>{u.durationMs !== undefined ? `${(u.durationMs / 1000).toFixed(1)}s` : '—'}</td>
              <td className="error-cell">{u.error ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
