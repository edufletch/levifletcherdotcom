import { useState } from "react";
import { NavLink } from "react-router-dom";
import ThemeImage from "../assets/ThemeImage";
import logo from "/LF.svg";

// export default function Navigation() {
export default function Navigation({
  toggleTheme,
}: {
  toggleTheme: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <header>
      <nav className="main-nav" aria-label="Main Navigation">
        <div className="nav-left-items">
          {" "}
          <NavLink to="/" className="nav-brand">
            <img className="logo" src={logo} alt="Levi Fletcher Logo" />
            Love of people. Love of learning.
          </NavLink>
        </div>
        <div className="nav-right-items">
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label="Toggle Light/Dark Mode"
          >
            <ThemeImage></ThemeImage>
          </button>
          {/* Hamburger Toggle Button */}
          <button className="hamburger" onClick={toggleMenu}>
            <div
              className={`hamburger-line ${isOpen ? "toggle-" : ""}line1`}
            ></div>
            <div
              className={`hamburger-line ${isOpen ? "toggle-" : ""}line2`}
            ></div>
            <div
              className={`hamburger-line ${isOpen ? "toggle-" : ""}line3`}
            ></div>
          </button>
          <ul className={`nav-links ${isOpen ? "open" : ""}`}>
            <li>
              <NavLink to="/" className="nav-link" onClick={closeMenu}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/projects" className="nav-link" onClick={closeMenu}>
                Projects
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/experience"
                className="nav-link"
                onClick={closeMenu}
              >
                Experience
              </NavLink>
            </li>
            <li>
              <NavLink to="/guestbook" className="nav-link" onClick={closeMenu}>
                Guestbook
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className="nav-link" onClick={closeMenu}>
                About
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
