import Link from "next/link";
import { JoseFilm } from "@/components/jose-film";
export const metadata = {
  title: "Meet Jose Lopez",
  description:
    "Meet the founder of Affordable Handy Service and hear where he would spend, what he would save and why.",
};
const advice = [
  [
    "Do these cabinets need to go?",
    "I’d look at the boxes and check how the drawers run. If the cabinets are sound and the layout works, we can talk about new doors and hardware. I’d hate to see you throw out a good cabinet.",
  ],
  [
    "Where would you spend a little extra?",
    "Open the drawer where you keep your heaviest pans. If you have to fight it every night, I’d spend the money on better slides before I’d upgrade the countertop.",
  ],
  [
    "What if I don’t have a design yet?",
    "Start with what bugs you. A drawer that won’t open when the dishwasher is down tells me plenty. We can work through the layout with you and bring in a designer if you need one.",
  ],
  [
    "Can you price it from a photo?",
    "Photos help me see what you have in mind. I’ll still need to visit, take measurements and see what’s involved before I can give you a quote.",
  ],
  [
    "What if something looks off?",
    "Tell me. If a drawer catches or a door looks a little low, I want to see what you’re seeing. Let’s take a look at it together.",
  ],
];
export default function MeetJose() {
  return (
    <>
      <section className="pj-hero" data-hero aria-labelledby="pj-name">
        <div
          className="scene jose"
          role="img"
          aria-label="Jose Lopez grinding a curved steel handrail on a staircase"
        />
        <div className="pj-lead">
          <p className="eyebrow">Las Vegas &nbsp; / &nbsp; Est. 2010</p>
          <h1 id="pj-name" className="headline">
            Meet
            <br />
            Jose Lopez.
          </h1>
          <JoseFilm />
        </div>
      </section>
      <section className="pj-story">
        <div className="pj-words">
          <p className="eyebrow">My story &nbsp; / &nbsp; Draft</p>
          <h2 className="headline">It started with family.</h2>
          <p>
            I came to the United States as a young man. I wanted to build a good life for my family.
            I’ve spent close to twenty years working on homes, and in 2010 I started Affordable
            Handy Service.
          </p>
          <p>
            I’ve got customers who’ve called me for years. When they give a friend my number,
            they’re putting their own name behind my work. I take that seriously.
          </p>
        </div>
        <div
          className="scene torch-work"
          role="img"
          aria-label="Jose heating the foot of a curved iron railing with a torch"
        />
      </section>
      <section className="pj-advice">
        <div>
          <p className="eyebrow">Jose’s take</p>
          <h2 className="headline">What I’d do.</h2>
        </div>
        <div className="pj-topics">
          {advice.map(([title, answer], i) => (
            <details key={title} open={i === 0}>
              <summary>{title}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <Link className="btn light" href="/get-started">
            Let’s Get Started
          </Link>
        </div>
      </section>
    </>
  );
}
