import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  BookOpen, Braces, Coffee, Cpu, GraduationCap, Handshake, Laptop,
  Lightbulb, LockKeyhole, Play, UsersRound, Zap,
} from 'lucide-react';
import { LegacyWorkspace } from './legacy-workspace';
import './public-site.css';

const title = 'AI HUB | مجتمع طلابي للذكاء الاصطناعي في جدة';
const description = 'مجتمع طلابي في جدة يحوّل تعلّم الذكاء الاصطناعي إلى تجارب ومشاريع مشتركة. تعرّف على أنشطتنا وفرص الشراكة.';

export function generateMetadata(): Metadata {
  const origin = process.env.APP_ORIGIN ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
  const base = origin?.startsWith('https://') ? new URL(origin) : undefined;
  return {
    title,
    description,
    robots: { index: true, follow: true },
    ...(base && { metadataBase: base, alternates: { canonical: '/' } }),
    openGraph: {
      title, description, locale: 'ar_SA', type: 'website', siteName: 'AI HUB',
      ...(base && { url: '/', images: [{ url: '/logo.jpg', width: 1214, height: 1296, alt: 'AI HUB' }] }),
    },
    twitter: { card: 'summary', title, description, ...(base && { images: ['/logo.jpg'] }) },
  };
}

const sections = [
  ['#top', 'الرئيسية'], ['#about', 'من نحن'], ['#activities', 'أنشطتنا'], ['#partners', 'الشراكات'],
] as const;

const activities = [
  ['ورش عمل تطبيقية', 'Hands-on Workshops', 'نجرّب الأدوات والنماذج بأنفسنا، ونناقش ما نجح وما يحتاج إلى تحسين.'],
  ['معسكرات تقنية', 'Bootcamps', 'نتعمّق في موضوع تقني ونطبّقه معًا على مراحل.'],
  ['تحديات تقنية', 'Technical Challenges', 'نختبر أفكارنا أمام مشكلة محددة ونقارن طرق الحل.'],
  ['هاكثونات', 'Hackathons', 'نتعاون تحت ضغط الوقت ونقدّم نموذجًا أوليًا قابلًا للتجربة.'],
  ['مشاريع حقيقية', 'Real Projects', 'ننقل الفكرة إلى مشروع قابل للتجربة والتطوير.'],
  ['تبادل المعرفة', 'Peer Learning', 'نشارك ما تعلّمناه ونراجع أعمال بعضنا بعضًا.'],
] as const;

const pillars = [
  { word: 'LEARN', label: 'نتعلّم', detail: 'نكتسب المعرفة ونطوّر مهاراتنا بالممارسة.', Icon: BookOpen },
  { word: 'BUILD', label: 'نبني', detail: 'نحوّل ما نتعلّمه إلى تجارب ومشاريع وحلول.', Icon: Braces },
  { word: 'SHARE', label: 'نشارك', detail: 'نتبادل الخبرات ونساعد بعضنا على التطوّر.', Icon: UsersRound },
];

const goals = [
  'تطوير مهارات الطلاب العملية في الذكاء الاصطناعي',
  'بناء مجتمع تقني متعاون',
  'تحويل أفكار الطلاب إلى مشاريع حقيقية',
  'تبادل المعرفة والخبرات بين الطلاب',
  'الاستعداد للفرص المهنية في الذكاء الاصطناعي',
];

type Partner = { name: string; secondary: string; Icon: typeof Coffee; logo?: string };
const partnershipCategories: Partner[] = [
  { name: 'المكتبات والقرطاسيات', secondary: 'Stationery & Bookstores', Icon: BookOpen },
  { name: 'المدارس والمؤسسات التعليمية', secondary: 'Educational Institutions', Icon: GraduationCap },
  { name: 'المقاهي', secondary: 'Coffee Shops', Icon: Coffee },
  { name: 'منصات الدورات التعليمية', secondary: 'Online Learning Platforms', Icon: Play },
  { name: 'شركات التقنية والدعم التقني', secondary: 'Technology & Support', Icon: Cpu },
];

function PartnerStrip() {
  return <div className="partner-marquee">
    <input className="marquee-checkbox" type="checkbox" id="pause-partners"/>
    <label className="marquee-pause" htmlFor="pause-partners">
      <span className="pause-label">إيقاف الحركة</span><span className="resume-label">استئناف الحركة</span>
    </label>
    <div className="marquee-window" dir="ltr">
      <div className="marquee-track">
        {[false, true].map((duplicate) => <ul className="marquee-items" aria-hidden={duplicate || undefined} key={String(duplicate)}>
          {partnershipCategories.map(({ name, secondary, Icon, logo }) => <li key={name} dir="rtl">
            {logo ? <Image src={logo} width={32} height={32} alt=""/> : <Icon size={23} aria-hidden="true"/>}
            <span><strong>{name}</strong><small lang="en" dir="ltr">{secondary}</small></span>
          </li>)}
        </ul>)}
      </div>
    </div>
  </div>;
}

function BuildersLink({ className = '' }: { className?: string }) {
  return <Link className={`site-button portal-link ${className}`} href="/builders" prefetch={false}>
    <LockKeyhole size={15} aria-hidden="true"/><span lang="en" dir="ltr">Builders Login</span>
  </Link>;
}

export default function PublicHome() {
  const configured = process.env.AI_HUB_PARTNERSHIP_EMAIL?.trim();
  const partnershipEmail = configured && /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(configured) ? configured : undefined;
  return <div className="community-site" lang="ar" dir="rtl" id="top">
    <LegacyWorkspace/>
    <a className="site-skip" href="#public-main">تخطّ إلى المحتوى</a>
    <header className="site-header">
      <div className="site-frame site-header-inner">
        <a className="site-brand" href="#top" aria-label="AI HUB، الرئيسية">
          <Image src="/logo.jpg" alt="" width={50} height={53} preload/>
          <span lang="en" dir="ltr">AI HUB</span>
        </a>
        <nav aria-label="التنقّل الرئيسي">{sections.map(([href,label]) => <a key={href} href={href}>{label}</a>)}</nav>
        <BuildersLink/>
      </div>
    </header>
    <main id="public-main">
      <section className="site-frame public-hero" aria-labelledby="site-title">
        <div className="hero-text">
          <div className="hero-location"><span/>جدّة، المملكة العربية السعودية</div>
          <h1 id="site-title">نتعلّم معًا.<br/>نبني معًا.<br/><em>ونصنع المستقبل.</em></h1>
          <p>مجتمع طلابي في جدة يجمع الشغوفين بالذكاء الاصطناعي ويحوّل المعرفة إلى تجربة عملية.</p>
          <div className="hero-actions">
            <a className="site-button site-button-dark" href="#about">تعرّف علينا</a>
            <a className="site-button site-button-outline" href="#partners">فرص الشراكة</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="orbit orbit-wide" aria-hidden="true"/><div className="orbit orbit-near" aria-hidden="true"/>
          <Image src="/emblem.png" className="hero-emblem" width={600} height={600} sizes="(max-width: 700px) 86vw, 46vw" alt="" preload/>
          <div className="hero-signature" lang="en" dir="ltr"><strong>AI HUB</strong><span>Learn · Build · Share</span></div>
        </div>
      </section>

      <section className="site-frame site-about" id="about">
        <header><span className="site-kicker">من نحن</span><h2>من الطلاب،<br/>ومن أجل الطلاب.</h2></header>
        <div><p>أسّس طلاب في جدة AI HUB ليطوّروا مهاراتهم في الذكاء الاصطناعي ويتبادلوا خبراتهم ويبنون مشاريع حقيقية معًا.</p>
          <p>التعلّم عندنا يبدأ بالسؤال، ثم التجربة مع أشخاص يشاركونك الطموح.</p></div>
      </section>

      <section className="site-activities" id="activities">
        <div className="site-frame activities-grid">
          <header><span className="site-kicker">أنشطتنا</span><h2>كيف نتعلّم؟</h2><p>الطلاب ينظّمون الأنشطة ويجرّبون ويشاركون نتائجهم.</p><span className="activity-mark" aria-hidden="true"><Zap size={43}/></span></header>
          <div className="activity-list">
            {activities.map(([ar,en,detail]) => <details key={en}>
              <summary><strong>{ar}</strong><span lang="en" dir="ltr">{en}</span><span className="activity-plus" aria-hidden="true"/></summary>
              <p>{detail}</p>
            </details>)}
          </div>
        </div>
      </section>

      <section className="site-frame site-pillars" aria-labelledby="philosophy-title">
        <header><span className="site-kicker">فلسفتنا</span><h2 id="philosophy-title">نبني المعرفة.<br/>ونصنع الفرص.</h2></header>
        <div className="pillar-grid">{pillars.map(({word,label,detail,Icon}) => <article key={word}>
          <Icon size={24} aria-hidden="true"/><span lang="en" dir="ltr">{word}</span><h3>{label}</h3><p>{detail}</p>
        </article>)}</div>
      </section>

      <section className="site-frame site-impact">
        <header><span className="site-kicker">أهدافنا</span><h2>الأثر الذي نسعى إليه.</h2></header>
        <ul>{goals.map((goal) => <li key={goal}><Lightbulb size={17} aria-hidden="true"/>{goal}</li>)}</ul>
      </section>

      <section className="site-partners" id="partners">
        <div className="site-frame partners-header">
          <header><span className="site-kicker"><Handshake size={17} aria-hidden="true"/> فرص الشراكة</span><h2>شراكات تصنع الأثر.</h2>
            <p>نسعى لبناء شراكات تدعم رحلة الطلاب وتساهم في تطوير المجتمع التقني.</p></header>
          <a className="site-button site-button-dark" href={partnershipEmail ? `mailto:${partnershipEmail}` : '#partnership-contact'}>كن شريكًا في صناعة الأثر</a>
        </div>
        <PartnerStrip/>
        {!partnershipEmail && <p className="site-frame partnership-contact" id="partnership-contact">سننشر قناة التواصل للشراكات هنا عند اعتمادها.</p>}
      </section>

      <section className="site-frame builders-public">
        <div className="builders-band">
          <Laptop size={27} aria-hidden="true"/>
          <div><h2 lang="en" dir="ltr">AI HUB Builders</h2><p>مساحة رقمية خاصة للأعضاء المدعوين، تجمع المهارات والأنشطة والموارد ومتابعة التقدّم.</p></div>
          <BuildersLink/>
        </div>
      </section>
    </main>
    <footer className="site-frame site-footer">
      <a className="site-brand" href="#top"><Image src="/logo.jpg" alt="" width={42} height={45}/><span lang="en" dir="ltr">AI HUB</span></a>
      <span lang="en" dir="ltr">Learn · Build · Share</span>
    </footer>
  </div>;
}
