import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, MapPin, Pause, Play } from "lucide-react";
import { directoryKeys, listWholeDirectory, type AlumniDirectoryEntry } from "../../../../api/directory";
import { retryUnlessClientError } from "../../../../api/mentorship";
import { filled, tidyName, tidyPlace, tidyWork } from "../../../../pages/directory/displayText";
import { facePhoto, pickAlumni } from "./pickAlumni";
import styles from "./AlumniSlideshow.module.css";

const INTERVAL = 6000;
const FEWEST = 3;

/** Alumni from the directory, one at a time. The section only appears once there are people to show. */
export default function AlumniSlideshow() {
  const [noPhoto, setNoPhoto] = useState<string[]>([]);
  const { data } = useQuery({
    queryKey: directoryKeys.whole,
    queryFn: listWholeDirectory,
    select: pickToday,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: retryUnlessClientError,
  });
  const people = (data ?? []).filter((person) => !noPhoto.includes(person.id));

  if (people.length < FEWEST) return null;
  return <Slides people={people} onPhotoError={(id) => setNoPhoto((ids) => [...ids, id])} />;
}

const pickToday = (alumni: AlumniDirectoryEntry[]) => pickAlumni(alumni);

function Slides({ people, onPhotoError }: { people: AlumniDirectoryEntry[]; onPhotoError: (id: string) => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const resting = useRef(false); // pointer or keyboard focus is on the slides
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const count = people.length;
  const current = position % count;

  useEffect(() => {
    if (!playing || !panel.current) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 });
    observer.observe(panel.current);
    const timer = window.setInterval(() => {
      if (visible && !resting.current && !document.hidden) setPosition((value) => (value + 1) % count);
    }, INTERVAL);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [playing, count]);

  const show = (index: number) => {
    setPlaying(false);
    setPosition((index + count) % count);
  };

  return (
    <section className={styles.section} aria-labelledby="alumni-slides-heading">
      <div className={styles.container}>
        <header className={styles.header} data-reveal>
          <div>
            <h2 id="alumni-slides-heading">Where our graduates are now</h2>
            <p>Meet some of the alumni in our directory and see the work they do.</p>
          </div>
          <div className={styles.controls}>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}>
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => show(current - 1)} aria-label="Previous alumnus"><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => show(current + 1)} aria-label="Next alumnus"><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </header>

        <div
          ref={panel}
          className={styles.panel}
          data-reveal
          onPointerEnter={(event) => { if (event.pointerType === "mouse") resting.current = true; }}
          onPointerLeave={() => { resting.current = false; }}
          onFocus={() => { resting.current = true; }}
          onBlur={() => { resting.current = false; }}
          onTouchStart={({ touches }) => { touchStart.current = { x: touches[0].clientX, y: touches[0].clientY }; }}
          onTouchEnd={({ changedTouches }) => {
            if (!touchStart.current) return;
            const x = changedTouches[0].clientX - touchStart.current.x;
            const y = changedTouches[0].clientY - touchStart.current.y;
            touchStart.current = null;
            if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) show(current + (x < 0 ? 1 : -1));
          }}
        >
          <div className={styles.slides} aria-live={playing ? "off" : "polite"}>
            {people.map((person, index) => (
              <Slide key={person.id} person={person} active={index === current} onPhotoError={() => onPhotoError(person.id)} />
            ))}
          </div>

          <div className={styles.picker}>
            {people.map((person, index) => (
              <button
                key={person.id}
                type="button"
                onClick={() => show(index)}
                aria-label={`Show ${tidyName(person.fullName)}`}
                aria-current={index === current || undefined}
              >
                <img src={facePhoto(person.avatarUrl!, 112, 112)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <Link to="/directory" className={styles.all}>See the full directory</Link>
      </div>
    </section>
  );
}

function Slide({ person, active, onPhotoError }: { person: AlumniDirectoryEntry; active: boolean; onPhotoError: () => void }) {
  const role = tidyWork(person.currentRole);
  const company = tidyWork(person.company);
  const place = tidyPlace(person.location);

  return (
    <article className={styles.slide} data-active={active || undefined} aria-hidden={!active}>
      <div className={styles.photo}>
        <img src={facePhoto(person.avatarUrl!, 400, 480)} alt="" loading="lazy" onError={onPhotoError} />
      </div>
      <div className={styles.text}>
        <h3>{tidyName(person.fullName)}</h3>
        <p className={styles.role}>{role}</p>
        {!role.toLowerCase().includes(company.toLowerCase()) && <p className={styles.company}>{company}</p>}
        <p className={styles.course}>
          {filled(person.department)}
          {person.graduationYear && <span>Class of {person.graduationYear}</span>}
        </p>
        {place && <p className={styles.place}><MapPin size={16} aria-hidden="true" /> {place}</p>}
      </div>
    </article>
  );
}
