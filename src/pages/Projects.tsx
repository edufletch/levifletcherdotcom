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
        <span className="sr-only">{title}</span>
      </h1>
      <p>
        Here's a collection of things I've built. Hover over the title above to
        see some fun physics!
      </p>
    </div>
  );
}
