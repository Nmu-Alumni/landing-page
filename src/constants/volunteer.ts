/**
 * Values match VOLUNTEER_COMMITTEE in the backend (src/constants/volunteers.ts).
 * Set Coordinators are not listed: each set chooses its own.
 */
export const VOLUNTEER_COMMITTEES = [
  { value: "finance_fundraising", label: "Finance and Fundraising Committee", description: "Plan budgets and raise money for the association's work." },
  { value: "welfare_events", label: "Welfare and Events Committee", description: "Support members and organise reunions and other events." },
  { value: "media_publicity", label: "Media and Publicity Committee", description: "Share alumni news and run our social media." },
  { value: "career_mentorship", label: "Career, Mentorship and Student Relations Committee", description: "Help graduates find work and connect students with mentors." },
  { value: "projects_business", label: "Projects and Business Development Committee", description: "Plan association projects and build business partnerships." },
  { value: "advisory_council", label: "Advisory Council", description: "Give experienced advice to the association's leaders." },
  { value: "membership_services", label: "Membership Services Committee", description: "Welcome new members and answer their questions." },
  { value: "education_scholarship", label: "Education and Scholarship Committee", description: "Support learning and scholarships for NMU students." },
  { value: "disciplinary", label: "Disciplinary Committee", description: "Look into complaints and conduct matters fairly." },
  { value: "maritime_research", label: "Maritime Development and Research Committee", description: "Work on research and ideas for the maritime sector." },
  { value: "database_ict", label: "Database and ICT Committee", description: "Look after member records, the website and other digital tools." },
  { value: "faculty_representatives", label: "Faculty Representatives", description: "Speak for the graduates of your faculty." },
  { value: "state_chapters", label: "State Chapters", description: "Lead the alumni chapter in a state. You will choose the state when you apply." },
] as const;

/** Names on applications sent before the committees replaced the departments (December 2026). */
const RETIRED_DEPARTMENTS: Record<string, string> = {
  career_development: "Career & Professional Development Dept.",
  mentorship_student_relations: "Mentorship & Student Relations Dept.",
  institutional_advancement: "Institutional Advancement & Development Dept.",
  membership_database: "Membership & Database Management Dept.",
  programs_events: "Programs, Events & Cultural Affairs Dept.",
  communications_media: "Communications, Media & Technology Dept.",
};

export const committeeLabel = (value: string) =>
  VOLUNTEER_COMMITTEES.find((c) => c.value === value)?.label ?? RETIRED_DEPARTMENTS[value] ?? value;

/** Same list as RESIDENCE_STATE in the backend. */
export const RESIDENCE_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River",
  "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe", "Imo", "Jigawa", "Kaduna",
  "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "Outside Nigeria",
] as const;

/** States an applicant can ask to lead a chapter in. */
export const CHAPTER_STATES = RESIDENCE_STATES.filter((state) => state !== "Outside Nigeria");
