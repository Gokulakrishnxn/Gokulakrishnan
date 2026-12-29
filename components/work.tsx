import { work } from "@/content/work";

/** One line each. Press a line and what he did there opens under it. */
export function Work() {
  return (
    <ul className="work">
      {work.map((job) => (
        <li key={job.name} className={job.child ? "nested" : undefined}>
          <details>
            <summary className={job.child ? "row child" : "row"}>
              <span>
                <svg className="plus" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden><path d="M1 5h8" /><path d="M5 1v8" /></svg>
                <b>{job.name}</b><span className="sep">, </span><span className="desc">{job.as}</span>
              </span>
              <span className="meta">{job.when}</span>
            </summary>
            <div className="about-work">
              <p>{job.line}</p>
              {job.points && <ul className="dashes">{job.points.map((point, i) => <li key={i}>{point}</li>)}</ul>}
              {job.href && <p><a href={job.href}>{new URL(job.href).host.replace(/^www\./, "")}</a></p>}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
