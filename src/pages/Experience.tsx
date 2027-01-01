// Dates marked "Dates to confirm" still need Levi's real years.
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
      "Lead middle school (grades 6 to 8) student behavior and coordinate Student Study Teams.",
      "Moving discipline toward a restorative approach that corrects and builds character, not just punishes.",
      "Built tardy and attendance tools that cut hours of manual report work to about five minutes, now shared with assistant principals at other sites.",
    ],
  },
  {
    title: "Senior Digital Interactives Developer",
    place: "Great Minds (Eureka Math)",
    years: "2018 to 2024",
    points: [
      "Tech lead for how the team built interactive math tools for students and teachers.",
      "Led the shared coding library and coding style, onboarding and training for other developers.",
    ],
  },
  {
    title: "High School Teacher, Math and CTE Media",
    place: "Roseville Joint Union High School District",
    years: "Dates to confirm",
    points: [
      "Taught high school math and CTE Media, including independent study and credit recovery courses.",
      "Built the CTE Media program at Antelope High School, with its courses, an industry advisory board and free professional software for students.",
      "Designed a combined Integrated Math 1 class for students who failed the first quarter, rebuilding fraction and integer skills; most of them passed.",
      "Served on the district Math Instructional Team and as Department Coordinator and Technology Coordinator.",
    ],
  },
  {
    title: "Adjunct Math Professor",
    place: "Jessup University",
    years: "Dates to confirm",
    points: ["Taught college math online and in person."],
  },
  {
    title: "Teacher",
    place: "Kigali International Community School, Rwanda",
    years: "Dates to confirm",
    points: ["Taught at an international school in Kigali."],
  },
];

const education = [
  "Ed.D. in Educational Technology, Boise State University (doctoral candidate)",
  "M.Ed. in Educational Technology, Boise State University",
  "Graduate Certificate in School Technology Coordination",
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
