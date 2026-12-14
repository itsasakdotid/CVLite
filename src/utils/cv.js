/**
 * Pure CV data helpers, ATS score estimator, and sample template for CVLite.
 */

export function createEmptyCV() {
  return {
    name: '',
    role: '',
    email: '',
    phone: '',
    location: '',
    links: '',
    summary: '',
    education: [],
    experience: [],
    projects: [],
    skills: '',
  };
}

export function createSampleCV() {
  return {
    name: 'Alya Putri Pratama',
    role: 'Mahasiswa Tingkat Akhir Teknik Informatika | Web Developer',
    email: 'alya.pratama@email.com',
    phone: '+62 812-3456-7890',
    location: 'Bandung, Indonesia',
    links: 'github.com/alyapratama | linkedin.com/in/alyapratama',
    summary:
      'Mahasiswa semester 7 Teknik Informatika (IPK 3.78/4.00) yang fokus pada pengembangan aplikasi web modern dan open-source. Berpengalaman membangun proyek frontend responsif serta berkolaborasi dalam tim Agile.',
    education: [
      {
        school: 'Universitas Teknologi Nusantara',
        degree: 'S1 Teknik Informatika (IPK: 3.78 / 4.00)',
        period: '2022 – Sekarang',
        details: 'Mata kuliah relevan: Struktur Data, Basis Data, Rekayasa Perangkat Lunak, Pemrograman Web.',
      },
    ],
    experience: [
      {
        org: 'PT Solusi Digital Nusantara',
        title: 'Frontend Developer Intern',
        period: 'Jun 2025 – Agu 2025',
        bullets:
          'Membangun komponen dashboard analitik responsif yang mempercepat loading halaman hingga 35%.\nBerkolaborasi dengan tim backend dalam integrasi REST API dan penulisan unit test.',
      },
      {
        org: 'Himpunan Mahasiswa Informatika',
        title: 'Kepala Divisi Teknologi & Workshop',
        period: '2023 – 2024',
        bullets:
          'Menyelenggarakan 4 workshop Git & Web Development yang diikuti oleh 200+ mahasiswa baru.\nMengelola website pendaftaran seminar nasional dengan 500+ peserta.',
      },
    ],
    projects: [
      {
        name: 'CiteLite — Generator Daftar Pustaka Otomatis',
        tech: 'JavaScript, CrossRef API, GitHub Pages',
        period: '2026',
        bullets:
          'Membangun aplikasi web open-source untuk generate sitasi APA, IEEE, Chicago, dan BibTeX otomatis dari DOI.\nMenambahkan unit test otomatis dan penyimpanan lokal tanpa backend.',
      },
    ],
    skills: 'JavaScript (ES6+), HTML5, CSS3, React, Node.js, Git & GitHub, SQL, REST API, Figma',
  };
}

/**
 * Split multi-line text into clean bullet points.
 * @param {string} text
 * @returns {string[]}
 */
export function parseBullets(text = '') {
  return String(text)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

/**
 * Normalize skills string into array of clean skill tokens.
 * @param {string} text
 * @returns {string[]}
 */
export function parseSkills(text = '') {
  return String(text)
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Estimate a basic ATS readiness score (0-100).
 * @param {object} cv
 * @returns {number}
 */
export function calculateATSScore(cv = {}) {
  let score = 0;
  if (cv.name?.trim()) score += 15;
  if (cv.email?.trim() && cv.phone?.trim()) score += 15;
  if (cv.summary?.trim().length >= 40) score += 15;
  if (Array.isArray(cv.education) && cv.education.some((e) => e.school?.trim())) score += 15;
  if (Array.isArray(cv.experience) && cv.experience.some((e) => e.org?.trim())) score += 15;
  if (Array.isArray(cv.projects) && cv.projects.some((p) => p.name?.trim())) score += 10;
  if (parseSkills(cv.skills).length >= 3) score += 15;
  return Math.min(100, score);
}
