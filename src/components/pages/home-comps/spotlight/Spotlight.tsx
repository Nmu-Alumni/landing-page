import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Award, Quote, Share2, Sparkles, UserRound } from "lucide-react";
import styles from "./Spotlight.module.css";
import { SPOTLIGHTS } from "./spotlightData";
import { shareSpotlight } from "./shareSpotlight";
import type { SpotlightPerson } from "../../../../types";

const ORDER = ["Alumnus", "Cadet"] as const;

export default function Spotlight() {
  const { hash } = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  // Shared links: /#spotlight scrolls to the section; /#alumnus-of-the-month or
  // /#cadet-of-the-month scrolls to that honoree's card and highlights it.
  const linkedSlug = ORDER.map((key) => SPOTLIGHTS[key].slug).find((slug) => `#${slug}` === hash);

  useEffect(() => {
    if (linkedSlug) {
      document.getElementById(linkedSlug)?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (hash === "#spotlight") {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hash, linkedSlug]);

  return (
    <section className={styles.section} id="spotlight" ref={sectionRef} aria-labelledby="spotlight-heading">
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.eyebrow}>
            <Sparkles size={16} aria-hidden="true" />
            Spotlight
          </div>
          <h2 id="spotlight-heading" className={styles.heading}>Recognizing Our Own</h2>
          <p className={styles.intro}>
            Each month we celebrate one alumnus and one cadet whose work and character reflect the best of NMU.
          </p>
        </header>

        <div className={styles.grid}>
          {ORDER.map((key) => (
            <SpotlightCard key={key} person={SPOTLIGHTS[key]} highlighted={SPOTLIGHTS[key].slug === linkedSlug} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SpotlightCard({ person, highlighted }: { person: SpotlightPerson; highlighted: boolean }) {
  const label = `${person.type} of the Month`;

  return (
    <article id={person.slug} className={`${styles.card} ${highlighted ? styles.highlighted : ""}`}>
      <div className={styles.media}>
        {!person.comingSoon && person.photo ? (
          <img src={person.photo} alt={person.photoAlt || person.name || label} className={styles.img} loading="lazy" />
        ) : (
          <span className={styles.blank} aria-hidden="true">
            <UserRound size={72} strokeWidth={1.25} />
          </span>
        )}
      </div>

      <div className={styles.body}>
        <p className={styles.label}>
          <Award size={14} aria-hidden="true" />
          {label}
          <span className={styles.month}>{person.comingSoon ? "Coming soon" : person.month}</span>
        </p>

        {person.comingSoon ? (
          <>
            <h3 className={styles.name}>To be announced</h3>
            <p className={styles.summary}>
              Our next {label} will be announced soon. Check back to meet them.
            </p>
          </>
        ) : (
          <>
            {person.name && <h3 className={styles.name}>{person.name}</h3>}
            {person.role && <p className={styles.role}>{person.role}</p>}
            {person.discipline && <p className={styles.discipline}>{person.discipline}</p>}

            {person.quote ? (
              <blockquote className={styles.quote}>
                <Quote size={18} className={styles.quoteIcon} aria-hidden="true" />
                <p>{person.quote}</p>
              </blockquote>
            ) : (
              person.achievement && <p className={styles.summary}>{person.achievement}</p>
            )}

            <div className={styles.actions}>
              <Link to={`/spotlight/${person.slug}`} className={styles.readMore}>
                Read story<span className={styles.srOnly}> of {person.name || `the ${label}`}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className={styles.share}
                onClick={() => void shareSpotlight(person)}
                aria-label={`Share ${person.name || `the ${label}`}`}
              >
                <Share2 size={16} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
