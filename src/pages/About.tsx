// Draft for Levi to edit.
const About = () => {
  const title = "About";

  return (
    <div className="page-container about-page">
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
        <span className="screen-reader-only">{title}</span>
      </h1>

      <p>
        I'm Levi. I grew up in Auburn, in Placer County, and this area is
        still home. I'm married and a dad of five, so
        most days at our house are loud, busy and full of kids running around.
        I wouldn't trade it.
      </p>

      <p>
        I've spent my career in education: more than a decade in the
        classroom, mostly teaching high school math and media, along with
        teaching in Kigali, Rwanda, and college math at Jessup University. I
        also spent six years building interactive math tools at Great Minds,
        and now I serve as an assistant principal at John Adams Academy.
      </p>

      <p>
        What ties it together is a love of people and a love of learning. As a
        leader I try to build places where people feel safe to try things, make
        mistakes and learn from them. That's also why I care about restorative
        discipline: helping students own what happened, make it right and grow,
        not just face a consequence.
      </p>

      <p>
        I'm also a doctoral candidate in Educational Technology at Boise State.
        My research looks at how letting students answer and ask questions
        anonymously, on their own devices, changes participation in
        face-to-face classrooms.
      </p>

      <p>
        When I'm not at school, I'm usually with my family or writing code for
        a side project.
      </p>
    </div>
  );
};

export default About;
