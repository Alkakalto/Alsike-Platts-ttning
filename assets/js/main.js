(() => {
  const data = window.SITE_DATA || {};
  document.querySelectorAll("[data-phone-link]").forEach(el => { el.href = data.phoneLink || "tel:+46702093516"; });
  document.querySelectorAll("[data-phone-display]").forEach(el => { el.textContent = data.phoneDisplay || "070-209 35 16"; });
  document.querySelectorAll("[data-email-link]").forEach(el => { el.href = `mailto:${data.email || "per.olander@alsikeplattsattning.se"}`; });
  document.querySelectorAll("[data-email-display]").forEach(el => { el.textContent = data.email || "per.olander@alsikeplattsattning.se"; });
  document.querySelectorAll("[data-bkr-link]").forEach(el => { el.href = data.bkrUrl; });
  document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (menuButton && nav) menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open)); nav.classList.toggle("is-open", open);
  });

  const projectList = document.getElementById("project-list");
  if (projectList) {
    if (!data.showProjects || !Array.isArray(data.projects) || !data.projects.length) {
      projectList.innerHTML = '<div class="empty-state"><span class="empty-icon" aria-hidden="true">▦</span><h2>Projekt kommer snart</h2><p>Vi sammanställer just nu ett urval av genomförda arbeten. Referensbilder publiceras snart.</p></div>';
    } else data.projects.forEach(project => {
      const card = document.createElement("article"); card.className = "project-card";
      const image = document.createElement("img"); image.src = project.image; image.alt = project.title || "Projektbild"; image.loading = "lazy";
      const body = document.createElement("div"); body.className = "project-card-body";
      const title = document.createElement("h2"); title.textContent = project.title || "Plattsättningsprojekt";
      const meta = document.createElement("p"); meta.className = "project-meta"; meta.textContent = [project.type, project.location].filter(Boolean).join(" · ");
      const description = document.createElement("p"); description.textContent = project.description || "";
      body.append(meta, title, description); card.append(image, body); projectList.append(card);
    });
  }

  const form = document.getElementById("contact-form");
  if (!form) return;
  const result = document.getElementById("form-result");
  const notice = document.getElementById("form-mode");
  let staticPreview = location.protocol === "file:" || location.hostname === "" || location.hostname.endsWith("github.io");
  const email = data.email || "per.olander@alsikeplattsattning.se";
  if (staticPreview) {
    notice.hidden = false; notice.textContent = "Förhandsvisning: formuläret öppnar ett e-postutkast. PHP-formuläret fungerar efter uppladdning till webbhotellet.";
  } else {
    fetch(data.csrfEndpoint || "./api/csrf.php", { credentials: "same-origin" }).then(response => {
      if (!response.ok) throw new Error("PHP saknas");
      return response.json();
    }).then(answer => {
      if (!answer.token) throw new Error("PHP saknas");
      staticPreview = false;
      notice.hidden = true;
    }).catch(() => {
      staticPreview = true; notice.hidden = false;
      notice.textContent = "Förhandsvisning: formuläret öppnar ett e-postutkast. PHP-formuläret fungerar efter uppladdning till webbhotellet.";
    });
  }
  const fields = ["name", "phone", "email", "project_type", "message"];
  function clearErrors() { fields.forEach(name => { const el = form.elements[name]; const error = document.getElementById(`${name}-error`); el.removeAttribute("aria-invalid"); if (error) error.textContent = ""; }); }
  function validate() {
    clearErrors(); let first = null;
    const values = Object.fromEntries(fields.map(name => [name, (form.elements[name].value || "").trim()]));
    const errors = {};
    if (!values.name) errors.name = "Fyll i ditt namn.";
    if (!values.email) errors.email = "Fyll i din e-postadress.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Ange en giltig e-postadress.";
    if (!values.message) errors.message = "Skriv ett kort meddelande.";
    Object.entries(errors).forEach(([name, message]) => { const el = form.elements[name]; el.setAttribute("aria-invalid", "true"); document.getElementById(`${name}-error`).textContent = message; first ||= el; });
    if (first) first.focus(); return Object.keys(errors).length ? null : values;
  }
  form.addEventListener("submit", async event => {
    event.preventDefault(); result.textContent = "";
    const values = validate(); if (!values) return;
    if (form.elements.website.value) { result.textContent = "Formuläret kunde inte skickas. Kontakta oss gärna via e-post."; return; }
    if (staticPreview) {
      const subject = encodeURIComponent(`Förfrågan från ${values.name}`);
      const body = encodeURIComponent(`Namn: ${values.name}\nTelefon: ${values.phone}\nE-post: ${values.email}\nTyp av projekt: ${values.project_type}\n\nMeddelande:\n${values.message}`);
      location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      result.textContent = "E-postutkast öppnas i ditt e-postprogram. Skicka det därifrån för att lämna din förfrågan.";
      return;
    }
    const submit = form.querySelector('[type="submit"]'); submit.disabled = true;
    try {
      const csrfResponse = await fetch(data.csrfEndpoint || "./api/csrf.php", { credentials: "same-origin", headers: { Accept: "application/json" } });
      if (!csrfResponse.ok) throw new Error("csrf");
      const csrf = await csrfResponse.json(); if (!csrf.token) throw new Error("csrf");
      const payload = new FormData(form); payload.set("csrf_token", csrf.token);
      const response = await fetch(data.formEndpoint || "./api/contact.php", { method: "POST", body: payload, credentials: "same-origin", headers: { Accept: "application/json" } });
      const answer = await response.json();
      if (!response.ok || !answer.success) throw new Error(answer.message || "Det gick inte att skicka förfrågan.");
      result.textContent = answer.message || "Tack, din förfrågan har skickats."; form.reset();
    } catch (error) {
      result.textContent = `${error.message || "Det gick inte att skicka just nu."} Försök igen eller mejla oss direkt: ${email}.`;
      const link = document.createElement("a"); link.href = `mailto:${email}`; link.textContent = "Skicka e-post"; link.className = "result-email"; result.append(" ", link);
    } finally { submit.disabled = false; }
  });
})();
