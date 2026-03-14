import getRandomInt from "../assets/randomInt";
import { useEffect, useState } from "react";

const imAOptions = ["none", "textScramble", "horizontalSlide", "verticalSlide"];

const phrases = [
  { text: "father.", color: "#00d1b2" },
  { text: "husband.", color: "#3273dc" },
  { text: "nerd.", color: "#ff3860" },
  { text: "guy who loves coding.", color: "#ffdd57" },
  { text: "JS/TS developer.", color: "#48c774" },
  { text: "follower of Jesus.", color: "#b86bff" },
  { text: "teacher.", color: "#ff470f" },
  { text: "problem solver.", color: "#00d1b2" },
];

// class {
//   el: HTMLElement;
//   chars: string;
//   queue: any[];
//   frame: number;
//   frameRequest: number;
//   resolve: (value?: unknown) => void;

//   constructor(el: HTMLElement) {
//     this.el = el;
//     this.chars = '`~!@#$%^&*()-=_+[]{}\\|;:",.<>/?';
//     this.update = this.update.bind(this);
//     this.queue = [];
//     this.frame = 0;
//     this.frameRequest = 0;
//     this.resolve = () => {};
//   }

//   setText(newText: string) {
//     const oldText = this.el.innerText;
//     const length = Math.max(oldText.length, newText.length);
//     const promise = new Promise((resolve) => (this.resolve = resolve));
//     this.queue = [];
//     for (let i = 0, L = length; i < L; i++) {
//       const whatWas = oldText[i] || "";
//       const whatWillBe = newText[i] || "";
//       const start = Math.floor(Math.random() * 40);
//       const end = start + Math.floor(Math.random() * 40);
//       this.queue.push({ whatWas, whatWillBe, start, end });
//     }
//     cancelAnimationFrame(this.frameRequest);
//     this.frame = 0;
//     this.update();
//     return promise;
//   }

//   update() {
//     let output = "";
//     let complete = 0;
//     for (let i = 0, L = this.queue.length; i < L; i++) {
//       const { whatWas, whatWillBe, start, end } = this.queue[i];
//       let { char } = this.queue[i];
//       if (this.frame >= end) {
//         complete++;
//         output += whatWillBe;
//       } else if (this.frame >= start) {
//         if (!char || Math.random() < 0.28) {
//           char = this.randomChar();
//           this.queue[i].char = char;
//         }
//         output += `<span class="opacity-50">${char}</span>`;
//       } else {
//         output += whatWas;
//       }
//     }
//     this.el.innerHTML = output;
//     if (complete === this.queue.length) {
//       this.resolve();
//     } else {
//       this.frameRequest = requestAnimationFrame(this.update);
//       this.frame++;
//     }
//   }

//   randomChar() {
//     return this.chars[Math.floor(Math.random() * this.chars.length)];
//   }
// }

export default function Hero() {
  const [imAState, setImAState] = useState(0);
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
    <div className="hero-entrance">
      <h1 className="hero-title">Hello!</h1>
      <h2 onClick={() => setImAState(getRandomInt(0, imAOptions.length))}>
        Current state:${imAState}
        <br></br>
        My name is Levi Fletcher.
        <br></br>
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
  );
}
