import { JobForm } from "./components/JobForm";
import { JobList } from "./components/JobList";
import { JobDetails } from "./components/JobDetails";

export default function App() {
  return (
    <div className="app">
      <header className="app__header">
        <h1>URL Check Service</h1>
        <p className="muted">Async batch URL availability checker</p>
      </header>

      <div className="app__layout">
        <aside className="app__sidebar">
          <section className="panel">
            <h2>New job</h2>
            <JobForm />
          </section>
          <section className="panel">
            <h2>Jobs</h2>
            <JobList />
          </section>
        </aside>

        <main className="app__main">
          <section className="panel">
            <h2>Details</h2>
            <JobDetails />
          </section>
        </main>
      </div>
    </div>
  );
}
