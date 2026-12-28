/**
 * Tidies how alumni details are shown. Alumni type these themselves, so capitals and
 * spacing vary a lot. Display only: the saved record is never changed.
 */
const KEEP = /^(II|III|IV|VI|VII|VIII)$/;

const tidyWord = (word: string, shortestShout: number) => {
  const first = word.charAt(0).toUpperCase();
  const shouting = word.length >= shortestShout && word === word.toUpperCase() && !KEEP.test(word);
  return first + (shouting ? word.slice(1).toLowerCase() : word.slice(1));
};

const tidy = (text: string, shortestShout: number) =>
  text
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*(?=\S)/g, ", ")
    .replace(/[\p{L}\p{M}'’]+/gu, (word, at: number, all: string) =>
      // The second half of a double name stays as typed: "Divine-wisdom".
      all[at - 1] === "-" && word !== word.toUpperCase() ? word : tidyWord(word, shortestShout));

/** "AKUBO FEDOJO" becomes "Akubo Fedojo"; initials such as "J." or "JB" stay as typed. */
export const tidyName = (name: string) => tidy(name, 3);

/** "LAGOS,NIGERIA" becomes "Lagos, Nigeria"; short forms such as "FCT" or "UAE" stay as typed. */
export const tidyPlace = (place: string | null) => tidy(filled(place), 4);

/**
 * Job titles and workplaces: only text typed wholly in capitals or wholly in small letters is
 * changed, so "Kyc Auditor", "FMN" and "J&G" stay as typed.
 */
export const tidyWork = (work: string | null) => {
  const text = filled(work);
  const oneCase = text === text.toUpperCase() || text === text.toLowerCase();
  if (!oneCase || !text.includes(" ")) return text.charAt(0).toUpperCase() + text.slice(1);
  return tidy(text, 4).replace(/ (and|of|for|the|in)(?= )/gi, (word) => word.toLowerCase());
};

/** Empty string for blanks and for answers that mean "nothing to say". */
export const filled = (text: string | null | undefined) => {
  const value = text?.trim() ?? "";
  return /^(n\/?a|nil|none|null|not applicable|-+|\.+)$/i.test(value) ? "" : value;
};
