// Post-build SEO step (runs automatically after `npm run build` via the "postbuild" script).
//
// The Angular app renders everything client-side, so crawlers that do not run JavaScript
// (Bing, ChatGPT, Claude, Perplexity and most AI crawlers) would see an empty <app-root>.
// This script writes the same profile content as plain HTML into the built index.html
// (Angular replaces it on bootstrap) plus JSON-LD, robots.txt, sitemap.xml, llms.txt and
// llms-full.txt. Content comes from src/assets/i18n/en.json, so it always matches the site.
// Facts that are not in the translations live in PROFILE below.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist', 'andresjosehr-portfolio', 'browser');
const indexPath = join(dist, 'index.html');
if (!existsSync(indexPath)) {
  throw new Error(`seo-build: ${indexPath} not found; run the Angular build first.`);
}

const SITE = 'https://iheb.tunivance.com';
const INDEXNOW_KEY = 'e9fe7296552fa10685e9e65a5920670c';
const today = new Date().toISOString().slice(0, 10);

const PROFILE = {
  name: 'Iheb El Ech',
  givenName: 'Iheb',
  familyName: 'El Ech',
  alternateName: ['Iheb Elech', 'Iheb El-Ech', 'ElEchIheb'],
  jobTitle: 'Full-Stack, AI & DevSecOps Engineer',
  headline: 'Full-Stack, AI & DevSecOps Engineer · Co-founder of Tunivance',
  summary:
    'Iheb El Ech is a full-stack, AI and DevSecOps engineer from Tunisia. He co-founded Tunivance, ' +
    'a Tunisian company building web, mobile, AI, cloud and security solutions, and builds the digital ' +
    'platform of Smash & Crunch, a halal smash-burger restaurant in San Francisco. He holds a professional ' +
    "master's in Intelligent Web Applications (highest distinction) from the Higher Institute of Computer " +
    'Science of Kef.',
  image: `${SITE}/assets/images/me6.png`,
  locality: 'Ben Arous',
  region: 'Ben Arous Governorate',
  country: 'TN',
  countryName: 'Tunisia',
  languages: ['Arabic', 'French', 'English'],
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/iheb-el-ech/' },
    { label: 'GitHub', url: 'https://github.com/ElEchIheb' },
    { label: 'Tunivance', url: 'https://tunivance.com/en/about' },
  ],
  resumes: [
    { label: 'Resume (English, PDF)', url: `${SITE}/assets/cv/Iheb_El_Ech_CV_EN.pdf` },
    { label: 'CV (français, PDF)', url: `${SITE}/assets/cv/Iheb_El_Ech_CV_FR.pdf` },
  ],
  school: {
    name: 'Higher Institute of Computer Science of Kef',
    alternateName: ["Institut Supérieur d'Informatique du Kef", 'ISI Kef'],
  },
  credentials: [
    "Professional Master's in Intelligent Web Applications (mention Très Bien), ISI Kef, 2026",
    "Bachelor's in Computer Science: Software Engineering & Information Systems, ISI Kef, 2024",
  ],
  tunivance: {
    name: 'Tunivance',
    url: 'https://tunivance.com',
    description: 'Tunisian company for web apps, mobile apps, desktop software, AI, DevOps & cloud, cybersecurity and branding.',
    linkedin: 'https://www.linkedin.com/company/tunivance/',
    cofounder: { name: 'Wajih Hassyaoui', url: 'https://www.linkedin.com/in/wajih-hassyaoui/' },
  },
  employers: [{ name: 'Smash & Crunch', url: 'https://smashndcrunch.com' }],
  contactUrl: 'https://www.linkedin.com/in/iheb-el-ech/',
};

// ---------- helpers ----------
const en = JSON.parse(readFileSync(join(root, 'src', 'assets', 'i18n', 'en.json'), 'utf8'));

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (s) => decode(String(s).replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const h = (s) => esc(text(s));

const jobs = en['Experience.Jobs'];
const work = jobs.filter((j) => j.Kind === 'work');
const edu = jobs.filter((j) => j.Kind === 'edu');
const projects = en['FeatureProjects.Projects'];
const skills = en['OtherProjects.Projects'];
const certs = en['Certifications.Items'];
const award = en['Certifications.Award'];
const about = en['AboutMe.Paragraphs'];
const allSkills = [...new Set(skills.flatMap((s) => s.Technologies))];

// ---------- 1. static HTML profile inside <app-root> ----------
const entry = (j) => `
      <li>
        <h3>${h(j.Title)}</h3>
        <p class="seo-meta">${h(j.Organization)} · <time>${h(j.Date)}</time></p>
        <ul>${j.Description.map((d) => `<li>${h(d)}</li>`).join('')}</ul>
      </li>`;

const staticProfile = `
<style>
  .seo-profile{background:#0a192f;color:#a8b2d1;font:17px/1.6 Calibre,"Inter","San Francisco","SF Pro Text",-apple-system,system-ui,sans-serif;padding:72px 24px;min-height:100vh}
  .seo-profile>*{max-width:860px;margin-left:auto;margin-right:auto}
  .seo-profile h1{color:#ccd6f6;font-size:clamp(40px,7vw,72px);line-height:1.1;margin:0 auto 8px}
  .seo-profile h2{color:#ccd6f6;font-size:26px;margin:56px auto 16px;border-bottom:1px solid #233554;padding-bottom:8px}
  .seo-profile h3{color:#ccd6f6;font-size:20px;margin:0 0 4px}
  .seo-profile a{color:#64ffda}
  .seo-profile ol,.seo-profile>section>ul{list-style:none;padding:0}
  .seo-profile ol>li,.seo-profile article{margin:0 0 28px}
  .seo-profile .seo-lead{color:#64ffda;font-family:"SF Mono",Menlo,monospace;font-size:15px}
  .seo-profile .seo-role{color:#8892b0;font-size:clamp(22px,4vw,34px);margin:0 auto 20px}
  .seo-profile .seo-meta{color:#64ffda;font-family:"SF Mono",Menlo,monospace;font-size:13px;margin:0 0 8px}
  .seo-profile nav a{margin-right:18px;display:inline-block}
</style>
<main class="seo-profile" id="profile">
  <header>
    <p class="seo-lead">${h(en['Banner.Pretitle'])}</p>
    <h1>${esc(PROFILE.name)}</h1>
    <p class="seo-role">${esc(PROFILE.jobTitle)} · Co-founder of <a href="${PROFILE.tunivance.url}">Tunivance</a></p>
    <p>${h(en['Banner.Description'])}</p>
    <nav aria-label="Profiles">
      ${PROFILE.links.map((l) => `<a href="${l.url}" rel="me noopener">${esc(l.label)}</a>`).join('\n      ')}
      ${PROFILE.resumes.map((r) => `<a href="${r.url}">${esc(r.label)}</a>`).join('\n      ')}
    </nav>
  </header>
  <section id="about-text">
    <h2>${h(en['AboutMe.Title'])}</h2>
    ${about.map((p) => `<p>${h(p)}</p>`).join('\n    ')}
  </section>
  <section id="experience-text">
    <h2>${h(en['Experience.TabExperience'])}</h2>
    <ol>${work.map(entry).join('')}
    </ol>
  </section>
  <section id="education-text">
    <h2>${h(en['Experience.TabEducation'])}</h2>
    <ol>${edu.map(entry).join('')}
    </ol>
  </section>
  <section id="projects-text">
    <h2>${h(en['FeatureProjects.Title'])}</h2>
    ${projects.map((p) => `<article>
      <h3>${h(p.Title)}</h3>
      <p class="seo-meta">${h(p.Eyebrow)} · ${p.Technologies.map(h).join(', ')}</p>
      <p>${h(p.Description)}</p>
      ${p.ghLinks.length ? `<p>${p.ghLinks.map((l) => `<a href="${esc(l.url)}">${h(l.label)}</a>`).join(' · ')}</p>` : ''}
    </article>`).join('\n    ')}
  </section>
  <section id="skills-text">
    <h2>${h(en['OtherProjects.Title'])}</h2>
    <ul>${skills.map((s) => `<li><strong>${h(s.Category)}:</strong> ${s.Technologies.map(h).join(', ')}</li>`).join('')}</ul>
  </section>
  <section id="certifications-text">
    <h2>${h(en['Certifications.Title'])}</h2>
    <ul><li><strong>${h(award)}</strong></li>${certs.map((c) => `<li>${h(c.Name)} (${h(c.Issuer)})</li>`).join('')}</ul>
  </section>
  <section id="contact-text">
    <h2>${h(en['Contact.Title'])}</h2>
    <p>${h(en['Contact.Content'])} <a href="${PROFILE.contactUrl}">Message me on LinkedIn</a>.</p>
    <p>Based in ${esc(PROFILE.locality)}, ${esc(PROFILE.countryName)}.</p>
  </section>
</main>`;

// ---------- 2. JSON-LD ----------
const personId = `${SITE}/#person`;
const tunivanceId = 'https://tunivance.com/#organization';
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': `${SITE}/#profilepage`,
      url: `${SITE}/`,
      name: `${PROFILE.name} – ${PROFILE.jobTitle}`,
      description: PROFILE.summary,
      inLanguage: ['en', 'fr'],
      dateModified: today,
      mainEntity: { '@id': personId },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/assets/images/iheb-el-ech-og.jpg`, width: 1200, height: 630 },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: PROFILE.name,
      givenName: PROFILE.givenName,
      familyName: PROFILE.familyName,
      alternateName: PROFILE.alternateName,
      jobTitle: PROFILE.jobTitle,
      description: PROFILE.summary,
      url: `${SITE}/`,
      image: { '@type': 'ImageObject', url: PROFILE.image, caption: PROFILE.name },
      address: { '@type': 'PostalAddress', addressLocality: PROFILE.locality, addressRegion: PROFILE.region, addressCountry: PROFILE.country },
      nationality: { '@type': 'Country', name: PROFILE.countryName },
      knowsLanguage: PROFILE.languages,
      worksFor: [
        { '@id': tunivanceId },
        ...PROFILE.employers.map((e) => ({ '@type': 'Organization', name: e.name, url: e.url })),
      ],
      alumniOf: { '@type': 'CollegeOrUniversity', name: PROFILE.school.name, alternateName: PROFILE.school.alternateName },
      hasCredential: PROFILE.credentials.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c, credentialCategory: 'degree' })),
      award: [text(award)],
      hasOccupation: {
        '@type': 'Occupation',
        name: PROFILE.jobTitle,
        occupationLocation: { '@type': 'Country', name: PROFILE.countryName },
        skills: allSkills.join(', '),
      },
      knowsAbout: ['Full-stack web development', 'Artificial intelligence', 'Natural language processing', 'Multi-agent AI systems', 'DevSecOps', 'CI/CD', 'Cloud', ...allSkills],
      sameAs: PROFILE.links.filter((l) => !l.url.includes('tunivance.com')).map((l) => l.url),
      subjectOf: projects.map((p) => ({
        '@type': 'CreativeWork',
        name: text(p.Title),
        description: text(p.Description),
        keywords: p.Technologies.join(', '),
        ...(p.ghLinks[0] ? { url: p.ghLinks[0].url } : {}),
      })),
    },
    {
      '@type': 'Organization',
      '@id': tunivanceId,
      name: PROFILE.tunivance.name,
      url: PROFILE.tunivance.url,
      description: PROFILE.tunivance.description,
      sameAs: [PROFILE.tunivance.linkedin],
      founder: [{ '@id': personId }, { '@type': 'Person', name: PROFILE.tunivance.cofounder.name, sameAs: PROFILE.tunivance.cofounder.url }],
      address: { '@type': 'PostalAddress', addressCountry: PROFILE.country },
    },
  ],
};
const jsonLdTag = `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`;

// ---------- 3. write index.html ----------
let html = readFileSync(indexPath, 'utf8');
const swap = (marker, value) => {
  if (!html.includes(marker)) throw new Error(`seo-build: marker ${marker} missing from built index.html`);
  html = html.replace(marker, () => value);
};
swap('<!-- seo:structured-data -->', jsonLdTag);
swap('<!-- seo:static-profile -->', staticProfile);
writeFileSync(indexPath, html);

// ---------- 4. robots.txt ----------
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot',
  'meta-externalagent', 'MistralAI-User', 'CCBot', 'YouBot', 'Amazonbot'];
writeFileSync(join(dist, 'robots.txt'), [
  '# Everyone, including search engines and AI assistants, is welcome to read and cite this profile.',
  'User-agent: *',
  'Allow: /',
  '',
  ...aiBots.map((b) => `User-agent: ${b}`),
  'Allow: /',
  '',
  `Sitemap: ${SITE}/sitemap.xml`,
  '',
].join('\n'));

// ---------- 5. sitemap.xml ----------
const urls = [
  { loc: `${SITE}/`, priority: '1.0', image: true },
  ...PROFILE.resumes.map((r) => ({ loc: r.url, priority: '0.6' })),
  { loc: `${SITE}/llms.txt`, priority: '0.3' },
];
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${u.priority}</priority>${u.image ? `
    <image:image><image:loc>${PROFILE.image}</image:loc></image:image>
    <image:image><image:loc>${SITE}/assets/images/iheb-el-ech-og.jpg</image:loc></image:image>` : ''}
  </url>`).join('\n')}
</urlset>
`);

// ---------- 6. llms.txt and llms-full.txt (https://llmstxt.org) ----------
const md = (j) => `### ${text(j.Title)}\n${text(j.Organization)} · ${text(j.Date)}\n${j.Description.map((d) => `- ${text(d)}`).join('\n')}`;
const linksMd = [...PROFILE.links, ...PROFILE.resumes].map((l) => `- [${l.label}](${l.url})`).join('\n');

writeFileSync(join(dist, 'llms.txt'), `# ${PROFILE.name}

> ${PROFILE.summary}

${PROFILE.name} (also written ${PROFILE.alternateName.slice(0, 2).join(', ')}) is based in ${PROFILE.locality}, ${PROFILE.countryName}. Current roles: co-founder of Tunivance (full-stack & AI engineer) and full-stack developer for Smash & Crunch (San Francisco). Contact: via LinkedIn (${PROFILE.contactUrl}).

## Profile

- [Portfolio](${SITE}/): experience, education, projects, skills and certifications
- [Full profile as plain text](${SITE}/llms-full.txt)
${linksMd}

## Projects

${projects.map((p) => `- ${p.ghLinks[0] ? `[${text(p.Title)}](${p.ghLinks[0].url})` : text(p.Title)}: ${text(p.Eyebrow)}. ${p.Technologies.join(', ')}.`).join('\n')}

## Optional

- [Tunivance](https://tunivance.com/en): the company ${PROFILE.name} co-founded
- [Smash & Crunch](https://smashndcrunch.com): restaurant whose website and ordering platform he builds
`);

writeFileSync(join(dist, 'llms-full.txt'), `# ${PROFILE.name} – ${PROFILE.headline}

> ${PROFILE.summary}

- Location: ${PROFILE.locality}, ${PROFILE.countryName}
- Languages: ${PROFILE.languages.join(', ')}
- Website: ${SITE}/
${linksMd}

## About

${about.map(text).join('\n\n')}

## Experience

${work.map(md).join('\n\n')}

## Education

${edu.map(md).join('\n\n')}

## Selected projects

${projects.map((p) => `### ${text(p.Title)}\n${text(p.Eyebrow)} · ${p.Technologies.join(', ')}\n\n${text(p.Description)}${p.ghLinks.length ? `\n\n${p.ghLinks.map((l) => `- ${text(l.label)}: ${l.url}`).join('\n')}` : ''}`).join('\n\n')}

## Skills

${skills.map((s) => `- ${text(s.Category)}: ${s.Technologies.join(', ')}`).join('\n')}

## Certifications & recognition

- ${text(award)}
${certs.map((c) => `- ${text(c.Name)} (${text(c.Issuer)})`).join('\n')}

Last updated: ${today}
`);

// ---------- 7. IndexNow key (Bing, Yandex, Seznam, Naver) ----------
writeFileSync(join(dist, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);

console.log(`seo-build: profile, JSON-LD, robots.txt, sitemap.xml, llms.txt, llms-full.txt written to ${dist}`);
