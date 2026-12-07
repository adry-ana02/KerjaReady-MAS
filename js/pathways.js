import { roles } from "../data/occupations.js";

export function renderCareerPathways() {
  const container = document.getElementById("roles");
  if (!container) return;

  container.innerHTML = roles.map(role => `
    <article class="role">
      <b>${role[0]}</b>
      <h3>${role[1]}</h3>
      <p>${role[2]}</p>
      <div class="tags">${role[3].map(tag => `<span>${tag}</span>`).join("")}</div>
    </article>
  `).join("");
}
