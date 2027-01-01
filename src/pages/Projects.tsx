export default function Projects() {
  const title = "Projects";

  return (
    <div className="page-container">
      <h1 className="bouncy-title">
        {title.split("").map((char, index) => (
          <span
            key={index}
            style={{ animationDelay: `${index * 0.1}s` }}
            aria-hidden="true"
          >
            {char}
          </span>
        ))}
        <span className="screen-reader-only">{title}</span>
      </h1>
      <p>Here's a collection of things I've built.</p>
      <section>
        <h2>CAASPP Explorer</h2>
        <p>
          California CAASPP (Smarter Balanced) results for every school,
          district and county since 2015, compared over time, across student
          groups and against the state.
        </p>
        {/* A plain link, not a router link, because the explorer is its own page under /caaspp/ */}
        <a className="btn btn-primary" href="/caaspp/">
          Open the explorer
        </a>
      </section>
    </div>
  );
}
