import Image from "next/image";
import Link from "next/link";
import { staircasePhotos } from "@/content/staircase";
import { Hero } from "@/features/home/hero";
import { StaircaseGallery } from "@/features/home/staircase-gallery";
import { Comparison, Neighbors } from "@/features/home/story";
import { ServiceIndex } from "@/features/portfolio/services";
import { roomNames } from "@/lib/inquiry";

const buildStages = [staircasePhotos.paneling, staircasePhotos.lowerFlight, staircasePhotos.rails];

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
          <StaircaseGallery />
        </div>
        <Comparison />
      </section>
      <Neighbors />
      <article id="project">
        <div className="build-photos">
          {buildStages.map(({ src, alt }) => (
            <Image key={src} src={src} alt={alt} width={1200} height={1600} unoptimized />
          ))}
        </div>
        <div className="project-caption">
          <p className="eyebrow">Staircase remodel &nbsp; / &nbsp; Las Vegas</p>
          <h2 className="headline">Rebuilding the staircase.</h2>
          <p>
            The first few steps used to curve into the foyer. Here’s how we squared them off
            and opened up the view from the living room.
          </p>
          <Link href="/blog/grand-staircase" className="text-link">
            Follow the build <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </article>
    </>
  );
}
