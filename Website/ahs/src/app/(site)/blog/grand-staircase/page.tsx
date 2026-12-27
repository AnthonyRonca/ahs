import Image from "next/image";
import Link from "next/link";
import { staircasePhotos as photos } from "@/content/staircase";
import styles from "./article.module.css";

export const metadata = {
  title: "Rebuilding the grand staircase",
  description:
    "Follow a Las Vegas staircase remodel from the bare steps to the two-story paneled wall, stained wood treads and open railing above the living room.",
};

const panels = [
  {
    src: "/grand-staircase/build/first-panels.webp",
    alt: "The first brown panels fitted against the wall beside the bare stairs.",
  },
  photos.paneling,
  photos.paint,
];

const steps = [
  photos.lowerFlight,
  {
    src: "/grand-staircase/build/upper-flight.webp",
    alt: "Looking down from upstairs at the unfinished wood treads and the turn between flights.",
  },
  photos.rails,
];

function Sequence({ shots }: { shots: { src: string; alt: string }[] }) {
  return (
    <div className={styles.sequence}>
      {shots.map(({ src, alt }) => (
        <Image key={src} src={src} alt={alt} width={1200} height={1600} unoptimized />
      ))}
    </div>
  );
}

export default function GrandStaircase() {
  return (
    <article className={styles.article}>
      <header className={styles.lead}>
        <div>
          <p className="eyebrow">On the job &nbsp; / &nbsp; Las Vegas</p>
          <h1 className="headline">Rebuilding the grand staircase.</h1>
          <p>
            From the front door, you could see the carpeted steps curve into the foyer. Halfway up,
            the stairs disappeared behind a wall. We kept the turn and opened the view all the way
            to the second floor.
          </p>
        </div>
        <Image
          src={photos.demolition.src}
          alt={photos.demolition.alt}
          width={1440}
          height={1080}
          loading="eager"
          unoptimized
        />
      </header>

      <section>
        <div className={styles.copy}>
          <h2>Following the slope</h2>
          <p>
            We covered the two-story wall in panels and laid out the trim in a grid. At the
            landing, we ran the bottom piece of molding level, then cut it to follow the angle of
            the stairs. Once we painted everything white, the shadow under the molding made that
            turn stand out.
          </p>
        </div>
        <Sequence shots={panels} />
      </section>

      <section>
        <div className={styles.copy}>
          <h2>Squaring off the first step</h2>
          <p>
            The old carpet wrapped around the rounded ends of the bottom steps. We squared them
            off and fitted a white riser under each wood tread. The first photo catches the work
            halfway up the flight. In the next one, taken from upstairs, you can see how the
            unfinished treads wrap around the turn.
          </p>
        </div>
        <Sequence shots={steps} />
      </section>

      <section>
        <div className={styles.copy}>
          <h2>The view from upstairs</h2>
          <p>
            We stained the treads and handrails a deep brown and fitted slim black balusters
            between the square posts. Upstairs, the old balcony used to project into the living
            room. The new railing runs straight across the opening. Look down from the landing
            and you can follow the wood floor right into the seating area.
          </p>
        </div>
        <div className={styles.finish}>
          <Image
            src={photos.finishedEntry.src}
            alt={photos.finishedEntry.alt}
            width={720}
            height={960}
            unoptimized
          />
          <Image
            src={photos.landing.src}
            alt={photos.landing.alt}
            width={960}
            height={720}
            unoptimized
          />
        </div>
      </section>

      <footer className={styles.links}>
        <Link className="text-link" href="/#compare">
          Compare before and after <span aria-hidden="true">↗</span>
        </Link>
        <Link className="btn" href="/get-started?room=interior">
          Tell us about your project <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </article>
  );
}
