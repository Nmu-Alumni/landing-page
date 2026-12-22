/** Values match VOLUNTEER_DEPARTMENT in the backend (src/constants/volunteers.ts). */
export const VOLUNTEER_DEPARTMENTS = [
  {
    value: "career_development",
    label: "Career & Professional Development Dept.",
    description: "Helping graduates build careers and access opportunities.",
    examples: "Job boards, entrepreneurship support, skills workshops",
  },
  {
    value: "mentorship_student_relations",
    label: "Mentorship & Student Relations Dept.",
    description: "Supporting undergraduates with guidance and connections.",
    examples: "One-on-one mentoring, career talks, scholarships",
  },
  {
    value: "institutional_advancement",
    label: "Institutional Advancement & Development Dept.",
    description: "Improving the school in partnership with management.",
    examples: "Infrastructure projects, research funding, strategic partnerships",
  },
  {
    value: "membership_database",
    label: "Membership & Database Management Dept.",
    description: "Building and sustaining alumni membership.",
    examples: "Onboarding graduates, managing records, outreach",
  },
  {
    value: "programs_events",
    label: "Programs, Events & Cultural Affairs Dept.",
    description: "Creating a strong alumni identity through events.",
    examples: "Reunions, networking mixers, awards, sports",
  },
  {
    value: "communications_media",
    label: "Communications, Media & Technology Dept.",
    description: "Managing alumni image, media presence, and digital platforms.",
    examples: "Social media, newsletters, website, storytelling",
  },
] as const;

/** Same list as RESIDENCE_STATE in the backend. */
export const RESIDENCE_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River",
  "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe", "Imo", "Jigawa", "Kaduna",
  "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "Outside Nigeria",
] as const;
