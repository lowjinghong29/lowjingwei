// ============================================================
//  POPULATE — inject real content into the DOM from content.js
// ============================================================
import {
  identity,
  about,
  capabilities,
  experience,
  education,
  contact,
  nav,
} from '../data/content.js';

const $ = (s, r = document) => r.querySelector(s);

export function populate() {
  // ---- NAV ----
  const navEl = $('[data-nav]');
  navEl.innerHTML = nav
    .map(
      (n) =>
        `<a class="hud__link" href="#${n.id}" data-navlink="${n.id}"><sup>${n.n}</sup>${n.label}</a>`
    )
    .join('');

  // ---- HUD status / coords ----
  $('[data-coords]').textContent = identity.coordinates.toUpperCase();
  $('[data-status]').textContent = identity.status;

  // ---- ABOUT ----
  $('[data-split-lines]').textContent = about.lead;
  $('[data-about-body]').innerHTML = about.body
    .map((p) => `<p>${p}</p>`)
    .join('');
  $('[data-trajectory]').textContent = about.trajectory.text;

  // ---- CAPABILITIES ----
  $('[data-capabilities]').innerHTML = capabilities
    .map(
      (c) => `
      <article class="sys-card" data-reveal data-magnetic-soft>
        <span class="sys-card__id">SYS_${c.id}</span>
        <h3 class="sys-card__title">${c.title}</h3>
        <p class="sys-card__desc">${c.desc}</p>
        <div class="sys-card__tags">${c.tags
          .map((t) => `<span>${t}</span>`)
          .join('')}</div>
      </article>`
    )
    .join('');

  // ---- EXPERIENCE ----
  $('[data-experience]').innerHTML = experience
    .map(
      (e) => `
      <article class="flog" data-reveal>
        <div class="flog__col">
          <div class="flog__period">${e.period}</div>
          <div class="flog__status"><i></i>${e.status}</div>
        </div>
        <div>
          <h3 class="flog__role">${e.role}</h3>
          <div class="flog__org">${e.org}</div>
          <ul class="flog__points">
            ${e.points.map((p) => `<li>${p}</li>`).join('')}
          </ul>
        </div>
      </article>`
    )
    .join('');

  // ---- EDUCATION ----
  $('[data-education]').innerHTML = education
    .map(
      (ed) => `
      <article class="cred" data-reveal>
        <div class="cred__period">${ed.period}</div>
        <div>
          <h3 class="cred__title">${ed.title}</h3>
          <div class="cred__org">${ed.org}</div>
        </div>
        <div class="cred__metrics">
          ${ed.metrics
            .map(
              (m) =>
                `<div class="cred__metric"><span class="k">${m.k}</span><span class="v">${m.v}</span></div>`
            )
            .join('')}
        </div>
      </article>`
    )
    .join('');

  // ---- CONTACT ----
  $('[data-contact-line]').textContent = contact.line;
  const mail = $('[data-contact-mail]');
  mail.textContent = contact.email;
  mail.href = `mailto:${contact.email}`;
  $('[data-contact-meta]').innerHTML = [
    `<span><b>TEL</b> ${contact.phone}</span>`,
    `<span><b>LOC</b> ${contact.location}</span>`,
    `<span><b>LANG</b> ${contact.languages.join(' / ')}</span>`,
  ].join('');

  // ---- FOOTER ----
  $('[data-year]').textContent = new Date().getFullYear();
}
