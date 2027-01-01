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
      <div className="project-list">
        <section className="project-card">
          <h2>CAASPP Explorer</h2>
          <p>
            California CAASPP (Smarter Balanced) results for every school,
            district and county since 2015, compared over time, across student
            groups and against the state.
          </p>
          {/* Plain links, not router links, because these are their own pages */}
          <a className="btn btn-primary" href="/caaspp/">
            Open the explorer
          </a>
        </section>

        <section className="project-card">
          <h2>Stack the Deck</h2>
          <p>
            A blackjack deck-building card game. Win chips against the dealer,
            then spend them between tables to add special cards to your deck or
            burn cards out of it. Built for phones.
          </p>
          <a className="btn btn-primary" href="/stack-the-deck/">
            Play the game
          </a>
        </section>

        <section className="project-card">
          <h2>Tardy and Attendance Automation</h2>
          <p>
            Tools I built as an assistant principal that turn hours of
            tardy and attendance reports into about five minutes of work.
            Assistant principals at other sites now use them too.
          </p>
        </section>
      </div>
    </div>
  );
}
