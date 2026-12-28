import { Link } from "react-router";
import styles from "./CallToAction.module.css";
import { Button } from "../../../ui/button/Button";

export default function CallToAction() {
  return (
    <section className={styles.section}>
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.container}>
        <h2 className={styles.heading}>
          Be Part of Nigeria's Maritime Future
        </h2>
        <p className={styles.body}>
          Create an account to find your classmates and join your set.
        </p>
        <Link to="/register">
          <Button size="lg" className={styles.btn}>
            Create an account
          </Button>
        </Link>
      </div>
    </section>
  );
}