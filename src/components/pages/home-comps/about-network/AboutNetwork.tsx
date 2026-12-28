import { Link } from "react-router";
import { CheckCircle2, ArrowRight } from "lucide-react";
import styles from "./AboutNetwork.module.css";
import { Button } from "../../../ui/button/Button";
import aboutImg from '../../../../assets/images/png/about-img.png'

const FEATURES = [
  "Global Mentorship Programs",
  "Industry Networking Events",
  "Career & Professional Development",
];

export default function AboutNetwork() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        {/* Left — text */}
        <div className={styles.textCol}>
          <h2 className={styles.heading}>
            What the association does
          </h2>

          <p className={styles.body}>
            Nigeria Maritime University, Okerenkoko, Delta State, is Nigeria's first
            maritime university.
          </p>
          <p className={styles.body}>
            The association exists to foster unity, professional excellence, and 
            lifelong connections among graduates working across global shipping, 
            ports, energy, and marine sectors. We uphold the highest standards of the 
            maritime profession as guided by IMO conventions and STCW.
          </p>

          <ul className={styles.featureList}>
            {FEATURES.map((item) => (
              <li key={item} className={styles.featureItem}>
                <CheckCircle2 className={styles.checkIcon} size={20} />
                {item}
              </li>
            ))}
          </ul>

          <Link to="/about">
            <Button className={styles.learnBtn}>
              Learn More <ArrowRight size={16} />
            </Button>
          </Link>
        </div>

        {/* Right — image */}
        <div className={styles.imgCol}>
          <div className={styles.imgDecor} />
          <img
            src={aboutImg}
            alt="NMU graduation ceremony"
            className={styles.img}
          />
        </div>
      </div>
    </section>
  );
}