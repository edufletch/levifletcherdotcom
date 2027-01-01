// Kigali and Western Sierra years are inferred; Levi to confirm.
type Role = {
  title: string;
  place: string;
  years: string;
  points: string[];
};

const roles: Role[] = [
  {
    title: "Assistant Principal",
    place: "John Adams Academy, Lincoln",
    years: "2026 to present",
    points: [
      "Lead middle school (grades 6 to 8) discipline and behavior systems with a focus on restorative, relationship-centered practices.",
      "Coordinate the Scholar Success Team process, partnering with families, counselors and staff on plans for students who need extra support.",
      "Built tardy and attendance tools that cut hours of manual report work to about five minutes, now shared with assistant principals at other sites.",
    ],
  },
  {
    title: "Teacher, Math and CTE Media",
    place: "Roseville Joint Union High School District",
    years: "2011 to 2018, 2024 to 2026",
    points: [
      "Launched the CTE Media pathway at Antelope High School, including a student-created video bulletin shared schoolwide.",
      "Served as Math Department Coordinator and Site Technology Coordinator at Roseville High School, and on the district Math Instructional Team.",
      "Led the district rollout of Integrated Math 2 as Lead Teacher.",
      "Designed a differentiated, self-paced classroom for students repeating Integrated Math 1, and most of them passed.",
    ],
  },
  {
    title: "Senior Digital Interactives Developer",
    place: "Great Minds (Eureka Math)",
    years: "2018 to 2024",
    points: [
      "Started a group of developers to build and maintain the shared code library the whole team used.",
      "Wrote the team's coding style guidelines to reduce bugs and keep code readable and stable.",
      "Trained new developers in JavaScript and GeoGebra, and led a global group of freelance developers.",
    ],
  },
  {
    title: "Adjunct Professor of Mathematics",
    place: "Jessup University, Rocklin",
    years: "2019 to 2024",
    points: ["Taught a range of math courses, both in person and online."],
  },
  {
    title: "Middle School Math Teacher",
    place: "Western Sierra Collegiate Academy",
    years: "2010 to 2011",
    points: ["Taught middle school math."],
  },
  {
    title: "Math and PE Teacher",
    place: "Kigali International Community School, Rwanda",
    years: "2009 to 2010",
    points: ["Taught math and physical education at an international school in Kigali."],
  },
];

const education = [
  "Doctor of Education in Educational Technology, Boise State University (in progress, ABD)",
  "Master of Educational Technology, Boise State University, with a certificate in School Technology Coordination",
  "Administrative Services Credential",
  "Single Subject Teaching Credential in Mathematics, California State University, Sacramento",
];

const colors = ["exp-blue", "exp-red", "exp-green"];

const Experience = () => (
  <div className="experience-wrapper">
    {roles.map((role, i) => (
      <section
        key={role.title + role.place}
        className={`exp-section ${colors[i % colors.length]}`}
      >
        <div className="exp-content">
          <h2>{role.title}</h2>
          <p className="exp-meta">
            {role.place} · {role.years}
          </p>
          <ul className="exp-points">
            {role.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </section>
    ))}
    <section className={`exp-section ${colors[roles.length % colors.length]}`}>
      <div className="exp-content">
        <h2>Education</h2>
        <ul className="exp-points">
          {education.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  </div>
);

export default Experience;
