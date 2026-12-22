import { ApiError, apiRequest } from "./client";

export type VolunteerStatus = "pending" | "under_review" | "accepted" | "declined";
export type VolunteerDocument = "certificate" | "motivationLetter";

/** The caller's own application. The server never includes the admins' private note. */
export interface VolunteerApplication {
  id: string;
  status: VolunteerStatus;
  fullName: string;
  firstChoice: string;
  secondChoice: string;
  certificate: { name: string };
  motivationLetter: { name: string };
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
  skills: string;
}

export const volunteerKeys = {
  mine: (userId: string) => ["volunteer", "mine", userId] as const,
};

export const MAX_SKILLS = 3000;
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const DOCUMENT_TYPES: Record<VolunteerDocument, { extensions: string[]; label: string }> = {
  certificate: { extensions: [".pdf", ".jpg", ".jpeg", ".png"], label: "PDF, JPG or PNG" },
  motivationLetter: { extensions: [".pdf", ".docx"], label: "PDF or Word (.docx)" },
};

/** Why a chosen file can't be used, or null. The server checks the contents again. */
export function documentProblem(kind: VolunteerDocument, file: { name: string; size: number }): string | null {
  const { extensions, label } = DOCUMENT_TYPES[kind];
  const name = file.name.toLowerCase();
  if (!extensions.some((extension) => name.endsWith(extension))) return `Choose a ${label} file.`;
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > MAX_DOCUMENT_BYTES) return "This file is larger than 10 MB. Choose a smaller file.";
  return null;
}

/** The signed-in member's latest application, or null if they haven't applied. */
export const getMyVolunteerApplication = () =>
  apiRequest<VolunteerApplication | null>("/volunteer/applications/mine").then(({ data }) => data);

export function submitVolunteerApplication(answers: VolunteerAnswers, files: Record<VolunteerDocument, File>) {
  const form = new FormData();
  Object.entries(answers).forEach(([key, value]) => form.append(key, value.trim()));
  form.append("confirmation", "true");
  form.append("certificate", files.certificate);
  form.append("motivationLetter", files.motivationLetter);
  // Two files of up to 10 MB can take minutes on a slow mobile connection.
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
