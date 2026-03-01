import { useState } from "react";
import { NavLink } from "react-router-dom";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <header>
      <nav className="main-nav" aria-label="Main Navigation">
        <NavLink
          to="/"
          className="nav-brand"
          style={{
            fontWeight: "bold",
            fontSize: "1.25rem",
            textDecoration: "none",
            color: "var(--text-color)",
          }}
        >
          Levi.
        </NavLink>

        <button
          className={`hamburger ${isOpen ? "open" : ""}`}
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-label="Toggle navigation menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${isOpen ? "open" : ""}`}>
          <NavLink to="/" className="nav-link" onClick={() => setIsOpen(false)}>
            Home
          </NavLink>
          <NavLink
            to="/projects"
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            Projects
          </NavLink>
          <NavLink
            to="/experience"
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            Experience
          </NavLink>
          <NavLink
            to="/guestbook"
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            Guestbook
          </NavLink>
          <NavLink
            to="/about"
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            About
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
