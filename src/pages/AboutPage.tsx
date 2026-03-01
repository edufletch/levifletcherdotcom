// import { useState, useEffect } from "react";

const AboutPage = () => (
  <div>
    <h1>About</h1>
  </div>
);

export default AboutPage;

// const AboutPage = ({ title = "About", description = "Default" }: AboutPageProps) => (
//   const [stage, setStage] = useState(0);

//   useEffect(() => {
//     // Accessibility Feature: Skip auto-playing animations for users who prefer reduced motion
//     const prefersReducedMotion = window.matchMedia(
//       "(prefers-reduced-motion: reduce)",
//     ).matches;
//     if (prefersReducedMotion) {
//       setStage(3);
//       return;
//     }

//     const t1 = setTimeout(() => setStage(1), 2000); // Trigger Avatar
//     const t2 = setTimeout(() => setStage(2), 4500); // Trigger Map
//     const t3 = setTimeout(() => setStage(3), 7000); // Show final content

//     return () => {
//       clearTimeout(t1);
//       clearTimeout(t2);
//       clearTimeout(t3);
//     };
//   }, []);
//       <h1>{title}</h1>
// )
// export default AboutPage;
