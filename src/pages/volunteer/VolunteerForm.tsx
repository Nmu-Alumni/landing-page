import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileText, Trash2 } from "lucide-react";
import styles from "./Volunteer.module.css";
import Loader from "../../components/ui/loader/Loader";
import { toast } from "../../components/toast/toast";
import { ApiError } from "../../api/client";
import {
  CERTIFICATE_EXTENSIONS,
  certificateProblem,
  MAX_MOTIVATION,
  MAX_SKILLS,
  submitVolunteerApplication,
  volunteerFieldErrors,
  wantsStateChapter,
  type VolunteerAnswers,
  type VolunteerApplication,
} from "../../api/volunteer";
import { DISCIPLINE_GROUPS, GRADUATION_YEARS } from "../../constants/Disciplines";
import { CHAPTER_STATES, RESIDENCE_STATES, VOLUNTEER_COMMITTEES } from "../../constants/volunteer";
import type { PublicProfile } from "../../types";

interface Props {
  user: PublicProfile;
  onSubmitted: (application: VolunteerApplication) => void;
  /** Called when the outcome is uncertain, to look up whether an application exists. */
  onRecheck: () => Promise<void>;
}

type Field = keyof VolunteerAnswers | "certificate" | "confirmation";

const OTHER_DEGREE = "other";
/** Years to choose from, including an earlier one already on the member's profile. */
const yearsFor = (user: PublicProfile) =>
  [...new Set([...GRADUATION_YEARS, user.graduationYear])]
    .filter((year) => Number(year) >= 1950 && Number(year) <= new Date().getFullYear());

const STEPS: { title: string; fields: Field[] }[] = [
  { title: "Personal details", fields: ["fullName", "phone", "state"] },
  { title: "Academic information", fields: ["degree", "faculty", "department", "graduationYear", "certificate"] },
  { title: "Volunteer preference", fields: ["firstChoice", "secondChoice", "stateChapter", "skills", "motivation", "confirmation"] },
];

/** "B.Sc. Nautical Science" → faculty and department, or null for a degree not on the list. */
function programmeDetails(degree: string) {
  const group = DISCIPLINE_GROUPS.find((g) => (g.programmes as readonly string[]).includes(degree));
  return group ? { degree, faculty: group.faculty, department: degree.replace(/^\S+\s/, "") } : null;
}

function initialAnswers(user: PublicProfile): VolunteerAnswers {
  return {
    fullName: user.fullName,
    phone: user.phone ?? "",
    state: "",
    ...(programmeDetails(user.discipline) ?? { degree: "", faculty: "", department: "" }),
    graduationYear: yearsFor(user).includes(user.graduationYear) ? user.graduationYear : "",
    firstChoice: "",
    secondChoice: "",
    stateChapter: "",
    skills: "",
    motivation: "",
  };
}

const REQUIRED: Record<Field, string> = {
  fullName: "Enter your name.",
  phone: "Enter your phone number.",
  state: "Choose your state of residence.",
  degree: "Enter the degree you were awarded.",
  faculty: "Enter your faculty.",
  department: "Enter your department.",
  graduationYear: "Choose the set you graduated with.",
  certificate: "Upload your statement of result or certificate.",
  firstChoice: "Choose a committee.",
  secondChoice: "Choose a committee.",
  stateChapter: "Choose the state you want to lead.",
  skills: "Tell us about your skills and experience.",
  motivation: "Write your motivation letter.",
  confirmation: "Please confirm that your information is accurate.",
};

export default function VolunteerForm({ user, onSubmitted, onRecheck }: Props) {
  const id = useId();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(() => initialAnswers(user));
  const [otherDegree, setOtherDegree] = useState(false);
  const [certificate, setCertificate] = useState<File>();
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [rejections, setRejections] = useState(0);
  const [formError, setFormError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submit = useMutation({
    mutationFn: (file: File) => submitVolunteerApplication(answers, file),
    retry: false,
  });

  const clearErrors = (...fields: string[]) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !fields.includes(field))));
  const set = (changes: Partial<VolunteerAnswers>) => {
    setAnswers((current) => ({ ...current, ...changes }));
    clearErrors(...Object.keys(changes));
  };

  const problemWith = (field: Field): string | null => {
    if (field === "confirmation") return confirmed ? null : REQUIRED[field];
    if (field === "certificate") return certificate ? null : REQUIRED[field];
    if (field === "stateChapter" && !wantsStateChapter(answers)) return null;
    const value = answers[field].trim();
    if (!value) return REQUIRED[field];
    if (field === "fullName" && !/\S\s+\S/.test(value)) return "Enter your first and last name.";
    if (field === "phone" && (!/^\+?[\d\s()-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, "")))) return "Enter a valid phone number.";
    return null;
  };

  const showErrors = (found: Record<string, string>) => {
    setErrors(found);
    setRejections((count) => count + 1);
  };

  /** Shows the errors for a step and returns whether it is complete. */
  const check = (index: number) => {
    const found = Object.fromEntries(STEPS[index].fields.flatMap((field) => {
      const problem = problemWith(field);
      return problem ? [[field, problem]] : [];
    }));
    if (!Object.keys(found).length) {
      setErrors({});
      return true;
    }
    showErrors(found);
    return false;
  };

  // After a refused step, move to the first problem so it is announced and visible.
  // Not on every change to `errors`: that would pull people out of the field they are fixing.
  useEffect(() => {
    if (rejections) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [rejections]);

  const goTo = (next: number) => {
    setStep(next);
    setFormError("");
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: "center" });
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (submit.isPending || !check(step)) return;
    if (step < STEPS.length - 1) {
      goTo(step + 1);
      return;
    }
    if (!certificate) return;
    setFormError("");
    submit.mutate(certificate, {
      onSuccess: (application) => {
        toast.success("Application submitted. Thank you!");
        onSubmitted(application);
      },
      onError: (error) => {
        const rejected = volunteerFieldErrors(error);
        const firstStep = STEPS.findIndex(({ fields }) => fields.some((field) => rejected[field]));
        if (firstStep >= 0) {
          setStep(firstStep);
          showErrors(rejected);
          setFormError("Please correct the highlighted answers.");
          return;
        }
        setFormError(error instanceof Error ? error.message : "Could not send your application. Please try again.");
        if (error instanceof ApiError && (error.status === 0 || error.status === 409)) void onRecheck();
      },
    });
  };

  const a11y = (field: Field, hint = false) => ({
    id: `${id}-${field}`,
    "aria-invalid": errors[field] ? true as const : undefined,
    "aria-describedby": [errors[field] && `${id}-${field}-error`, hint && `${id}-${field}-hint`].filter(Boolean).join(" ") || undefined,
  });
  const fieldProps = (field: Field) => ({ htmlFor: `${id}-${field}`, error: errors[field] });

  const chooseCertificate = (file: File | undefined) => {
    const problem = file ? certificateProblem(file) : null;
    setCertificate(problem ? undefined : file);
    if (problem) setErrors((current) => ({ ...current, certificate: problem }));
    else clearErrors("certificate");
  };
  const committeeSelect = (field: "firstChoice" | "secondChoice", label: string, exclude: string) => (
    <FormField label={label} {...fieldProps(field)}>
      <select {...a11y(field)} value={answers[field]} onChange={(event) => set({ [field]: event.target.value })}>
        <option value="">Select a committee</option>
        {VOLUNTEER_COMMITTEES.filter((c) => c.value !== exclude).map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </select>
    </FormField>
  );

  return (
    <form ref={formRef} className={styles.panel} onSubmit={handleSubmit} noValidate>
      <p className={styles.progress}>Step {step + 1} of {STEPS.length}</p>
      <div className={styles.bar} aria-hidden="true"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
      <h3 ref={headingRef} tabIndex={-1}>{STEPS[step].title}</h3>
      <p className={styles.hint}>All fields are required.</p>

      <fieldset className={styles.fields} disabled={submit.isPending}>
        <legend className={styles.srOnly}>{STEPS[step].title}</legend>
        {step === 0 && (
          <>
            <FormField label="Name (first and last)" {...fieldProps("fullName")}>
              <input {...a11y("fullName")} autoComplete="name" maxLength={120} value={answers.fullName} onChange={(e) => set({ fullName: e.target.value })} />
            </FormField>
            <FormField label="Email address" htmlFor={`${id}-email`} hint="This is your account email. You can’t change it here.">
              <input id={`${id}-email`} type="email" value={user.email} readOnly aria-describedby={`${id}-email-hint`} />
            </FormField>
            <div className={styles.row}>
              <FormField label="Phone number" {...fieldProps("phone")}>
                <input {...a11y("phone")} type="tel" autoComplete="tel" maxLength={25} value={answers.phone} onChange={(e) => set({ phone: e.target.value })} />
              </FormField>
              <FormField label="State of residence" {...fieldProps("state")}>
                <select {...a11y("state")} value={answers.state} onChange={(e) => set({ state: e.target.value })}>
                  <option value="">Select a state</option>
                  {RESIDENCE_STATES.map((state) => <option key={state}>{state}</option>)}
                </select>
              </FormField>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <FormField label="Degree awarded" {...(otherDegree ? { htmlFor: `${id}-programme` } : fieldProps("degree"))}>
              <select {...(otherDegree ? { id: `${id}-programme` } : a11y("degree"))} value={otherDegree ? OTHER_DEGREE : answers.degree}
                onChange={(e) => {
                  setOtherDegree(e.target.value === OTHER_DEGREE);
                  set(programmeDetails(e.target.value) ?? { degree: "", faculty: "", department: "" });
                }}>
                <option value="">Select your degree</option>
                {DISCIPLINE_GROUPS.map((group) => (
                  <optgroup key={group.faculty} label={group.faculty}>
                    {group.programmes.map((programme) => <option key={programme}>{programme}</option>)}
                  </optgroup>
                ))}
                <option value={OTHER_DEGREE}>My degree is not listed</option>
              </select>
            </FormField>
            {otherDegree && (
              <FormField label="Name of your degree" {...fieldProps("degree")}>
                <input {...a11y("degree")} maxLength={150} placeholder="e.g. B.Sc. Marine Engineering" value={answers.degree} onChange={(e) => set({ degree: e.target.value })} />
              </FormField>
            )}
            <div className={styles.row}>
              <FormField label="Faculty" {...fieldProps("faculty")}>
                <input {...a11y("faculty")} maxLength={150} readOnly={!otherDegree} placeholder={otherDegree ? "" : "Filled in from your degree"}
                  value={answers.faculty} onChange={(e) => set({ faculty: e.target.value })} />
              </FormField>
              <FormField label="Department" {...fieldProps("department")}>
                <input {...a11y("department")} maxLength={150} readOnly={!otherDegree} placeholder={otherDegree ? "" : "Filled in from your degree"}
                  value={answers.department} onChange={(e) => set({ department: e.target.value })} />
              </FormField>
            </div>
            <FormField label="Graduating set" {...fieldProps("graduationYear")}
              hint="The year you graduated. We check it against your certificate and use it to include every set.">
              <select {...a11y("graduationYear", true)} value={answers.graduationYear} onChange={(e) => set({ graduationYear: e.target.value })}>
                <option value="">Select your set</option>
                {yearsFor(user).map((year) => <option key={year}>{year}</option>)}
              </select>
            </FormField>
            <FormField label="Statement of result or certificate" {...fieldProps("certificate")}
              hint="Upload a clear copy. PDF, JPG or PNG, up to 10 MB. Example file name: Result_JohnDoe">
              {certificate ? (
                <div className={styles.file}>
                  <FileText size={18} aria-hidden="true" />
                  <span>{certificate.name}</span>
                  <button type="button" onClick={() => chooseCertificate(undefined)} aria-label={`Remove ${certificate.name}`}>
                    <Trash2 size={15} aria-hidden="true" /> Remove
                  </button>
                </div>
              ) : (
                <input {...a11y("certificate", true)} type="file" accept={CERTIFICATE_EXTENSIONS.join(",")}
                  onChange={(event) => chooseCertificate(event.target.files?.[0])} />
              )}
            </FormField>
          </>
        )}

        {step === 2 && (
          <>
            {committeeSelect("firstChoice", "First choice", answers.secondChoice)}
            {committeeSelect("secondChoice", "Second choice", answers.firstChoice)}
            {wantsStateChapter(answers) && (
              <FormField label="State you want to lead" hint="You chose State Chapters. This can be different from where you live." {...fieldProps("stateChapter")}>
                <select {...a11y("stateChapter", true)} value={answers.stateChapter} onChange={(e) => set({ stateChapter: e.target.value })}>
                  <option value="">Select a state</option>
                  {CHAPTER_STATES.map((state) => <option key={state}>{state}</option>)}
                </select>
              </FormField>
            )}
            <FormField label="Relevant skills and experience" {...fieldProps("skills")}
              hint="Briefly describe what you can bring. For example: “I have 3 years of experience in event management.”">
              <textarea {...a11y("skills", true)} rows={5} maxLength={MAX_SKILLS} value={answers.skills} onChange={(e) => set({ skills: e.target.value })} />
            </FormField>
            <FormField label="Motivation letter" {...fieldProps("motivation")}
              hint="Why do you want to volunteer for the NMU Alumni Association, and what ideas or contributions will you bring? Type or paste your letter here.">
              <textarea {...a11y("motivation", true)} rows={10} maxLength={MAX_MOTIVATION} value={answers.motivation} onChange={(e) => set({ motivation: e.target.value })} />
              <p className={styles.count}>{answers.motivation.length} of {MAX_MOTIVATION} characters</p>
            </FormField>
            <div>
              <label className={styles.confirm}>
                <input {...a11y("confirmation")} type="checkbox" checked={confirmed}
                  onChange={(e) => { setConfirmed(e.target.checked); clearErrors("confirmation"); }} />
                <span>
                  I hereby confirm that I am an alumnus of Nigeria Maritime University (NMU) and that all information
                  provided in this application is accurate and complete to the best of my knowledge.
                </span>
              </label>
              {errors.confirmation && <p id={`${id}-confirmation-error`} className={styles.error}>{errors.confirmation}</p>}
            </div>
          </>
        )}
      </fieldset>

      {formError && <p className={styles.formError} role="alert">{formError}</p>}
      <div className={styles.actions}>
        {step > 0 && <button type="button" className={styles.secondary} disabled={submit.isPending} onClick={() => { setErrors({}); goTo(step - 1); }}>Back</button>}
        <button type="submit" className={styles.primary} disabled={submit.isPending}>
          {submit.isPending ? <Loader inline label="Sending…" /> : step < STEPS.length - 1 ? "Continue" : "Submit application"}
        </button>
      </div>
      {submit.isPending && <p className={styles.hint} role="status">Uploading your certificate. Please keep this page open.</p>}
    </form>
  );
}

function FormField({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor}>{label}</label>
      {hint && <p id={`${htmlFor}-hint`} className={styles.hint}>{hint}</p>}
      {children}
      {error && <p id={`${htmlFor}-error`} className={styles.error}>{error}</p>}
    </div>
  );
}
