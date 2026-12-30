// Genera index.html (inglés) y es/index.html (español). Uso: node build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const URL = 'https://lab.ggermo.dev/localskills/';
const REPO = 'https://github.com/guillermo259/localSkills';
const file = (p) => `${REPO}/blob/main/${p}`;

// Los pasos resumen lo que dice cada archivo.
const DEMO = [
  { id: 'commit', path: 'GITHUB/commit-format.md',
    en: ['Gives every commit message the same shape.', 'Review GITHUB/commit-format.md and write the commit for the current changes.',
      ['Read the changed files', 'Choose the type and scope', 'Write a short description in Spanish, 50 characters at most', 'Suggest separate commits for unrelated changes']],
    es: ['Da la misma forma a todos los mensajes de commit.', 'Revisa GITHUB/commit-format.md y genera el commit para los cambios actuales.',
      ['Lee los archivos modificados', 'Elige el tipo y el alcance', 'Escribe una descripción corta en español, de 50 caracteres como máximo', 'Sugiere commits separados si los cambios no tienen relación']] },
  { id: 'seo', path: 'SEO/seo-auditor.md',
    en: ['Audits the on-page SEO of a landing page.', 'Review SEO/seo-auditor.md and analyze my landing page.',
      ['Classify the keywords', 'Check the search intent', 'List strengths and weaknesses', 'Review E-E-A-T and Google ranking factors', 'Deliver a prioritized action plan']],
    es: ['Audita el SEO on-page de una landing.', 'Revisa SEO/seo-auditor.md y analiza mi landing actual.',
      ['Clasifica las palabras clave', 'Comprueba la intención de búsqueda', 'Señala fortalezas y debilidades', 'Revisa E-E-A-T y los factores de posicionamiento de Google', 'Entrega un plan de acción priorizado']] },
  { id: 'security', path: 'GITHUB/security-precommit.md',
    en: ['Generates a pre-commit script that looks for security problems.', 'Review GITHUB/security-precommit.md and create the hook for this project.',
      ['Search for exposed secrets', 'Look for sensitive files', 'Audit vulnerable dependencies', 'Flag insecure settings', 'Check that .gitignore covers sensitive files']],
    es: ['Genera un script de pre-commit que busca problemas de seguridad.', 'Revisa GITHUB/security-precommit.md y crea el hook para este proyecto.',
      ['Busca secretos expuestos', 'Detecta archivos sensibles', 'Audita dependencias vulnerables', 'Señala configuraciones inseguras', 'Comprueba que .gitignore cubra los archivos sensibles']] },
  { id: 'web', path: 'auditoria-web/SKILL.md',
    en: ['Reviews security, unused code and performance in web projects.', 'Review auditoria-web/SKILL.md and audit this project.',
      ['Identify the project root and local changes', 'Run the inventory script', 'Check the findings against the real files', 'Order them by impact', 'Report without changing the app unless you ask']],
    es: ['Revisa seguridad, código sin uso y rendimiento en proyectos web.', 'Revisa auditoria-web/SKILL.md y audita este proyecto.',
      ['Identifica la raíz del proyecto y los cambios locales', 'Ejecuta el script de inventario', 'Contrasta los resultados con los archivos reales', 'Los ordena por impacto', 'Informa sin modificar la app, salvo que lo pidas']] },
];

const CATALOG = [
  [['Git and releases', 'Git y versiones'], [
    ['GITHUB/commit-format.md', 'Consistent commit messages.', 'Mensajes de commit consistentes.'],
    ['GITHUB/readme-generator.md', 'Asks about your project, then writes its README.', 'Pregunta por tu proyecto y escribe su README.'],
    ['GITHUB/release-version.md', 'The release steps of the Taskiando app. Adapt it to yours.', 'Los pasos de lanzamiento de la app Taskiando. Adáptalo a la tuya.'],
    ['GITHUB/security-precommit.md', 'A security check before each commit.', 'Una revisión de seguridad antes de cada commit.']]],
  [['Audits', 'Auditorías'], [
    ['SEO/seo-auditor.md', 'On-page SEO of a landing page.', 'SEO on-page de una landing.'],
    ['auditoria-web/SKILL.md', 'Security, unused code and performance of web projects.', 'Seguridad, código sin uso y rendimiento de proyectos web.'],
    ['auditor-frontend/SKILL.md', 'Front-end review against Apple’s Human Interface Guidelines.', 'Revisión front-end según las Human Interface Guidelines de Apple.'],
    ['design-system-auditor/skill.md', 'Hardcoded values and drift from your design tokens.', 'Valores fijos y desviaciones de tus tokens de diseño.']]],
  [['Design and architecture', 'Diseño y arquitectura'], [
    ['atomic-design-ui/skill.md', 'Reorganizes a UI with Atomic Design.', 'Reorganiza una interfaz con Atomic Design.'],
    ['brand-ui-system/skill.md', 'Components and tokens for React, Astro and Next.js.', 'Componentes y tokens para React, Astro y Next.js.'],
    ['software-architect/skill.md', 'Studies a project before recommending an architecture.', 'Estudia un proyecto antes de recomendar una arquitectura.']]],
  [['New skills', 'Skills nuevas'], [
    ['skill-generator/SKILL.md', 'Turns the current conversation into a reusable skill.', 'Convierte la conversación actual en una skill reutilizable.']]],
];
const TOTAL = CATALOG.reduce((n, [, l]) => n + l.length, 0);

const T = {
  en: { i: 0, path: '', other: ['es/', 'es', 'Español'], skip: 'Skip to content',
    title: 'localSkills: step-by-step skills for AI agents', desc: `${TOTAL} open source Markdown skills that tell an AI agent how to do a task step by step: commits, SEO, security, design and more.`,
    h1: 'Your agent won’t have to guess the steps.',
    lead: 'localSkills is a set of Markdown instructions Guillermo uses every day. Hand one to your AI agent and it follows the whole process. The skills are written in Spanish.',
    demo: 'Demo', pick: 'Choose a skill', run: 'Run the steps', again: 'Start over', done: 'All steps checked.', reset: 'Steps cleared.',
    illus: 'Illustration of the order of work. Nothing runs on this page.', read: 'Read the full skill',
    catalogH: `${TOTAL} skills, one file each`, catalogP: 'Each one opens on GitHub. Read it before you hand it to your agent.',
    howH: 'Three steps to use one', howP: 'You need an agent that accepts Markdown instructions, such as Kiro, Claude, ChatGPT or Cursor.',
    how: [['Clone the repository', 'Or download only the file you need.', 'git clone https://github.com/guillermo259/localSkills.git'],
      ['Copy it into your project', 'Keep the folder of the skill together if it has scripts or references.', 'cp -r localSkills/auditoria-web your-project/'],
      ['Point your agent to it', 'Name the file and say what you want.', 'Review SEO/seo-auditor.md and analyze my landing page.']],
    copy: 'Copy', ok: 'Copied', fail: 'Select it', github: 'View on GitHub', license: 'MIT license', back: 'More projects at ./lab', lab: '/', author: 'By Guillermo Hernández' },
  es: { i: 1, path: 'es/', other: ['../', 'en', 'English'], skip: 'Saltar al contenido',
    title: 'localSkills: skills paso a paso para agentes de IA', desc: `${TOTAL} skills libres en Markdown que le dicen a un agente de IA cómo hacer una tarea paso a paso: commits, SEO, seguridad, diseño y más.`,
    h1: 'Que tu agente no tenga que adivinar los pasos.',
    lead: 'localSkills es un conjunto de instrucciones en Markdown que Guillermo usa a diario. Pásale una a tu agente de IA y seguirá el proceso completo.',
    demo: 'Demostración', pick: 'Elige una skill', run: 'Recorrer los pasos', again: 'Volver a empezar', done: 'Todos los pasos marcados.', reset: 'Pasos desmarcados.',
    illus: 'Ilustración del orden de trabajo. En esta página no se ejecuta nada.', read: 'Leer la skill completa',
    catalogH: `${TOTAL} skills, un archivo cada una`, catalogP: 'Cada una se abre en GitHub. Léela antes de pasársela a tu agente.',
    howH: 'Tres pasos para usarla', howP: 'Necesitas un agente que acepte instrucciones en Markdown, como Kiro, Claude, ChatGPT o Cursor.',
    how: [['Clona el repositorio', 'O descarga solo el archivo que necesites.', 'git clone https://github.com/guillermo259/localSkills.git'],
      ['Cópiala en tu proyecto', 'Mantén junta la carpeta de la skill si trae scripts o referencias.', 'cp -r localSkills/auditoria-web tu-proyecto/'],
      ['Señálasela a tu agente', 'Nombra el archivo y di qué quieres.', 'Revisa SEO/seo-auditor.md y analiza mi landing actual.']],
    copy: 'Copiar', ok: 'Copiado', fail: 'Selecciónalo', github: 'Ver en GitHub', license: 'Licencia MIT', back: 'Más proyectos en ./lab', lab: '/es/', author: 'De Guillermo Hernández' },
};

function page(lang, t) {
  const a = t.path ? '../' : '';
  const ld = { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'localSkills', description: t.desc, url: URL + t.path, inLanguage: lang,
    codeRepository: REPO, programmingLanguage: 'Markdown', license: 'https://opensource.org/license/mit', author: { '@type': 'Person', name: 'Guillermo Hernández', url: 'https://ggermo.dev/' } };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.desc}">
<link rel="canonical" href="${URL}${t.path}">
<link rel="alternate" hreflang="en" href="${URL}">
<link rel="alternate" hreflang="es" href="${URL}es/">
<link rel="alternate" hreflang="x-default" href="${URL}">
<meta name="theme-color" content="#2450c8">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL}${t.path}">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.desc}">
<meta property="og:image" content="${URL}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="preload" href="${a}assets/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a}style.css">
<script src="${a}app.js" defer></script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header><div class="wrap">
  <a class="brand" href="./">localSkills</a>
  <a class="opt" href="#skills">Skills</a>
  <a href="${t.other[0]}" hreflang="${t.other[1]}" lang="${t.other[1]}">${t.other[2]}</a>
  <a href="${REPO}">GitHub</a>
</div></header>
<main id="main" tabindex="-1">
<div class="blue"><div class="wrap hero">
  <h1>${t.h1}</h1>
  <p class="lead">${t.lead}</p>
  <div class="demo" role="group" aria-label="${t.demo}">
    <div class="picker" role="group" aria-label="${t.pick}">
${DEMO.map((s, n) => `      <button type="button" data-skill="${s.id}" aria-pressed="${n === 0}" disabled>${s.path.split('/')[1] === 'SKILL.md' ? s.path.split('/')[0] : s.path.split('/')[1]}</button>`).join('\n')}
    </div>
    <div>
${DEMO.map((s, n) => { const [about, prompt, steps] = s[lang]; return `      <div class="sheet" id="${s.id}"${n ? ' hidden' : ''}>
        <h2>${s.path}</h2><p>${about}</p>
        <div class="prompt"><code>${prompt}</code><button type="button" class="btn run" data-run="${t.run}" data-again="${t.again}" disabled>${t.run}</button></div>
        <ol class="steps">${steps.map((x, i) => `<li style="--i:${i}"><span class="box" aria-hidden="true"></span>${x}</li>`).join('')}</ol>
        <a href="${file(s.path)}">${t.read}</a>
      </div>`; }).join('\n')}
      <p style="margin-top:var(--s3);font-size:.875rem">${t.illus}</p>
    </div>
    <p role="status" class="sr" data-done="${t.done}" data-reset="${t.reset}"></p>
  </div>
</div></div>
<section id="skills"><div class="wrap">
  <h2 class="h">${t.catalogH}</h2><p>${t.catalogP}</p>
${CATALOG.map(([g, list]) => `  <div class="group"><h3>${g[t.i]}</h3><ul>
${list.map(([p, en, es]) => `    <li><a href="${file(p)}"><b>${p}</b><span>${[en, es][t.i]}</span></a></li>`).join('\n')}
  </ul></div>`).join('\n')}
</div></section>
<section><div class="wrap">
  <h2 class="h">${t.howH}</h2><p>${t.howP}</p>
  <ol class="how">
${t.how.map(([h, p, c]) => `    <li><h3>${h}</h3><p>${p}</p><pre tabindex="0"><code>${c}</code></pre><button type="button" class="btn run" data-copy="${c}" data-ok="${t.ok}" data-fail="${t.fail}" hidden>${t.copy}</button></li>`).join('\n')}
  </ol>
</div></section>
</main>
<footer><div class="wrap">
  <a href="${t.lab}">${t.back}</a>
  <a href="https://ggermo.dev/">${t.author}</a>
  <a href="${REPO}/blob/main/LICENSE">${t.license}</a>
  <a href="${REPO}">${t.github}</a>
</div></footer>
</body>
</html>
`;
}

mkdirSync(new globalThis.URL('es/', import.meta.url), { recursive: true });
for (const [lang, t] of Object.entries(T)) writeFileSync(new globalThis.URL(`${t.path}index.html`, import.meta.url), page(lang, t));
