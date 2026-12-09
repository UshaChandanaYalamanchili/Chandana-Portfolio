let isEditing = false;
const STORAGE_KEY = "portfolio_data_v3";

const defaultData = {
  brand: "YourName",
  tag: "WELCOME TO MY PORTFOLIO",
  name: "Your Full Name",
  role: "AI & ML Enthusiast",
  bio: "I am a passionate Computer Science student specializing in Artificial Intelligence and Machine Learning. I enjoy developing projects and learning new technologies.",
  aboutTitle: "Who Am I?",
  aboutText: "I am [Your Name], a Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning at [Your College Name]. I have an interest in programming, web development, machine learning and software development. My goal is to improve my technical skills and build useful real-world applications.",
  skills: ["HTML", "CSS", "JavaScript", "Python", "Java", "C", "C++", "SQL"],
  projects: [
    {
      icon: "🎓",
      title: "College Placement Prediction",
      desc: "A machine learning application that predicts student placement outcomes using academic and other relevant information.",
      tags: ["Python", "Machine Learning", "Streamlit"],
      link: "https://github.com"
    },
    {
      icon: "📊",
      title: "Telecom Customer Churn Prediction",
      desc: "A machine learning project that predicts customer churn using Logistic Regression and Decision Tree algorithms.",
      tags: ["Python", "Scikit-learn", "Streamlit"],
      link: "https://github.com"
    },
    {
      icon: "💻",
      title: "Disease Prediction",
      desc: "A machine learning application that predicts possible disease categories based on user-provided symptoms.",
      tags: ["Python", "Machine Learning", "Data Science"],
      link: "https://github.com"
    }
  ],
  internships: [
    {
      role: "Python Development Intern",
      company: "InternVision Pvt. Ltd.",
      desc: "Completed a two-month online Python internship during May–June 2026. Worked on two projects: Password and Random Data Generator, and Basic Financial Budget Tracker.",
      tech: "Python | Functions | File Handling | CLI"
    }
  ],
  certificates: [
    {
      icon: "🏆",
      title: "Python Development Internship",
      org: "InternVision Pvt. Ltd.",
      meta: "May 2026 - June 2026",
      fileData: "",
      fileName: ""
    },
    {
      icon: "🎓",
      title: "Python Training",
      org: "InternVision Pvt. Ltd.",
      meta: "Training Certificate",
      fileData: "",
      fileName: ""
    },
    {
      icon: "💻",
      title: "Java Full Stack Training",
      org: "HQL Edu Tech",
      meta: "Training Certificate",
      fileData: "",
      fileName: ""
    }
  ],
  email: "yourname@gmail.com",
  linkedin: "https://linkedin.com",
  github: "https://github.com",
  photoData: "",
  resumeData: "",
  resumeName: "Resume.pdf"
};

// Check if this is an exported public page first
const isPublicExport = document.documentElement.dataset.exported === "true";

let portfolioData = loadData();

function cloneDefault() {
  return JSON.parse(JSON.stringify(defaultData));
}

function loadData() {
  // 1. If exported with embedded data, use that first
  const embeddedEl = document.getElementById("embeddedPortfolioData");
  if (embeddedEl && embeddedEl.textContent.trim()) {
    try {
      return { ...cloneDefault(), ...JSON.parse(embeddedEl.textContent) };
    } catch (e) {}
  }

  // 2. Otherwise check browser localStorage
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    return { ...cloneDefault(), ...JSON.parse(raw) };
  } catch (e) {
    return cloneDefault();
  }
}

function saveData() {
  if (isPublicExport) return;
  collectEditsFromDOM();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
  } catch (e) {
    alert("Uploaded files are large, so keep this tab open and click 'Export Updated HTML' to download your updated page.");
  }
}

function escapeHTML(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderAll() {
  document.getElementById("brandText").textContent = portfolioData.brand;
  document.getElementById("heroTag").textContent = portfolioData.tag;
  document.getElementById("heroName").textContent = portfolioData.name;
  document.getElementById("heroRole").textContent = portfolioData.role;
  document.getElementById("heroBio").textContent = portfolioData.bio;

  const imgEl = document.getElementById("profileImg");
  if (portfolioData.photoData) {
    imgEl.src = portfolioData.photoData;
  } else {
    imgEl.src = "data:image/svg+xml;utf8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
        <rect width="320" height="320" fill="#163254"/>
        <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="#f5c04f" font-family="Arial, sans-serif" font-size="22" font-weight="bold">Upload Photo</text>
        <text x="50%" y="57%" dominant-baseline="middle" text-anchor="middle" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="14">in Edit Mode</text>
      </svg>`
    );
  }

  const resumeLink = document.getElementById("resumeLink");
  if (portfolioData.resumeData) {
    resumeLink.href = portfolioData.resumeData;
    resumeLink.setAttribute("download", portfolioData.resumeName || "Resume.pdf");
    resumeLink.onclick = null;
  } else {
    resumeLink.removeAttribute("href");
    resumeLink.onclick = (e) => {
      e.preventDefault();
      alert("No resume uploaded yet.");
    };
  }

  document.getElementById("aboutTitle").textContent = portfolioData.aboutTitle;
  document.getElementById("aboutText").textContent = portfolioData.aboutText;

  document.getElementById("skillsContainer").innerHTML = portfolioData.skills.map((skill, i) => `
    <div class="skill-box">
      <span class="editable" data-field="skill" data-index="${i}">${escapeHTML(skill)}</span>
      <button class="edit-only del-btn" type="button" onclick="deleteSkill(${i})">×</button>
    </div>
  `).join("");

  document.getElementById("projectsContainer").innerHTML = portfolioData.projects.map((p, i) => `
    <div class="project-card">
      <button class="edit-only del-card-btn" type="button" onclick="deleteProject(${i})">Delete</button>
      <div class="card-icon editable" data-field="proj-icon" data-index="${i}">${escapeHTML(p.icon)}</div>
      <h3 class="gold-text editable" data-field="proj-title" data-index="${i}">${escapeHTML(p.title)}</h3>
      <p class="editable" data-field="proj-desc" data-index="${i}">${escapeHTML(p.desc)}</p>
      <div class="tags">
        ${p.tags.map((t, ti) => `<span class="editable" data-field="proj-tag" data-index="${i}" data-tag="${ti}">${escapeHTML(t)}</span>`).join("")}
      </div>
      <a href="${escapeHTML(p.link || "https://github.com")}" target="_blank" rel="noopener noreferrer" class="card-link">View on GitHub &rarr;</a>
      <button class="edit-only mini-btn" type="button" onclick="editProjectLink(${i})">🔗 Set GitHub URL</button>
    </div>
  `).join("");

  document.getElementById("internshipContainer").innerHTML = portfolioData.internships.map((item, i) => `
    <div class="internship-card">
      <button class="edit-only del-card-btn" type="button" onclick="deleteInternship(${i})">Delete</button>
      <h3 class="gold-text editable" data-field="intern-role" data-index="${i}">${escapeHTML(item.role)}</h3>
      <h4 class="editable" data-field="intern-company" data-index="${i}">${escapeHTML(item.company)}</h4>
      <p class="editable" data-field="intern-desc" data-index="${i}">${escapeHTML(item.desc)}</p>
      <p class="tech-line editable" data-field="intern-tech" data-index="${i}">${escapeHTML(item.tech)}</p>
    </div>
  `).join("");

  document.getElementById("certificatesContainer").innerHTML = portfolioData.certificates.map((c, i) => {
    const linkPart = c.fileData
      ? `<a href="${c.fileData}" download="${escapeHTML(c.fileName || "certificate")}" target="_blank" rel="noopener noreferrer" class="card-link">View Certificate (${escapeHTML(c.fileName)}) &rarr;</a>`
      : `<a href="#" onclick="event.preventDefault(); alert('No certificate file attached.');" class="card-link">View Certificate &rarr;</a>`;
    return `
      <div class="cert-card">
        <button class="edit-only del-card-btn" type="button" onclick="deleteCertificate(${i})">Delete</button>
        <div class="cert-icon editable" data-field="cert-icon" data-index="${i}">${escapeHTML(c.icon)}</div>
        <h4 class="gold-text editable" data-field="cert-title" data-index="${i}">${escapeHTML(c.title)}</h4>
        <p class="editable" data-field="cert-org" data-index="${i}">${escapeHTML(c.org)}</p>
        <small class="editable" data-field="cert-meta" data-index="${i}">${escapeHTML(c.meta)}</small>
        ${linkPart}
        <label class="edit-only mini-btn">📎 Upload Certificate <input type="file" accept="image/*,.pdf" onchange="uploadCertFile(event, ${i})" hidden /></label>
      </div>
    `;
  }).join("");

  document.getElementById("contactEmail").textContent = portfolioData.email;
  document.getElementById("linkedinHero").href = portfolioData.linkedin;
  document.getElementById("linkedinContact").href = portfolioData.linkedin;
  document.getElementById("githubHero").href = portfolioData.github;
  document.getElementById("githubContact").href = portfolioData.github;

  if (isPublicExport) {
    const adminBar = document.getElementById("adminBar");
    if (adminBar) adminBar.remove();
    document.querySelectorAll(".edit-only").forEach(el => el.remove());
  } else {
    applyEditStateToDOM();
  }
}

function collectEditsFromDOM() {
  portfolioData.brand = document.getElementById("brandText").textContent.trim();
  portfolioData.tag = document.getElementById("heroTag").textContent.trim();
  portfolioData.name = document.getElementById("heroName").textContent.trim();
  portfolioData.role = document.getElementById("heroRole").textContent.trim();
  portfolioData.bio = document.getElementById("heroBio").textContent.trim();
  portfolioData.aboutTitle = document.getElementById("aboutTitle").textContent.trim();
  portfolioData.aboutText = document.getElementById("aboutText").textContent.trim();
  portfolioData.email = document.getElementById("contactEmail").textContent.trim();

  document.querySelectorAll('[data-field="skill"]').forEach(el => {
    portfolioData.skills[Number(el.dataset.index)] = el.textContent.trim();
  });

  document.querySelectorAll('[data-field^="proj-"]').forEach(el => {
    const p = portfolioData.projects[Number(el.dataset.index)];
    if (!p) return;
    if (el.dataset.field === "proj-icon") p.icon = el.textContent.trim();
    if (el.dataset.field === "proj-title") p.title = el.textContent.trim();
    if (el.dataset.field === "proj-desc") p.desc = el.textContent.trim();
    if (el.dataset.field === "proj-tag") p.tags[Number(el.dataset.tag)] = el.textContent.trim();
  });

  document.querySelectorAll('[data-field^="intern-"]').forEach(el => {
    const item = portfolioData.internships[Number(el.dataset.index)];
    if (!item) return;
    if (el.dataset.field === "intern-role") item.role = el.textContent.trim();
    if (el.dataset.field === "intern-company") item.company = el.textContent.trim();
    if (el.dataset.field === "intern-desc") item.desc = el.textContent.trim();
    if (el.dataset.field === "intern-tech") item.tech = el.textContent.trim();
  });

  document.querySelectorAll('[data-field^="cert-"]').forEach(el => {
    const c = portfolioData.certificates[Number(el.dataset.index)];
    if (!c) return;
    if (el.dataset.field === "cert-icon") c.icon = el.textContent.trim();
    if (el.dataset.field === "cert-title") c.title = el.textContent.trim();
    if (el.dataset.field === "cert-org") c.org = el.textContent.trim();
    if (el.dataset.field === "cert-meta") c.meta = el.textContent.trim();
  });
}

function applyEditStateToDOM() {
  document.body.classList.toggle("editing-active", isEditing);
  const btn = document.getElementById("toggleEditBtn");
  if (btn) {
    btn.textContent = isEditing ? "✅ Save & Finish Editing" : "✏️ Enable Edit Mode";
  }

  document.querySelectorAll(".editable").forEach(el => {
    if (isEditing) {
      el.setAttribute("contenteditable", "true");
    } else {
      el.removeAttribute("contenteditable");
    }
  });
}

const toggleBtn = document.getElementById("toggleEditBtn");
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    if (isEditing) {
      isEditing = false;
      saveData();
      renderAll();
    } else {
      isEditing = true;
      applyEditStateToDOM();
    }
  });
}

const photoUpload = document.getElementById("photoUpload");
if (photoUpload) {
  photoUpload.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;
    collectEditsFromDOM();
    const reader = new FileReader();
    reader.onload = (e) => {
      portfolioData.photoData = e.target.result;
      saveData();
      renderAll();
    };
    reader.readAsDataURL(file);
  });
}

const resumeUpload = document.getElementById("resumeUpload");
if (resumeUpload) {
  resumeUpload.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;
    collectEditsFromDOM();
    const reader = new FileReader();
    reader.onload = (e) => {
      portfolioData.resumeData = e.target.result;
      portfolioData.resumeName = file.name;
      saveData();
      renderAll();
      alert("Resume '" + file.name + "' uploaded!");
    };
    reader.readAsDataURL(file);
  });
}

function addSkill() {
  collectEditsFromDOM();
  const name = prompt("Enter new skill name:");
  if (!name || !name.trim()) return;
  portfolioData.skills.push(name.trim());
  saveData();
  renderAll();
}
function deleteSkill(index) {
  collectEditsFromDOM();
  portfolioData.skills.splice(index, 1);
  saveData();
  renderAll();
}

function addProject() {
  collectEditsFromDOM();
  portfolioData.projects.push({
    icon: "🚀",
    title: "New Project Title",
    desc: "Click here to edit your project description.",
    tags: ["Python", "ML"],
    link: "https://github.com"
  });
  saveData();
  renderAll();
}
function deleteProject(index) {
  collectEditsFromDOM();
  portfolioData.projects.splice(index, 1);
  saveData();
  renderAll();
}
function editProjectLink(index) {
  collectEditsFromDOM();
  const url = prompt("Enter project GitHub or Live URL:", portfolioData.projects[index].link);
  if (url && url.trim()) {
    portfolioData.projects[index].link = url.trim();
    saveData();
    renderAll();
  }
}

function addInternship() {
  collectEditsFromDOM();
  portfolioData.internships.push({
    role: "Intern Role Title",
    company: "Company Name",
    desc: "Describe your internship work and achievements.",
    tech: "Python | SQL | Git"
  });
  saveData();
  renderAll();
}
function deleteInternship(index) {
  collectEditsFromDOM();
  portfolioData.internships.splice(index, 1);
  saveData();
  renderAll();
}

function addCertificate() {
  collectEditsFromDOM();
  portfolioData.certificates.push({
    icon: "📜",
    title: "New Certificate",
    org: "Organization Name",
    meta: "Course Certificate",
    fileData: "",
    fileName: ""
  });
  saveData();
  renderAll();
}
function deleteCertificate(index) {
  collectEditsFromDOM();
  portfolioData.certificates.splice(index, 1);
  saveData();
  renderAll();
}
function uploadCertFile(event, index) {
  collectEditsFromDOM();
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    portfolioData.certificates[index].fileData = e.target.result;
    portfolioData.certificates[index].fileName = file.name;
    saveData();
    renderAll();
    alert("Certificate '" + file.name + "' attached!");
  };
  reader.readAsDataURL(file);
}

function editSocialLinks() {
  collectEditsFromDOM();
  const li = prompt("Enter your LinkedIn URL:", portfolioData.linkedin);
  const gh = prompt("Enter your GitHub URL:", portfolioData.github);
  if (li && li.trim()) portfolioData.linkedin = li.trim();
  if (gh && gh.trim()) portfolioData.github = gh.trim();
  saveData();
  renderAll();
}

const exportBtn = document.getElementById("exportHtmlBtn");
if (exportBtn) {
  exportBtn.addEventListener("click", () => {
    isEditing = false;
    saveData();
    renderAll();

    const clone = document.documentElement.cloneNode(true);
    clone.dataset.exported = "true";
    clone.querySelector("body").classList.remove("editing-active");

    const adminBar = clone.querySelector("#adminBar");
    if (adminBar) adminBar.remove();
    clone.querySelectorAll(".edit-only").forEach(el => el.remove());
    clone.querySelectorAll("[contenteditable]").forEach(el => el.removeAttribute("contenteditable"));

    // Embed the user's exact JSON data inside the exported HTML
    let dataScript = clone.querySelector("#embeddedPortfolioData");
    if (!dataScript) {
      dataScript = document.createElement("script");
      dataScript.id = "embeddedPortfolioData";
      dataScript.type = "application/json";
      clone.querySelector("body").prepend(dataScript);
    }
    dataScript.textContent = JSON.stringify(portfolioData);

    const blob = new Blob(["<!DOCTYPE html>\n" + clone.outerHTML], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "index.html";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
}

const resetBtn = document.getElementById("resetBtn");
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    if (confirm("Reset everything back to default?")) {
      localStorage.removeItem(STORAGE_KEY);
      portfolioData = cloneDefault();
      isEditing = false;
      renderAll();
    }
  });
}

document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  document.getElementById("formStatus").textContent = `Thank you, ${name}! Your message has been sent.`;
  e.target.reset();
});

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const bar = document.getElementById("scroll-progress");
  if (bar && docHeight > 0) {
    bar.style.width = (scrollTop / docHeight) * 100 + "%";
  }
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-links a");
  let current = "";
  sections.forEach((sec) => {
    if (scrollTop >= sec.offsetTop - 150) current = sec.getAttribute("id");
  });
  navLinks.forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + current);
  });
});

renderAll();
