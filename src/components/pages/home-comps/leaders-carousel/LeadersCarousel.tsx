import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { leadershipMembers } from "../../../../mockdata/membersData";
import styles from "./LeadersCarousel.module.css";

const LEADERS = leadershipMembers.filter((member) => member.category === "executive");
const INTERVAL = 4500;

/** Executive officers in a row that moves along slowly. It can be paused, swiped or moved with the arrows. */
export default function LeadersCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(
    () => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const resting = useRef(false); // pointer or keyboard focus is on the row

  const move = (direction: 1 | -1) => {
    const row = track.current;
    const card = row?.firstElementChild;
    if (!row || !card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || "0");
    const end = row.scrollWidth - row.clientWidth;
    const atEnd = direction === 1 ? row.scrollLeft >= end - 4 : row.scrollLeft <= 4;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({
      left: atEnd ? (direction === 1 ? 0 : end) : row.scrollLeft + direction * step,
      behavior: smooth ? "smooth" : "auto",
    });
  };

  useEffect(() => {
    const row = track.current;
    if (!playing || !row) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 });
    observer.observe(row);
    const timer = window.setInterval(() => {
      if (visible && !resting.current && !document.hidden) move(1);
    }, INTERVAL);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [playing]);

  const step = (direction: 1 | -1) => {
    setPlaying(false);
    move(direction);
  };

  return (
    <section className={styles.section} aria-labelledby="leaders-heading">
      <div className={styles.container}>
        <header className={styles.header} data-reveal>
          <div>
            <h2 id="leaders-heading">Meet your executives</h2>
            <p>The officers elected to run the association from 2026 to 2028.</p>
          </div>
          <div className={styles.controls}>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the moving row" : "Play the moving row"}>
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => step(-1)} aria-label="Previous officers"><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next officers"><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </header>
      </div>

      <ul
        ref={track}
        className={styles.track}
        data-reveal
        onPointerEnter={(event) => { if (event.pointerType === "mouse") resting.current = true; }}
        onPointerLeave={() => { resting.current = false; }}
        onTouchStart={() => setPlaying(false)}
        onFocus={() => { resting.current = true; }}
        onBlur={() => { resting.current = false; }}
      >
        {LEADERS.map((leader) => (
          <li key={leader.id}>
            <Link to={`/leadership/${leader.id}`} className={styles.card}>
              <span className={styles.photo}>
                {leader.image && <img src={leader.image} alt="" loading="lazy" />}
              </span>
              <strong>{leader.name}</strong>
              <span className={styles.role}>{leader.title}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.container}>
        <Link to="/leadership" className={styles.all}>See all leaders</Link>
      </div>
    </section>
  );
}
