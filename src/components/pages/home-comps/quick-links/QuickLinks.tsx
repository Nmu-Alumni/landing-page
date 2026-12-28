import { Link } from "react-router";
import styles from "./QuickLinks.module.css";

const LINKS = [
  { to: "/directory", title: "Find a classmate", text: "Search the alumni directory by name or course." },
  { to: "/mentorship", title: "Get a mentor", text: "Ask a graduate in your field for guidance." },
  { to: "/jobs", title: "Look for work", text: "See jobs shared by alumni and employers." },
  { to: "/volunteer", title: "Volunteer", text: "Serve on a committee or in your state chapter." },
];

/** Shortcuts under the homepage photo. */
export default function QuickLinks() {
  return (
    <nav className={styles.bar} aria-label="What you can do here">
      <ul className={styles.list}>
        {LINKS.map(({ to, title, text }) => (
          <li key={to}>
            <Link to={to} className={styles.link}>
              <strong>{title}</strong>
              <span>{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
