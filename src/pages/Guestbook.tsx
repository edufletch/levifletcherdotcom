import { useState, useEffect } from "react";

// NOTE: To securely fetch Erin's Instagram highlights in production via AWS Amplify,
// you should set up an API Gateway -> Lambda backend to securely utilize an
// Instagram Basic Display API token. This is a frontend mock simulating that fetch logic.
interface Highlight {
  id: string;
  title: string;
  coverUrl: string;
  link: string;
}

const Guestbook = () => {
  const [highlights, setHighlights] = useState<Highlight[]>([]);

  useEffect(() => {
    // Simulating API latency
    const timer = setTimeout(() => {
      setHighlights([
        {
          id: "1",
          title: "Writing",
          coverUrl:
            "https://images.unsplash.com/photo-1455390582262-044cdead2708?auto=format&fit=crop&w=200&q=80",
          link: "https://www.instagram.com/erinfletcherwriting/",
        },
        {
          id: "2",
          title: "Life",
          coverUrl:
            "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=200&q=80",
          link: "https://www.instagram.com/erinfletcherwriting/",
        },
        {
          id: "3",
          title: "Travel",
          coverUrl:
            "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=200&q=80",
          link: "https://www.instagram.com/erinfletcherwriting/",
        },
        {
          id: "4",
          title: "Books",
          coverUrl:
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=200&q=80",
          link: "https://www.instagram.com/erinfletcherwriting/",
        },
        {
          id: "5",
          title: "Family",
          coverUrl:
            "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=200&q=80",
          link: "https://www.instagram.com/erinfletcherwriting/",
        },
      ]);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="page-container">
      <h1>Guestbook</h1>
      <p>
        Pulling the latest highlights from{" "}
        <a href="https://www.instagram.com/erinfletcherwriting/">
          @erinfletcherwriting
        </a>
        .
      </p>

      {highlights.length === 0 ? (
        <p>Loading highlights...</p>
      ) : (
        <div className="guestbook-grid">
          {highlights.map((h) => (
            <a
              key={h.id}
              href={h.link}
              target="_blank"
              rel="noopener noreferrer"
              className="highlight-card"
            >
              <img
                src={h.coverUrl}
                alt={`Instagram highlight for ${h.title}`}
              />
              <span>{h.title}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
export default Guestbook;
