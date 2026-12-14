import {
  createSampleCV,
  createEmptyCV,
  parseBullets,
  parseSkills,
  calculateATSScore,
} from './utils/cv.js';

const STORAGE_KEY = 'cvlite_data_v1';

function loadCV() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleCV();
    return { ...createEmptyCV(), ...JSON.parse(raw) };
  } catch {
    return createSampleCV();
  }
}

let cv = loadCV();

const els = {
  score: document.getElementById('ats-score'),
  sheet: document.getElementById('cv-sheet'),
  eduEditor: document.getElementById('edu-editor'),
  expEditor: document.getElementById('exp-editor'),
  projEditor: document.getElementById('proj-editor'),
  toast: document.getElementById('toast'),
  fields: {
    name: document.getElementById('f-name'),
    role: document.getElementById('f-role'),
    email: document.getElementById('f-email'),
    phone: document.getElementById('f-phone'),
    location: document.getElementById('f-location'),
    links: document.getElementById('f-links'),
    summary: document.getElementById('f-summary'),
    skills: document.getElementById('f-skills'),
  },
};

function esc(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.add('hidden'), 2200);
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
  renderPreview();
}

function syncStaticFields() {
  Object.entries(els.fields).forEach(([key, input]) => {
    input.value = cv[key] || '';
  });
}

function renderRepeaters() {
  els.eduEditor.innerHTML = cv.education
    .map(
      (item, i) => `
      <div class="rep-card">
        <div class="rep-card-head">
          <span>Pendidikan #${i + 1}</span>
          <button type="button" class="btn-danger" data-remove="education" data-idx="${i}">Hapus</button>
        </div>
        <div class="grid-2">
          <label>Universitas / Sekolah <input class="input" data-list="education" data-idx="${i}" data-field="school" value="${esc(item.school)}" /></label>
          <label>Periode <input class="input" data-list="education" data-idx="${i}" data-field="period" value="${esc(item.period)}" /></label>
          <label>Jurusan &amp; IPK <input class="input" data-list="education" data-idx="${i}" data-field="degree" value="${esc(item.degree)}" /></label>
          <label>Keterangan <input class="input" data-list="education" data-idx="${i}" data-field="details" value="${esc(item.details)}" /></label>
        </div>
      </div>`
    )
    .join('');

  els.expEditor.innerHTML = cv.experience
    .map(
      (item, i) => `
      <div class="rep-card">
        <div class="rep-card-head">
          <span>Pengalaman #${i + 1}</span>
          <button type="button" class="btn-danger" data-remove="experience" data-idx="${i}">Hapus</button>
        </div>
        <div class="grid-2">
          <label>Posisi / Jabatan <input class="input" data-list="experience" data-idx="${i}" data-field="title" value="${esc(item.title)}" /></label>
          <label>Periode <input class="input" data-list="experience" data-idx="${i}" data-field="period" value="${esc(item.period)}" /></label>
        </div>
        <label class="mt">Perusahaan / Organisasi <input class="input" data-list="experience" data-idx="${i}" data-field="org" value="${esc(item.org)}" /></label>
        <label class="mt">Pencapaian (1 baris = 1 poin) <textarea class="input" rows="3" data-list="experience" data-idx="${i}" data-field="bullets">${esc(item.bullets)}</textarea></label>
      </div>`
    )
    .join('');

  els.projEditor.innerHTML = cv.projects
    .map(
      (item, i) => `
      <div class="rep-card">
        <div class="rep-card-head">
          <span>Proyek #${i + 1}</span>
          <button type="button" class="btn-danger" data-remove="projects" data-idx="${i}">Hapus</button>
        </div>
        <div class="grid-2">
          <label>Nama Proyek <input class="input" data-list="projects" data-idx="${i}" data-field="name" value="${esc(item.name)}" /></label>
          <label>Tahun <input class="input" data-list="projects" data-idx="${i}" data-field="period" value="${esc(item.period)}" /></label>
        </div>
        <label class="mt">Teknologi <input class="input" data-list="projects" data-idx="${i}" data-field="tech" value="${esc(item.tech)}" /></label>
        <label class="mt">Deskripsi (1 baris = 1 poin) <textarea class="input" rows="2" data-list="projects" data-idx="${i}" data-field="bullets">${esc(item.bullets)}</textarea></label>
      </div>`
    )
    .join('');
}

function renderPreview() {
  const score = calculateATSScore(cv);
  els.score.textContent = `Skor ATS: ${score}%`;

  const contactLine = [cv.location, cv.phone, cv.email, cv.links].filter(Boolean).map(esc).join(' • ');
  const skills = parseSkills(cv.skills);

  els.sheet.innerHTML = `
    <header class="cv-header">
      <h1 class="cv-name">${esc(cv.name || 'NAMA LENGKAP')}</h1>
      ${cv.role ? `<div class="cv-role">${esc(cv.role)}</div>` : ''}
      <div class="cv-contact">${contactLine || 'email@contoh.com • +62 8xx-xxxx-xxxx'}</div>
    </header>

    ${cv.summary ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Ringkasan</h2>
        <p style="margin:0">${esc(cv.summary)}</p>
      </section>` : ''}

    ${cv.education.length ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Pendidikan</h2>
        ${cv.education.map((e) => `
          <div class="cv-item">
            <div class="cv-item-row"><span>${esc(e.school)}</span><span>${esc(e.period)}</span></div>
            <div class="cv-item-sub"><span>${esc(e.degree)}</span></div>
            ${e.details ? `<div style="margin-top:2px">${esc(e.details)}</div>` : ''}
          </div>`).join('')}
      </section>` : ''}

    ${cv.experience.length ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Pengalaman</h2>
        ${cv.experience.map((e) => {
          const bullets = parseBullets(e.bullets);
          return `
            <div class="cv-item">
              <div class="cv-item-row"><span>${esc(e.title)}</span><span>${esc(e.period)}</span></div>
              <div class="cv-item-sub"><span>${esc(e.org)}</span></div>
              ${bullets.length ? `<ul class="cv-bullets">${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            </div>`;
        }).join('')}
      </section>` : ''}

    ${cv.projects.length ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Proyek</h2>
        ${cv.projects.map((p) => {
          const bullets = parseBullets(p.bullets);
          return `
            <div class="cv-item">
              <div class="cv-item-row"><span>${esc(p.name)}</span><span>${esc(p.period)}</span></div>
              ${p.tech ? `<div class="cv-item-sub"><span>${esc(p.tech)}</span></div>` : ''}
              ${bullets.length ? `<ul class="cv-bullets">${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            </div>`;
        }).join('')}
      </section>` : ''}

    ${skills.length ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Keahlian</h2>
        <p style="margin:0">${skills.map(esc).join(' • ')}</p>
      </section>` : ''}
  `;
}

// Event listeners
Object.entries(els.fields).forEach(([key, input]) => {
  input.addEventListener('input', () => {
    cv[key] = input.value;
    persist();
  });
});

document.querySelector('.editor').addEventListener('input', (e) => {
  const { list, idx, field } = e.target.dataset;
  if (!list || idx === undefined || !field) return;
  cv[list][Number(idx)][field] = e.target.value;
  persist();
});

document.querySelector('.editor').addEventListener('click', (e) => {
  const { remove, idx } = e.target.dataset;
  if (!remove || idx === undefined) return;
  cv[remove].splice(Number(idx), 1);
  renderRepeaters();
  persist();
});

document.getElementById('add-edu-btn').addEventListener('click', () => {
  cv.education.push({ school: '', degree: '', period: '', details: '' });
  renderRepeaters();
  persist();
});

document.getElementById('add-exp-btn').addEventListener('click', () => {
  cv.experience.push({ org: '', title: '', period: '', bullets: '' });
  renderRepeaters();
  persist();
});

document.getElementById('add-proj-btn').addEventListener('click', () => {
  cv.projects.push({ name: '', tech: '', period: '', bullets: '' });
  renderRepeaters();
  persist();
});

document.getElementById('load-sample-btn').addEventListener('click', () => {
  cv = createSampleCV();
  syncStaticFields();
  renderRepeaters();
  persist();
  showToast('Contoh CV dimuat!');
});

document.getElementById('print-btn').addEventListener('click', () => window.print());

document.getElementById('export-json-btn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cvlite-backup.json';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('Backup JSON diunduh!');
});

document.getElementById('import-json-input').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    cv = { ...createEmptyCV(), ...parsed };
    syncStaticFields();
    renderRepeaters();
    persist();
    showToast('Data CV berhasil di-import!');
  } catch {
    showToast('File JSON tidak valid.');
  } finally {
    e.target.value = '';
  }
});

syncStaticFields();
renderRepeaters();
renderPreview();
