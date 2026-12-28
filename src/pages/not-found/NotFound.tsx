import { Compass, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import styles from "./NotFound.module.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      {/* Ambient glow */}
      <div className={styles.glow} />

      <div className={styles.content}>
        {/* Icon */}
        <div className={styles.iconWrap}>
          <Compass size={36} className={styles.icon} />
        </div>

        {/* Heading */}
        <h1 className={styles.heading}>We couldn't find that page.</h1>

        {/* Description */}
        <p className={styles.description}>
          The address may be wrong, or the page may have been moved.
        </p>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Actions */}
        <div className={styles.actions}>
          <button className={styles.btnPrimary} onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
            Go Back
          </button>

          <button className={styles.btnSecondary} onClick={() => navigate("/")}>
            Return to Home
          </button>
        </div>
      </div>

      {/* Footer watermark */}
      <p className={styles.watermark}>404</p>
    </div>
  );
}