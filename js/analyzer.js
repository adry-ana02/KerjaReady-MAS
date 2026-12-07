import { getSavedProfile } from "./storage.js";
import { skillKeywords } from "../data/jobs.js";

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

function listHTML(items) {
  return items.length
    ? items.map(item => `<li>${escapeHTML(item)}</li>`).join("")
    : "<li>Nothing identified from the pasted ad</li>";
}

export function setupJobAnalyzer() {
  const sampleButton = document.getElementById("sample");
  const analyseButton = document.getElementById("analyse");

  sampleButton?.addEventListener("click", () => {
    document.getElementById("jobText").value = sampleJobText();
    document.getElementById("analysisMsg").textContent = "Sample job ad added. Hit analyse when ready!";
  });

  analyseButton?.addEventListener("click", analyseCurrentJob);
}

function sampleJobText() {
  return `Junior Administrative Assistant

Requirements:
- SPM or Diploma qualification
- Good communication and teamwork skills
- Basic Microsoft Word and Excel
- Organised and able to manage documents
- Fresh graduates are encouraged to apply
- Full-time position in Selangor

Responsibilities:
- Assist with daily administrative tasks
- Prepare documents and update records
- Answer calls and communicate with customers`;
}

function analyseCurrentJob() {
  const profile = getSavedProfile();
  const job = document.getElementById("jobText").value.toLowerCase();
  const message = document.getElementById("analysisMsg");
  const results = document.getElementById("results");

  if (!profile) {
    results.innerHTML = '<div class="result"><b>Bestie, profile first! 💗</b><p>Save your details in My Profile before checking a job match.</p></div>';
    return;
  }
  if (!job.trim()) {
    message.textContent = "Paste a job ad first, bestie.";
    return;
  }
  message.textContent = "";

  const ownSkills = (profile.skills || "").toLowerCase().split(",").map(x => x.trim()).filter(Boolean);
  const detected = skillKeywords.filter(keyword => job.includes(keyword));
  const matched = detected.filter(keyword => ownSkills.some(skill => skill.includes(keyword) || keyword.includes(skill)));
  const missing = detected.filter(keyword => !matched.includes(keyword));

  const degree = /degree|bachelor/.test(job);
  const diploma = job.includes("diploma");
  const spm = /\bspm\b/.test(job);
  let qualificationScore = 12;
  let qualificationNote = "No clear qualification requirement detected.";

  if (degree) {
    qualificationScore = ["degree", "master's"].includes(profile.qualification.toLowerCase()) ? 25 : 0;
    qualificationNote = qualificationScore
      ? "Your qualification appears to meet the degree wording."
      : "The ad mentions a degree. Check whether your qualification is accepted.";
  } else if (diploma) {
    qualificationScore = ["diploma", "degree", "master's"].includes(profile.qualification.toLowerCase()) ? 25 : 0;
    qualificationNote = qualificationScore
      ? "Your qualification is diploma level or above."
      : "The ad mentions a diploma. Check the minimum requirement.";
  } else if (spm) {
    qualificationScore = 20;
    qualificationNote = "The ad mentions SPM. Confirm the exact minimum requirement.";
  }

  const entryLevel = /fresh graduate|no experience|entry.level/.test(job);
  const experienceRequired = /\d+\s*\+?\s*years?\s*(of)?\s*experience|experienced/.test(job);
  const score = Math.round((detected.length ? matched.length / detected.length * 60 : 25)
    + qualificationScore + (!experienceRequired || entryLevel ? 15 : 0));

  let verdict = "Low match based on details";
  let verdictClass = "low";
  let description = "The details detected do not strongly match your profile. Transferable skills may still be relevant.";

  if (!detected.length && !degree && !diploma && !spm) {
    verdict = "Not enough information";
    verdictClass = "unknown";
    description = "We could not detect enough requirements. Try pasting the full job advertisement.";
  } else if (score >= 70) {
    verdict = "Good potential match ✨";
    verdictClass = "good";
    description = "Your profile matches several details detected in this job ad. Review the full requirements before applying.";
  } else if (score >= 40) {
    verdict = "Partial match 🌷";
    verdictClass = "partial";
    description = "Some parts match your profile, while other requirements may need attention.";
  }

  const nextSteps = [];
  if (missing.length) nextSteps.push("Build or demonstrate: " + missing.slice(0, 5).join(", ") + ".");
  if (!qualificationScore && (degree || diploma)) nextSteps.push("Ask the employer whether your qualification meets the minimum requirement.");
  if (experienceRequired && !entryLevel) nextSteps.push("Highlight internships, projects or volunteering that show relevant experience.");
  nextSteps.push("Check the full job ad for salary, location, work type and application deadline.");

  const experienceNote = entryLevel
    ? "The ad appears open to fresh graduates or entry-level applicants."
    : experienceRequired
      ? "The ad may expect previous experience. Check the exact years requested."
      : "No clear experience requirement detected.";

  results.innerHTML = `
    <div class="result">
      <div class="resulttop"><div><span class="kicker">YOUR JOB MATCH CHECK</span><h2>${escapeHTML(verdict)}</h2></div><span class="pill ${verdictClass}">${score}% indicative match</span></div>
      <p>${escapeHTML(description)}</p>
      <div class="resultcols">
        <div class="resultbox"><h4>♡ Skills you match</h4><ul>${listHTML(matched)}</ul></div>
        <div class="resultbox"><h4>✦ Skills to work on</h4><ul>${listHTML(missing)}</ul></div>
      </div>
      <div class="resultcols" style="margin-top:12px">
        <div class="resultbox"><h4>🎓 Qualification check</h4><p>${escapeHTML(qualificationNote)}</p></div>
        <div class="resultbox"><h4>🌱 Experience check</h4><p>${escapeHTML(experienceNote)}</p></div>
      </div>
      <div class="next"><b>Your next moves, bestie 💅</b><ul>${listHTML(nextSteps)}</ul></div>
      <p class="muted">This is a basic keyword-based guide, not AI, a hiring decision or a guarantee of getting hired. It may miss context. Always verify requirements with the employer.</p>
    </div>`;
  results.scrollIntoView({ behavior: "smooth", block: "start" });
}
