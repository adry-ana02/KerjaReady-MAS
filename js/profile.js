import { getSavedProfile, saveProfile } from "./storage.js";

const fields = ["name", "qualification", "field", "location", "experience", "workType", "skills"];

export function loadProfileIntoForm() {
  const profile = getSavedProfile();
  if (!profile) return;

  fields.forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = profile[id] || "";
  });

  const message = document.getElementById("saveMsg");
  if (message) message.textContent = "Your saved profile is back, bestie. ♡";
}

export function setupProfileForm() {
  const form = document.getElementById("profileForm");
  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    const profile = {};
    fields.forEach(id => {
      const input = document.getElementById(id);
      profile[id] = input ? input.value.trim() : "";
    });

    const message = document.getElementById("saveMsg");
    if (!profile.name || !profile.qualification) {
      message.textContent = "Please add your name and qualification first.";
      return;
    }

    message.textContent = saveProfile(profile)
      ? "Saved! Your profile is safe in this browser. ♡"
      : "Could not save. Check your browser storage settings.";
  });
}
