
import { Briefcase, CalendarDays, MapPin } from "lucide-react";
import styles from "./JobCard.module.css";
import type { Job } from "../../../../api/job";

interface Props {
  job: Job;
}

// Convert backend job types into readable labels.
const JOB_TYPE_LABELS: Record<Job["type"], string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
  remote: "Remote",
};

// Only allow valid HTTP or HTTPS application links.
const safeJobUrl = (url?: string): string | undefined => {
  if (!url) return undefined;

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      return parsedUrl.href;
    }
  } catch {
    return undefined;
  }

  return undefined;
};

// Basic email validation before creating a mailto link.
const safeEmail = (email?: string): string | undefined => {
  if (!email) return undefined;

  const trimmedEmail = email.trim();

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ? trimmedEmail
    : undefined;
};

// Format the backend creation date for display.
const formatPostedDate = (date?: string): string => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(parsedDate);
};

// Handle the different possible postedBy response values.
const getPosterName = (postedBy: Job["postedBy"]): string => {
  if (typeof postedBy === "string") return postedBy;

  return postedBy?.fullName || "Alumni member";
};

const JobCard = ({ job }: Props) => {
  const applyUrl = safeJobUrl(job.applyUrl);
  const contactEmail = safeEmail(job.contactEmail);

  return (
    <article className={styles.card} data-reveal>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{job.title}</h3>
          <p className={styles.company}>{job.company}</p>
        </div>

        <span className={styles.typeBadge}>
          {JOB_TYPE_LABELS[job.type] || job.type}
        </span>
      </div>

      <div className={styles.meta}>
        {job.location && (
          <span>
            <MapPin size={14} /> {job.location}
          </span>
        )}

        <span>
          <Briefcase size={14} /> {JOB_TYPE_LABELS[job.type] || job.type}
        </span>

        <span>
          <CalendarDays size={14} /> {formatPostedDate(job.createdAt)}
        </span>
      </div>

      {job.description && (
        <p className={styles.description}>{job.description}</p>
      )}

      <div className={styles.footer}>
        <span className={styles.postedBy}>
          Posted by {getPosterName(job.postedBy)}
        </span>

        <div>
          {applyUrl && (
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.applyBtn}
            >
              Apply Online
            </a>
          )}

          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className={styles.applyBtn}
            >
              Email
            </a>
          )}

          {!applyUrl && !contactEmail && (
            <span>Application details unavailable</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default JobCard;
