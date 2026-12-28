import type { SpotlightPerson } from "../../../../types";
import alumnusPhoto from "../../../../assets/images/spotlight/alumnus-of-the-month.jpg";
import cadetPhoto from "../../../../assets/images/spotlight/cadet-of-the-month.jpg";

// Update these each month. Leave a field out rather than guessing: empty fields are hidden.
export const SPOTLIGHTS: Record<"Alumnus" | "Cadet", SpotlightPerson> = {
  Alumnus: {
    type: "Alumnus",
    slug: "alumnus-of-the-month",
    month: "December 2026",
    name: "Adebayo Beatrice Iyitola",
    role: "Trainee Officer, MV Dark Knight 2",
    photo: alumnusPhoto,
    photoAlt: "Adebayo Beatrice Iyitola in orange offshore coveralls at a ship's rail overlooking the water",
    achievement:
      "An NMU graduate building a career at sea, with hands-on experience aboard three offshore vessels and now sailing as a Trainee Officer on MV Dark Knight 2 in Nigeria's Bonga Oilfield.",
    story: `During and after my studies at the Nigerian Maritime University (NMU), I gained practical experience working aboard three offshore vessels, comprising two Platform Supply Vessels (PSVs) and one Anchor Handling Tug Supply (AHTS) vessel.

During my National Youth Service Corps (NYSC) programme, I worked in two capacities: as a part-time lecturer at Charkin Maritime Academy where I contributed to maritime education and knowledge development, and as a Crewing Assistant at HSMNG, gaining valuable exposure to crew management and administrative operations within the maritime industry.

Following the completion of my NYSC programme and COC preparatory classes, I resumed sailing with MV DARK KNIGHT 2 as a Trainee Officer. The vessel operates primarily within the Bonga Oilfield, Nigeria, where I continue to gain valuable hands-on experience in offshore vessel operations and develop my professional competence as a deck officer.`,
  },
  Cadet: {
    type: "Cadet",
    slug: "cadet-of-the-month",
    month: "December 2026",
    name: "Akinsodi Oluwanifemi Glory",
    role: "Deputy Chief Gunnery Instructor (DCGI)",
    discipline: "Civil Engineering",
    photo: cadetPhoto,
    photoAlt: "Akinsodi Oluwanifemi Glory in white Nigeria Maritime University dress uniform",
    achievement:
      "Akinsodi Oluwanifemi Glory is an ambitious, disciplined, and purpose-driven young woman, a Civil Engineering enthusiast, entrepreneur, and founder of Niffy Fashion Houxe. She is passionate about leadership, excellence, personal development, and making a positive impact. She believes in hard work, continuous growth, and turning her vision into reality.",
    story: `Akinsodi Oluwanifemi Glory popularly known as NIFFY is a passionate, ambitious, and purpose-driven young woman with a strong sense of responsibility, leadership, and excellence. She is a Civil Engineering professional in the making, an entrepreneur, and the founder of Niffy Fashion Houxe, a fashion brand committed to quality, creativity, and elegance.

She is also actively involved in leadership and regimental activities, serving as Deputy Chief Gunnery Instructor (DCGI) in a paramilitary setting. She values discipline, professionalism, teamwork, personal growth, and service to humanity.

Niffy is a woman of vision who believes in continuous learning, taking up challenges, and making meaningful contributions wherever she finds herself. Her goal is to keep growing, breaking barriers, and becoming a positive influence in her generation.`,
  },
};

/** Honorees that have a full page, by slug. */
export const spotlightBySlug = (slug: string) =>
  Object.values(SPOTLIGHTS).find((person) => person.slug === slug && !person.comingSoon);
