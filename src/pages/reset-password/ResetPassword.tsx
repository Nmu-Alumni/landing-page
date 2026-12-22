import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import styles from "../login/Login.module.css";
import Loader from "../../components/ui/loader/Loader";
import AuthSidePanel from "../../components/auth-comps/auth-side-panel/AuthSidePanel";
import logo from "../../assets/images/svg/nmulogo.png";
import { toast } from "../../components/toast/toast";
import { requestPasswordReset, resetPassword } from "../../api/auth";
import { MIN_PASSWORD_LENGTH, newPasswordError } from "../../utils/password";

// The backend sends at most one code a minute per account.
const RESEND_WAIT_MS = 60000;

const errorText = (error: unknown) =>
  error instanceof Error && error.message ? error.message : "Something went wrong. Please try again.";

/**
 * /forgot-password starts by asking for an email; /reset-password (linked from
 * the email) goes straight to entering the code.
 */
export default function ResetPassword({ hasCode = false }: { hasCode?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const request = useMutation({ mutationFn: requestPasswordReset, retry: false, gcTime: 0 });
  const reset = useMutation({ mutationFn: resetPassword, retry: false, gcTime: 0 });

  const [enteringCode, setEnteringCode] = useState(hasCode);
  const [email, setEmail] = useState(() => (location.state as { email?: string } | null)?.email ?? "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (!resendAt) return;
    const timer = window.setInterval(
      () => setResendSeconds(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [resendAt]);

  const busy = request.isPending || reset.isPending;
  const normalizedEmail = email.trim().toLowerCase();

  const sendCode = async () => {
    if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    try {
      const result = await request.mutateAsync({ email: normalizedEmail });
      setSentTo(normalizedEmail);
      setOtp("");
      setEnteringCode(true);
      setResendAt(Date.now() + RESEND_WAIT_MS);
      setResendSeconds(RESEND_WAIT_MS / 1000);
      toast.success(result.message);
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  const handleRequest = (event: FormEvent) => {
    event.preventDefault();
    void sendCode();
  };

  const handleReset = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const problem = newPasswordError(password, confirm);
    if (problem) {
      toast.error(problem);
      return;
    }
    try {
      const result = await reset.mutateAsync({ email: normalizedEmail, otp: otp.trim(), newPassword: password });
      toast.success(result.message);
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  const emailField = (
    <div className={styles.field}>
      <label htmlFor="reset-email">Email Address</label>
      <div className={styles.inputWrap}>
        <Mail size={17} className={styles.inputIcon} aria-hidden="true" />
        <input
          id="reset-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.formCol}>
        <div className={styles.formWrap}>
          <Link to="/" className={styles.logoLink}>
            <img src={logo} alt="NMU Alumni Association" />
          </Link>

          {!enteringCode ? (
            <>
              <h1 className={styles.title}>Forgot your password?</h1>
              <p className={styles.subtitle}>
                Enter the email address you registered with and we'll send you a code to set a new password.
              </p>
              <form className={styles.form} onSubmit={handleRequest}>
                {emailField}
                <button type="submit" className={styles.submitBtn} disabled={busy}>
                  {request.isPending ? <Loader inline label="Sending…" /> : "Send reset code"}
                </button>
              </form>
              <p className={styles.footerText}>
                <button type="button" className={styles.linkButton} onClick={() => setEnteringCode(true)}>
                  I already have a code
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 className={styles.title}>Set a new password</h1>
              <p className={styles.subtitle}>
                {sentTo
                  ? `If ${sentTo} has an account, a 6-digit code is on its way. It expires after 15 minutes. Check your spam folder too.`
                  : "Enter your email address, the 6-digit code we emailed you, and a new password."}
              </p>
              <form className={styles.form} onSubmit={handleReset}>
                {!sentTo && emailField}
                <div className={styles.field}>
                  <label htmlFor="reset-code">Reset code</label>
                  <div className={styles.inputWrap}>
                    <KeyRound size={17} className={styles.inputIcon} aria-hidden="true" />
                    <input
                      id="reset-code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      title="Enter the 6-digit code"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-digit code"
                    />
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="new-password">New Password</label>
                  <div className={styles.inputWrap}>
                    <Lock size={17} className={styles.inputIcon} aria-hidden="true" />
                    <input
                      id="new-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                    />
                    <button
                      type="button"
                      className={styles.eyeButton}
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="confirm-password">Confirm New Password</label>
                  <div className={styles.inputWrap}>
                    <Lock size={17} className={styles.inputIcon} aria-hidden="true" />
                    <input
                      id="confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Enter it again"
                    />
                  </div>
                </div>
                <button type="submit" className={styles.submitBtn} disabled={busy}>
                  {reset.isPending ? <Loader inline label="Saving…" /> : "Set new password"}
                </button>
              </form>
              <p className={styles.footerText}>
                {sentTo ? (
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => void sendCode()}
                    disabled={busy || resendSeconds > 0}
                  >
                    {resendSeconds > 0 ? `Send a new code in ${resendSeconds}s` : "Send a new code"}
                  </button>
                ) : null}
                {sentTo ? " or " : null}
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => { setEnteringCode(false); setSentTo(""); }}
                  disabled={busy}
                >
                  {sentTo ? "use a different email" : "I need a code"}
                </button>
              </p>
            </>
          )}

          <p className={styles.footerText}>
            <Link to="/login" className={styles.link}>Back to login</Link>
          </p>
        </div>
      </div>

      <AuthSidePanel />
    </div>
  );
}
