import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const phrases = [
  { text: "father", color: "#00d1b2" },
  { text: "husband", color: "#3273dc" },
  { text: "UI/UX designer", color: "#ff3860" },
  { text: "guy who loves HTML & CSS", color: "#ffdd57" },
  { text: "JS/TS developer", color: "#48c774" },
  { text: "frontend engineer", color: "#b86bff" },
  { text: "math teacher", color: "#ff470f" },
  { text: "creative coder", color: "#00d1b2" },
];

export default function Home({ toggleTheme }: { toggleTheme: () => void }) {
  const [displayText, setDisplayText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(150);

  useEffect(() => {
    const handleTyping = () => {
      const currentPhrase = phrases[phraseIndex].text;

      if (isDeleting) {
        setDisplayText(currentPhrase.substring(0, displayText.length - 1));
        setTypingSpeed(50);
      } else {
        setDisplayText(currentPhrase.substring(0, displayText.length + 1));
        setTypingSpeed(100 + Math.random() * 100);
      }

      if (!isDeleting && displayText === currentPhrase) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && displayText === "") {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [displayText, isDeleting, phraseIndex, typingSpeed]);
  return (
    <div className="home-container">
      <div className="home-content">
        <button
          onClick={toggleTheme}
          className="theme-toggle-btn"
          aria-label="Toggle Light/Dark Mode"
        >
          Toggle Light / Dark Mode
        </button>

        {/* <main className="main"> */}
        <div className="hero-entrance">
          <h1 className="hero-title">Hello!</h1>
          <h2>
            My name is Levi Fletcher.
            <br />
            I'm a{" "}
            <span
              className="scramble-text"
              style={{ color: phrases[phraseIndex].color }}
            >
              {displayText}
            </span>
            <span className="cursor">|</span>
          </h2>
        </div>

        {/* <h1>Levi Fletcher</h1>
        <p className="subtitle">Love of people. Love of learning.</p>
        <p className="lorem">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam id
          arcu sed lacus vestibulum varius. Donec euismod, nisl sit amet aliquam
          aliquet, est elit laoreet nisi, ut commodo purus nunc ac turpis.
        </p> */}

        <div className="home-buttons">
          <Link to="/projects" className="btn btn-primary">
            View Projects
          </Link>
          <Link to="/guestbook" className="btn btn-secondary">
            Sign Guestbook
          </Link>
        </div>

        <div className="social-links">
          <a href="#" aria-label="GitHub Profile">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </a>
          <a href="#" aria-label="Twitter Profile">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
            </svg>
          </a>
        </div>
      </div>

      <div className="home-image">
        <svg
          viewBox="0 0 100 100"
          className="lf-logo"
          aria-label="LF Initials Logo"
          role="img"
        >
          <rect width="100" height="100" fill="var(--link-color)" rx="20" />
          <text
            x="50%"
            y="55%"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="40"
            fill="var(--bg-color)"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            LF
          </text>
        </svg>
      </div>
    </div>
  );
}
