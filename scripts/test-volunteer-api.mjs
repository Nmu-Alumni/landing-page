// Contract checks for the volunteer application API layer. Mocked fetch.
import assert from "node:assert/strict";
import { loadTsModule } from "./load-ts-module.mjs";

globalThis.window ??= new EventTarget();
const { ApiError, setAccessToken } = await import(await loadTsModule("src/api/client.ts"));
const v = await import(await loadTsModule("src/api/volunteer.ts"));

// The two lists must stay within the values the backend accepts.
const { VOLUNTEER_DEPARTMENTS, RESIDENCE_STATES } = await import(await loadTsModule("src/constants/volunteer.ts"));
assert.equal(new Set(VOLUNTEER_DEPARTMENTS.map((d) => d.value)).size, 6);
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
    department: "Nautical Science", graduationYear: "2022", firstChoice: "programs_events", secondChoice: "communications_media", skills: "Events",
  };
  const files = { certificate: new File(["a"], "Result_Ada.pdf"), motivationLetter: new File(["b"], "Letter_Ada.docx") };
  reply = () => Response.json({ success: true, data: { id: "1", status: "pending" } }, { status: 201 });
  assert.equal((await v.submitVolunteerApplication(answers, files)).status, "pending");
  const { body, headers, method } = calls[1].options;
  assert.equal(method, "POST");
  assert.ok(body instanceof FormData);
  assert.equal(headers["Content-Type"], undefined, "the browser sets the multipart boundary");
  assert.deepEqual([...body.keys()], [...Object.keys(answers), "confirmation", "certificate", "motivationLetter"]);
  assert.equal(body.get("fullName"), "Ada Okafor");
  assert.equal(body.get("certificate").name, "Result_Ada.pdf");
  assert.equal(timeout, 300_000, "uploads get longer");

  reply = () => Response.json({ success: false, message: "Validation failed", details: { formErrors: [], fieldErrors: { certificate: ["Must be a PDF"], phone: [] } } }, { status: 400 });
  const error = await v.submitVolunteerApplication(answers, files).catch((e) => e);
  assert.ok(error instanceof ApiError);
  assert.deepEqual(v.volunteerFieldErrors(error), { certificate: "Must be a PDF" });
  assert.deepEqual(v.volunteerFieldErrors(new Error("x")), {});

  const mb = 1024 * 1024;
  assert.equal(v.documentProblem("certificate", { name: "Result.PDF", size: 10 * mb }), null);
  assert.equal(v.documentProblem("motivationLetter", { name: "letter.docx", size: 5 }), null);
  assert.match(v.documentProblem("motivationLetter", { name: "letter.png", size: 5 }), /PDF or Word/);
  assert.match(v.documentProblem("certificate", { name: "result.docx", size: 5 }), /PDF, JPG or PNG/);
  assert.match(v.documentProblem("certificate", { name: "result.pdf", size: 10 * mb + 1 }), /10 MB/);
  assert.match(v.documentProblem("certificate", { name: "result.pdf", size: 0 }), /empty/);
  console.log("volunteer API checks passed");
} finally {
  globalThis.fetch = originalFetch;
  AbortSignal.timeout = originalTimeout;
}
