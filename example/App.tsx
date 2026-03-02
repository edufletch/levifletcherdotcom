import React, { useEffect, useState } from "react";
// import { Github, Twitter, Mail, ExternalLink } from 'lucide-react';

const phrases = [
  { text: "open sourcerer", color: "#00d1b2" },
  { text: "CSS guru", color: "#3273dc" },
  { text: "UI/UX designer", color: "#ff3860" },
  { text: "HTML & CSS expert", color: "#ffdd57" },
  { text: "JavaScript developer", color: "#48c774" },
  { text: "frontend engineer", color: "#b86bff" },
  { text: "design system architect", color: "#ff470f" },
  { text: "creative coder", color: "#00d1b2" },
];

export default function App() {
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
    <div className="app-container">
      {/* Navigation */}
      <nav className="nav">
        <div className="nav-brand">
          <div className="nav-logo">J</div>
          <span className="nav-name">Levi Fletcher</span>
        </div>
        <div className="nav-links">
          <a href="#" className="nav-link">
            Work
          </a>
          <a href="#" className="nav-link">
            Open Source
          </a>
          <a href="#" className="nav-link">
            Contact
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="main">
        <div className="hero-entrance">
          <h1 className="hero-title">
            Hi, I'm Levi Fletcher,
            <br />a{" "}
            <span
              className="scramble-text"
              style={{ color: phrases[phraseIndex].color }}
            >
              {displayText}
            </span>
            <span className="cursor">|</span>
          </h1>

          <p className="hero-description">
            I build design systems and code websites for leaders and brands all
            around the world. With 18 years of experience, my work has impacted
            millions.
          </p>

          <div className="button-group">
            <button className="btn btn-primary">
              See my work{/* See my Work <ExternalLink size={18} /> */}
            </button>
            <button className="btn btn-secondary">Buy my Book</button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-stats">
          {/* <a href="#" className="stat-link">
            <Github size={18} /> 60,000+ stars
          </a>
          <a href="#" className="stat-link">
            <Twitter size={18} /> 17,000+ followers
          </a> */}
        </div>

        <div className="social-links">
          {/* <div className="social-icon">
            <Mail size={18} />
          </div>
          <div className="social-icon">
            <Twitter size={18} />
          </div>
          <div className="social-icon">
            <Github size={18} />
          </div> */}
        </div>

        <p className="copyright">© 2024 JGTHMS LTD • LONDON, UK</p>
      </footer>
    </div>
  );
}
