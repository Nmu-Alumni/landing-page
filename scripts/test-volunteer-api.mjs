// Contract checks for the volunteer application API layer. Mocked fetch.
import assert from "node:assert/strict";
import { loadTsModule } from "./load-ts-module.mjs";

globalThis.window ??= new EventTarget();
const { ApiError, setAccessToken } = await import(await loadTsModule("src/api/client.ts"));
const v = await import(await loadTsModule("src/api/volunteer.ts"));

// The two lists must stay within the values the backend accepts.
const { VOLUNTEER_COMMITTEES, RESIDENCE_STATES, CHAPTER_STATES, committeeLabel } = await import(await loadTsModule("src/constants/volunteer.ts"));
assert.equal(new Set(VOLUNTEER_COMMITTEES.map((c) => c.value)).size, 13);
assert.equal(CHAPTER_STATES.length, 37, "36 states and the FCT");
assert.match(committeeLabel("programs_events"), /^Programs/, "older applications keep a readable name");
assert.equal(new Set(RESIDENCE_STATES).size, 38, "36 states, the FCT and Outside Nigeria");

const originalFetch = globalThis.fetch;
const originalTimeout = AbortSignal.timeout;
const calls = [];
let reply;
let timeout;
globalThis.fetch = async (url, options = {}) => {
  calls.push({ path: new URL(url).pathname, options });
  return reply();
};
AbortSignal.timeout = (ms) => { timeout = ms; return originalTimeout.call(AbortSignal, ms); };

try {
  setAccessToken("jwt-1");

  reply = () => Response.json({ success: true, data: null });
  assert.equal(await v.getMyVolunteerApplication(), null);
  assert.equal(calls[0].path, "/api/volunteer/applications/mine");
  assert.equal(calls[0].options.headers.Authorization, "Bearer jwt-1");
  assert.equal(timeout, 30_000, "other requests keep the normal timeout");

  const answers = {
    fullName: " Ada Okafor ", phone: "+2348000000000", state: "Lagos", degree: "B.Sc. Nautical Science", faculty: "Faculty of Transport",
    department: "Nautical Science", graduationYear: "2022", firstChoice: "welfare_events", secondChoice: "state_chapters", stateChapter: "Delta", skills: "Events", motivation: "To give back",
  };
  const certificate = new File(["a"], "Result_Ada.pdf");
  reply = () => Response.json({ success: true, data: { id: "1", status: "pending" } }, { status: 201 });
  assert.equal((await v.submitVolunteerApplication(answers, certificate)).status, "pending");
  const { body, headers, method } = calls[1].options;
  assert.equal(method, "POST");
  assert.ok(body instanceof FormData);
  assert.equal(headers["Content-Type"], undefined, "the browser sets the multipart boundary");
  assert.deepEqual([...body.keys()], [...Object.keys(answers), "confirmation", "certificate"]);
  assert.equal(body.get("stateChapter"), "Delta");
  await v.submitVolunteerApplication({ ...answers, secondChoice: "disciplinary" }, certificate);
  assert.equal(calls[2].options.body.get("stateChapter"), "", "a state left over from a changed choice is not sent");
  assert.equal(body.get("fullName"), "Ada Okafor");
  assert.equal(body.get("certificate").name, "Result_Ada.pdf");
  assert.equal(timeout, 300_000, "uploads get longer");

  reply = () => Response.json({ success: false, message: "Validation failed", details: { formErrors: [], fieldErrors: { certificate: ["Must be a PDF"], phone: [] } } }, { status: 400 });
  const error = await v.submitVolunteerApplication(answers, certificate).catch((e) => e);
  assert.ok(error instanceof ApiError);
  assert.deepEqual(v.volunteerFieldErrors(error), { certificate: "Must be a PDF" });
  assert.deepEqual(v.volunteerFieldErrors(new Error("x")), {});

  const mb = 1024 * 1024;
  assert.equal(v.certificateProblem({ name: "Result.PDF", size: 10 * mb }), null);
  assert.match(v.certificateProblem({ name: "result.docx", size: 5 }), /PDF, JPG or PNG/);
  assert.match(v.certificateProblem({ name: "result.pdf", size: 10 * mb + 1 }), /10 MB/);
  assert.match(v.certificateProblem({ name: "result.pdf", size: 0 }), /empty/);
  console.log("volunteer API checks passed");
} finally {
  globalThis.fetch = originalFetch;
  AbortSignal.timeout = originalTimeout;
}
