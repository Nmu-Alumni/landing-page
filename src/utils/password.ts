/** Matches the backend's minimum. */
export const MIN_PASSWORD_LENGTH = 8;

/** Problem with a new password and its confirmation, or null when both are fine. */
export function newPasswordError(password: string, confirmation: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (password !== confirmation) return "Passwords do not match.";
  return null;
}
