import { FormEvent, useState } from 'react';
import { useJobsStore } from '../store/useJobsStore';

export function JobForm() {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitJob = useJobsStore((s) => s.submitJob);
  const error = useJobsStore((s) => s.error);

  const urls = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (urls.length === 0) return;

    setSubmitting(true);
    try {
      await submitJob(urls);
      setText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      <label htmlFor="urls">URLs (one per line)</label>
      <textarea
        id="urls"
        rows={6}
        placeholder={'https://example.com\nhttps://another-site.com'}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="job-form__footer">
        <span className="job-form__count">{urls.length} URL(s)</span>
        <button type="submit" disabled={urls.length === 0 || submitting}>
          {submitting ? 'Starting…' : 'Run check'}
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}
