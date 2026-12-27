document.getElementById("resume-name").textContent = profile.name;
document.getElementById("resume-about").textContent = profile.about;
document.getElementById("resume-contact").textContent = [profile.email, profile.github, profile.linkedin].filter(Boolean).join(" · ");
profile.skills.forEach(skill => {
  const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = skill;
  document.getElementById("resume-skills").append(tag);
});
profile.projects.forEach(project => {
  const item = document.createElement("li"); item.textContent = project.title + " — " + project.description;
  document.getElementById("resume-projects").append(item);
});
if (profile.education) {
  document.getElementById("education-section").hidden = false;
  document.getElementById("resume-education").textContent = profile.education;
}
document.getElementById("print").addEventListener("click", () => window.print());
