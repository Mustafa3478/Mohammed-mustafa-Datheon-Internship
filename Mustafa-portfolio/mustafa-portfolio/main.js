const root = document.documentElement;
const themeButton = document.getElementById("theme");
try { root.dataset.theme = localStorage.getItem("portfolio-theme-v2") || "dark"; } catch { root.dataset.theme = "dark"; }
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("portfolio-theme-v2", root.dataset.theme); } catch {}
});
document.querySelectorAll("[data-name]").forEach(el => el.textContent = profile.name);
document.title = profile.name + " | Developer Portfolio";
document.getElementById("intro").textContent = profile.intro;
document.getElementById("about-text").textContent = profile.about;
document.getElementById("education").textContent = profile.education;
document.getElementById("year").textContent = new Date().getFullYear();
function tag(text) {
  const el = document.createElement("span"); el.className = "tag"; el.textContent = text; return el;
}
profile.skills.forEach(skill => document.getElementById("skills").append(tag(skill)));
profile.projects.forEach(project => {
  const card = document.createElement("article"); card.className = "project-card";
  const top = document.createElement("div"); top.className = "card-top";
  const icon = document.createElement("span"); icon.className = "project-icon"; icon.textContent = project.icon;
  const type = document.createElement("span"); type.className = "project-type"; type.textContent = project.type;
  top.append(icon, type); card.append(top);
  const title = document.createElement("h3"); title.textContent = project.title;
  const desc = document.createElement("p"); desc.textContent = project.description;
  const tags = document.createElement("div"); tags.className = "tags"; project.tags.forEach(t => tags.append(tag(t)));
  card.append(title, desc, tags);
  if (project.link) { const link = document.createElement("a"); link.className = "project-link"; link.href = project.link; link.textContent = "Open live app ↗"; card.append(link); }
  document.getElementById("project-grid").append(card);
});
const contacts = document.getElementById("contact-links");
for (const [label, url] of [["Email", profile.email && "mailto:" + profile.email], ["GitHub", profile.github], ["LinkedIn", profile.linkedin]]) {
  if (!url) continue;
  const a = document.createElement("a"); a.className = "button secondary"; a.href = url; a.textContent = label + " ↗"; contacts.append(a);
}
