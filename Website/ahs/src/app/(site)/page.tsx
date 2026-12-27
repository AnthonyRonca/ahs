import Link from "next/link";
import { Hero } from "@/features/home/hero";
import { Comparison, Neighbors } from "@/features/home/story";
import { ServiceIndex } from "@/features/portfolio/services";
import { roomNames } from "@/lib/inquiry";

export default function Home() {
  return (
    <>
      <Hero />
      <ServiceIndex />
      <section id="invitation">
        <div className="invite-copy">
          <div className="scene pendant-install" aria-hidden="true" />
          <h2 className="headline">Let’s Get Started</h2>
          <p>Tell us about your project</p>
        </div>
        <div className="invite-choices">
          <p className="eyebrow">01 &nbsp; / &nbsp; 07</p>
          <h3>What are you looking to improve?</h3>
          {Object.entries(roomNames).map(([id, name]) => (
            <Link key={id} href={`/get-started?room=${id}`}>
              {name}
            </Link>
          ))}
        </div>
      </section>
      <section id="compare" className="feature">
        <p className="eyebrow">Our Work &nbsp; / &nbsp; Las Vegas</p>
        <div className="feature-title">
          <h2 className="headline">Before &amp; after</h2>
          <Link href="/our-work?room=kitchen" className="text-link">
            See the full remodel <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <Comparison />
      </section>
      <Neighbors />
      <article id="project">
        <div
          className="scene island-seating gathering"
          role="img"
          aria-label="Upholstered chairs pulled up to a white island under two drum pendants"
        />
        <div className="project-caption">
          <p className="eyebrow">Kitchen renovation &nbsp; / &nbsp; Las Vegas</p>
          <h2 className="headline">A seat for everyone.</h2>
          <p>
            Pull up a chair at the end of the island. There’s room to sit and talk while the cook
            moves between the counter and the range.
          </p>
          <Link href="/our-work?room=kitchen" className="text-link">
            Follow the build <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </article>
    </>
  );
}
