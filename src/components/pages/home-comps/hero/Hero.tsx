import type { CSSProperties } from "react";
import { Link } from "react-router";
import styles from "./Hero.module.css";
import heroBg from "../../../../assets/images/png/home-bacground.jpg";
import { Button } from "../../../ui/button/Button";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.backdrop}>
        <img
          src={heroBg}
          alt="NMU Maritime Background"
          className={styles.backdropImg}
          data-enter="photo"
        />
        <div className={styles.overlay} />
      </div>

      <div className={styles.content}>
        <h1 className={styles.heading} data-enter>
          Connecting Maritime Leaders Across Generations
        </h1>
        <p className={styles.subheading} data-enter style={{ "--enter-delay": "120ms" } as CSSProperties}>
          The official alumni association of Nigeria Maritime University, Okerenkoko,
          Delta State. Nigeria's first maritime university.
        </p>
        <div className={styles.cta} data-enter style={{ "--enter-delay": "240ms" } as CSSProperties}>
          <Link to="/register">
            <Button size="lg" className={styles.btnPrimary}>
              Join the Network
            </Button>
          </Link>
          <Link to="/directory">
            <Button size="lg" variant="ghost" className={styles.btnGhost}>
              Explore Alumni
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
