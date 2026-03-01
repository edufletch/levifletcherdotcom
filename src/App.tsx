import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Experience from "./pages/Experience";
import Guestbook from "./pages/Guestbook";
import AboutPage from "./pages/AboutPage";
import ErrorPage from "./pages/ErrorPage";

export default function App() {
  const [theme, setTheme] = useState("light");

  // Load user preference on mount
  // useEffect(() => {
  //   const savedTheme = localStorage.getItem("theme") || "light";
  //   setTheme(savedTheme);
  //   document.documentElement.setAttribute("data-theme", savedTheme);
  // }, []);

  // Load user preference on mount
  (function setThemeInit() {
    const savedTheme = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
  })();

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navigation />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home toggleTheme={toggleTheme} />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/guestbook" element={<Guestbook />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
