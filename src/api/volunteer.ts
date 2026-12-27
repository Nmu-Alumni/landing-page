import { ApiError, apiRequest } from "./client";

export type VolunteerStatus = "pending" | "under_review" | "accepted" | "declined";

/** The caller's own application. The server never includes the admins' private note. */
export interface VolunteerApplication {
  id: string;
  status: VolunteerStatus;
  fullName: string;
  firstChoice: string;
  secondChoice: string;
  graduationYear: number;
  /** The state they want to lead, if they chose State Chapters. */
  stateChapter?: string | null;
  /** The committee an accepted applicant was placed in. */
  assignedTo?: string | null;
  certificate: { name: string };
  createdAt: string;
}

export interface VolunteerAnswers {
  fullName: string;
  phone: string;
  state: string;
  degree: string;
  faculty: string;
  department: string;
  graduationYear: string;
  firstChoice: string;
  secondChoice: string;
  /** Empty unless one of the choices is State Chapters. */
  stateChapter: string;
  skills: string;
  motivation: string;
}

export const volunteerKeys = {
  mine: (userId: string) => ["volunteer", "mine", userId] as const,
};

export const MAX_SKILLS = 3000;
export const MAX_MOTIVATION = 4000;
const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024;
export const CERTIFICATE_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];

export const wantsStateChapter = (answers: Pick<VolunteerAnswers, "firstChoice" | "secondChoice">) =>
  answers.firstChoice === "state_chapters" || answers.secondChoice === "state_chapters";

/** Why a chosen file can't be used, or null. The server checks the contents again. */
export function certificateProblem(file: { name: string; size: number }): string | null {
  const name = file.name.toLowerCase();
  if (!CERTIFICATE_EXTENSIONS.some((extension) => name.endsWith(extension))) return "Choose a PDF, JPG or PNG file.";
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > MAX_CERTIFICATE_BYTES) return "This file is larger than 10 MB. Choose a smaller file.";
  return null;
}

/** The signed-in member's latest application, or null if they haven't applied. */
export const getMyVolunteerApplication = () =>
  apiRequest<VolunteerApplication | null>("/volunteer/applications/mine").then(({ data }) => data);

export function submitVolunteerApplication(answers: VolunteerAnswers, certificate: File) {
  const form = new FormData();
  const sent = { ...answers, stateChapter: wantsStateChapter(answers) ? answers.stateChapter : "" };
  Object.entries(sent).forEach(([key, value]) => form.append(key, value.trim()));
  form.append("confirmation", "true");
  form.append("certificate", certificate);
  // A file of up to 10 MB can take minutes on a slow mobile connection.
  return apiRequest<VolunteerApplication>("/volunteer/applications", { method: "POST", body: form, timeoutMs: 5 * 60_000 })
    .then(({ data }) => data);
}

/** First message for each field the server rejected. */
export function volunteerFieldErrors(error: unknown): Record<string, string> {
  const details = error instanceof ApiError ? error.details as { fieldErrors?: Record<string, string[] | undefined> } | undefined : undefined;
  return Object.fromEntries(
    Object.entries(details?.fieldErrors ?? {}).flatMap(([field, messages]) => messages?.[0] ? [[field, messages[0]]] : []),
  );
}
