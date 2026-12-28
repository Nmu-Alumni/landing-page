import { useState } from "react";
import styles from "./MentorCard.module.css";
import type { MentorProfile } from "../../../../types";

interface Props {
  mentor: MentorProfile;
  alreadyRequested: boolean;
  onRequest: (mentor: MentorProfile) => void;
}

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");

const MentorCard = ({ mentor, alreadyRequested, onRequest }: Props) => {
  const [photoFailed, setPhotoFailed] = useState(false);
  const work = [mentor.role, mentor.company].filter(Boolean).join(", ");

  return (
    <article className={styles.card} data-reveal>
      <header className={styles.header}>
        {mentor.photo && !photoFailed ? (
          <img
            src={mentor.photo}
            alt=""
            className={styles.photo}
            loading="lazy"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className={styles.initials} aria-hidden="true">{initials(mentor.name)}</span>
        )}
        <div className={styles.identity}>
          <h3 className={styles.name}>{mentor.name}</h3>
          {work && <p className={styles.work}>{work}</p>}
          {mentor.location && <p className={styles.location}>{mentor.location}</p>}
        </div>
      </header>

      <p className={styles.course}>
        {mentor.discipline}
        {mentor.graduationYear && <span>Class of {mentor.graduationYear}</span>}
      </p>

      {mentor.bio && <p className={styles.bio}>{mentor.bio}</p>}

      {mentor.expertiseTags.length > 0 && (
        <p className={styles.help}>
          <strong>Can help with:</strong> {mentor.expertiseTags.join(", ")}
        </p>
      )}

      <div className={styles.action}>
        <button
          type="button"
          className={styles.requestBtn}
          disabled={alreadyRequested}
          onClick={() => onRequest(mentor)}
          aria-label={alreadyRequested ? `Request sent to ${mentor.name}` : `Request mentorship from ${mentor.name}`}
        >
          {alreadyRequested ? "Request sent" : "Request mentorship"}
        </button>
      </div>
    </article>
  );
};

export default MentorCard;
