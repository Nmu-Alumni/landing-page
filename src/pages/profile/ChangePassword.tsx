import { useState, type FormEvent } from "react";
import { KeyRound, Pencil } from "lucide-react";
import Loader from "../../components/ui/loader/Loader";
import { toast } from "../../components/toast/toast";
import { changePassword } from "../../api/auth";
import { MIN_PASSWORD_LENGTH, newPasswordError } from "../../utils/password";
import styles from "./Profile.module.css";

const EMPTY = { current: "", next: "", confirm: "" };

const FIELDS = [
  { key: "current", label: "Current password", autoComplete: "current-password" },
  { key: "next", label: `New password (at least ${MIN_PASSWORD_LENGTH} characters)`, autoComplete: "new-password" },
  { key: "confirm", label: "Confirm new password", autoComplete: "new-password" },
] as const;

export default function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setOpen(false);
    setValues(EMPTY);
    setShow(false);
    setError("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const problem = newPasswordError(values.next, values.confirm);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      await changePassword({ currentPassword: values.current, newPassword: values.next });
      close();
      toast.success("Password changed. Your other devices have been signed out.");
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : "Could not change your password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.card} aria-labelledby="change-password-title">
      <div className={styles.cardHeader}>
        <h2 id="change-password-title"><KeyRound size={22} aria-hidden="true" /> Password</h2>
        {!open && (
          <button type="button" className={styles.editBtn} onClick={() => setOpen(true)}>
            <Pencil size={16} aria-hidden="true" /> Change password
          </button>
        )}
      </div>

      {!open ? (
        <p className={styles.mentorStatus}>Changing your password signs you out on your other devices.</p>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          {FIELDS.map(({ key, label, autoComplete }) => (
            <div className={styles.field} key={key}>
              <label htmlFor={`password-${key}`}>{label}</label>
              <input
                id={`password-${key}`}
                type={show ? "text" : "password"}
                autoComplete={autoComplete}
                required
                value={values[key]}
                onChange={(e) => setValues({ ...values, [key]: e.target.value })}
              />
            </div>
          ))}
          <label className={styles.toggleRow}>
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show passwords
          </label>
          {error && <p className={styles.formError} role="alert">{error}</p>}
          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={close} disabled={saving}>Cancel</button>
            <button type="submit" className={styles.saveBtn} disabled={saving}>
              {saving ? <Loader inline label="Saving…" /> : "Change password"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
