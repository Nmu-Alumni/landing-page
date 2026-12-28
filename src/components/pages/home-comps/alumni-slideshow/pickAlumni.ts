import type { AlumniDirectoryEntry } from "../../../../api/directory";
import { filled } from "../../../../pages/directory/displayText";

const SLIDES = 8;
const DAY = 24 * 60 * 60 * 1000;

/**
 * Alumni who have added a photo, a job title and a workplace to their profile.
 * When there are more than fit, a different group is shown each day so everyone gets a turn.
 */
export const pickAlumni = (alumni: AlumniDirectoryEntry[], now = Date.now()) => {
  const ready = alumni.filter((person) => person.avatarUrl && filled(person.currentRole) && filled(person.company));
  if (ready.length <= SLIDES) return ready;
  const start = (Math.floor(now / DAY) * SLIDES) % ready.length;
  return [...ready.slice(start), ...ready.slice(0, start)].slice(0, SLIDES);
};

/** Asks Cloudinary for a copy cropped around the face, or closely on it for small sizes. Other addresses are used as they are. */
export const facePhoto = (url: string, width: number, height: number) =>
  url.startsWith("https://res.cloudinary.com/")
    ? url.replace("/image/upload/", `/image/upload/${width < 200 ? "c_thumb,z_0.7" : "c_fill"},g_face,w_${width},h_${height},q_auto,f_auto/`)
    : url;
