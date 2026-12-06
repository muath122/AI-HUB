import { writeFile } from 'node:fs/promises';

const portal = 'https://ai-hub-lovat-nine.vercel.app/builders';
const inbox = 'aistudenthub8@gmail.com';
const socials = [
  ['LinkedIn', 'https://www.linkedin.com/company/ai-hub-jed/'],
  ['X', 'https://x.com/aihub67?s=11'],
];
const siteUrl = (process.env.AI_HUB_PUBLIC_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined))?.replace(/\/$/, '');
const translations = {
  en: {
    language: 'العربية', languagePath: '/ar/', languageCode: 'ar',
    title: 'AI HUB | Student-led AI community in Jeddah',
    description: 'A nonprofit, student-led AI community in Jeddah. We learn together, build real projects, and share what we discover.',
    socialLabel: 'AI HUB social accounts', skip: 'Skip to content', nav: ['Home', 'About', 'Activities', 'Partnerships'], location: 'Jeddah, Saudi Arabia',
    hero: ['Learn together.', 'Build together.', 'Shape what’s next.'],
    aboutLink: 'Meet AI HUB', partnershipLink: 'Explore partnerships',
    about: ['About us', 'By students. For students.', 'Students in Jeddah founded AI HUB as a nonprofit community to develop AI skills, exchange knowledge, and build real projects together.', 'Learning starts with a question and gets stronger through practice with people who share your curiosity.'],
    activities: ['Our activities', 'How we learn', 'Students organize activities, experiment, and share what they find.'],
    activityRows: [
      ['Hands-on Workshops', 'Try tools and models, then discuss what worked and why.'],
      ['Bootcamps', 'Explore a technical subject through focused, step-by-step practice.'],
      ['Technical Challenges', 'Solve a specific problem and compare approaches.'],
      ['Hackathons', 'Work in a team and turn an idea into a working prototype.'],
      ['Real Projects', 'Build something others can try and improve.'],
      ['Peer Learning', 'Share what you learned and review each other’s work.'],
    ],
    philosophy: ['Our philosophy', 'Build knowledge.', 'Create opportunity.'],
    pillars: [['Learn', 'Build skills through practice.'], ['Build', 'Turn knowledge into experiments and projects.'], ['Share', 'Exchange experience and help each other grow.']],
    impact: ['Our goals', 'What we aim to change', ['Develop practical AI skills', 'Build a collaborative technical community', 'Help students turn ideas into real projects', 'Share knowledge and experience', 'Prepare for careers in AI']],
    partners: ['Partnership opportunities', 'Partners in student growth', 'We welcome partnerships that support students and help grow the technical community.', 'Partner with us', 'Pause motion', 'Resume motion'],
    categories: ['Stationery & Bookstores', 'Schools & Educational Institutions', 'Coffee Shops', 'Online Learning Platforms', 'Technology & Technical Support'],
    builders: 'A private, invitation-only workspace for learning resources, activities, and tracking progress.',
  },
  ar: {
    language: 'English', languagePath: '/', languageCode: 'en',
    title: 'AI HUB | مجتمع طلابي للذكاء الاصطناعي في جدة',
    description: 'مجتمع طلابي غير ربحي في جدة يجمع الشغوفين بالذكاء الاصطناعي ويحوّل المعرفة إلى تجربة عملية.',
    socialLabel: 'حسابات AI HUB', skip: 'تخطّ إلى المحتوى', nav: ['الرئيسية', 'من نحن', 'أنشطتنا', 'الشراكات'], location: 'جدّة، المملكة العربية السعودية',
    hero: ['نتعلّم معًا.', 'نبني معًا.', 'ونصنع المستقبل.'],
    aboutLink: 'تعرّف علينا', partnershipLink: 'فرص الشراكة',
    about: ['من نحن', 'من الطلاب، ومن أجل الطلاب.', 'أسّس طلاب في جدة AI HUB كمجتمع غير ربحي يطوّرون فيه مهاراتهم في الذكاء الاصطناعي، ويتبادلون خبراتهم، ويبنون مشاريع حقيقية معًا.', 'التعلّم عندنا يبدأ بالسؤال، ثم التجربة مع أشخاص يشاركونك الطموح.'],
    activities: ['أنشطتنا', 'كيف نتعلّم؟', 'الطلاب ينظّمون الأنشطة ويجرّبون ويشاركون نتائجهم.'],
    activityRows: [
      ['ورش عمل تطبيقية', 'نجرّب الأدوات والنماذج ونناقش ما نجح وما يحتاج إلى تحسين.'],
      ['معسكرات تقنية', 'نتعمّق في موضوع تقني ونطبّقه معًا على مراحل.'],
      ['تحديات تقنية', 'نختبر أفكارنا أمام مشكلة محددة ونقارن طرق الحل.'],
      ['هاكثونات', 'نتعاون ونحوّل فكرة إلى نموذج أولي قابل للتجربة.'],
      ['مشاريع حقيقية', 'ننقل الفكرة إلى مشروع قابل للتجربة والتطوير.'],
      ['تبادل المعرفة', 'نشارك ما تعلّمناه ونراجع أعمال بعضنا بعضًا.'],
    ],
    philosophy: ['فلسفتنا', 'نبني المعرفة.', 'ونصنع الفرص.'],
    pillars: [['نتعلّم', 'نكتسب المعرفة ونطوّر مهاراتنا بالممارسة.'], ['نبني', 'نحوّل ما نتعلّمه إلى تجارب ومشاريع وحلول.'], ['نشارك', 'نتبادل الخبرات ونساعد بعضنا على التطوّر.']],
    impact: ['أهدافنا', 'الأثر الذي نسعى إليه', ['تطوير مهارات الطلاب العملية في الذكاء الاصطناعي', 'بناء مجتمع تقني متعاون', 'تحويل أفكار الطلاب إلى مشاريع حقيقية', 'تبادل المعرفة والخبرات بين الطلاب', 'الاستعداد للفرص المهنية في الذكاء الاصطناعي']],
    partners: ['فرص الشراكة', 'شراكات تصنع الأثر', 'نسعى لبناء شراكات تدعم رحلة الطلاب وتساهم في تطوير المجتمع التقني.', 'كن شريكًا في صناعة الأثر', 'إيقاف الحركة', 'استئناف الحركة'],
    categories: ['المكتبات والقرطاسيات', 'المدارس والمؤسسات التعليمية', 'المقاهي', 'منصات الدورات التعليمية', 'شركات التقنية والدعم التقني'],
    builders: 'مساحة رقمية خاصة للأعضاء المدعوين، تجمع الأنشطة والموارد ومتابعة التقدّم.',
  },
};

const fragments = ['top', 'about', 'activities', 'partners'];
const words = ['LEARN', 'BUILD', 'SHARE'];
const logo = '<img src="/assets/logo.jpg" width="44" height="44" alt="AI HUB">';
const login = `<a class="site-button portal-link" href="${portal}" lang="en" dir="ltr">Builders Login</a>`;

function render(lang, t) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const path = lang === 'ar' ? '/ar/' : '/';
  const social = siteUrl ? `<link rel="canonical" href="${siteUrl}${path}"><meta property="og:url" content="${siteUrl}${path}"><meta property="og:image" content="${siteUrl}/assets/logo.jpg"><link rel="alternate" hreflang="en" href="${siteUrl}/"><link rel="alternate" hreflang="ar" href="${siteUrl}/ar/">` : '';
  const categories = t.categories.map((name, index) => `<li dir="${dir}"><span><strong>${name}</strong>${lang === 'ar' ? `<small lang="en" dir="ltr">${translations.en.categories[index]}</small>` : ''}</span></li>`).join('');
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${t.title}</title><meta name="description" content="${t.description}">
  <meta name="theme-color" content="#f9faf8"><meta property="og:type" content="website"><meta property="og:site_name" content="AI HUB">
  <meta property="og:title" content="${t.title}"><meta property="og:description" content="${t.description}">
  ${social}<link rel="icon" href="/assets/icon-192.png"><link rel="stylesheet" href="/site.css">
</head>
<body class="community-site" id="top">
  <a class="site-skip" href="#public-main">${t.skip}</a>
  <header class="site-header"><div class="site-frame site-header-inner">
    <a class="site-brand" href="#top">${logo}<span lang="en" dir="ltr">AI HUB</span></a>
    <nav>${t.nav.map((label,index) => `<a href="#${fragments[index]}">${label}</a>`).join('')}</nav>
    <div class="site-account"><a class="site-language" href="${t.languagePath}" lang="${t.languageCode}">${t.language}</a>${login}</div>
  </div></header>
  <main id="public-main">
    <section class="site-frame public-hero">
      <div class="hero-text">
        <div class="hero-location"><span></span>${t.location}</div>
        <h1>${t.hero[0]}<br>${t.hero[1]}<br><em>${t.hero[2]}</em></h1>
        <p>${t.description}</p>
        <div class="hero-actions"><a class="site-button site-button-dark" href="#about">${t.aboutLink}</a><a class="site-button site-button-outline" href="#partners">${t.partnershipLink}</a></div>
      </div>
      <div class="hero-visual"><div class="orbit orbit-wide"></div><div class="orbit orbit-near"></div>
        <img class="hero-emblem" src="/assets/emblem.png" width="600" height="600" alt="" fetchpriority="high">
        <div class="hero-signature" lang="en" dir="ltr"><strong>AI HUB</strong><span>Learn · Build · Share</span></div>
      </div>
    </section>
    <section class="site-frame site-about" id="about"><header><span class="site-kicker">${t.about[0]}</span><h2>${t.about[1]}</h2></header><div><p>${t.about[2]}</p><p>${t.about[3]}</p></div></section>
    <section class="site-activities" id="activities"><div class="site-frame activities-grid">
      <header><span class="site-kicker">${t.activities[0]}</span><h2>${t.activities[1]}</h2><p>${t.activities[2]}</p></header>
      <div class="activity-list">${t.activityRows.map(([label,detail],index) => `<details><summary><strong>${label}</strong>${lang === 'ar' ? `<span lang="en" dir="ltr">${translations.en.activityRows[index][0]}</span>` : '<span></span>'}<span class="activity-plus" aria-hidden="true"></span></summary><p>${detail}</p></details>`).join('')}</div>
    </div></section>
    <section class="site-frame site-pillars"><header><span class="site-kicker">${t.philosophy[0]}</span><h2>${t.philosophy[1]}<br>${t.philosophy[2]}</h2></header><div class="pillar-grid">
      ${t.pillars.map(([label,detail],index) => `<article><span lang="en" dir="ltr">${words[index]}</span>${lang === 'ar' ? `<h3>${label}</h3>` : ''}<p>${detail}</p></article>`).join('')}
    </div></section>
    <section class="site-frame site-impact"><header><span class="site-kicker">${t.impact[0]}</span><h2>${t.impact[1]}</h2></header><ul>${t.impact[2].map(goal => `<li>${goal}</li>`).join('')}</ul></section>
    <section class="site-partners" id="partners"><div class="site-frame partners-header">
      <header><span class="site-kicker">${t.partners[0]}</span><h2>${t.partners[1]}</h2><p>${t.partners[2]}</p></header>
      <a class="site-button site-button-dark" href="mailto:${inbox}">${t.partners[3]}</a>
    </div><div class="partner-marquee"><input class="marquee-checkbox" type="checkbox" id="pause-partners"><label class="marquee-pause" for="pause-partners"><span class="pause-label">${t.partners[4]}</span><span class="resume-label">${t.partners[5]}</span></label>
      <div class="marquee-window" dir="ltr"><div class="marquee-track"><ul class="marquee-items">${categories}</ul><ul class="marquee-items" aria-hidden="true">${categories}</ul></div></div></div>
    </section>
    <section class="site-frame builders-public"><div class="builders-band"><div><h2 lang="en" dir="ltr">AI HUB Builders</h2><p>${t.builders}</p></div>${login}</div></section>
  </main>
  <footer class="site-frame site-footer"><a class="site-brand" href="#top">${logo}<span lang="en" dir="ltr">AI HUB</span></a><div class="site-footer-contacts"><nav class="site-socials" aria-label="${t.socialLabel}">${socials.map(([name,href]) => `<a href="${href}" lang="en" dir="ltr">${name}</a>`).join('')}</nav><a class="site-contact" href="mailto:${inbox}" dir="ltr">${inbox}</a></div></footer>
</body>
</html>\n`;
}

await writeFile(new URL('./public/index.html', import.meta.url), render('en', translations.en));
await writeFile(new URL('./public/ar/index.html', import.meta.url), render('ar', translations.ar));
