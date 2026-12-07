import { loadProfileIntoForm, setupProfileForm } from "./profile.js";
import { setupJobAnalyzer } from "./analyzer.js";
import { renderCareerPathways } from "./pathways.js";

function setupMobileNavigation() {
  const hamburger = document.getElementById("hamb");
  const nav = document.getElementById("nav");
  hamburger?.addEventListener("click", () => nav?.classList.toggle("open"));
  document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", () => nav?.classList.remove("open"));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadProfileIntoForm();
  setupProfileForm();
  setupJobAnalyzer();
  renderCareerPathways();
  setupMobileNavigation();
});
