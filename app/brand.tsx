import Image from 'next/image';
import { Globe2, LockKeyhole } from 'lucide-react';
import { setLocale } from './actions';
import { copy, type Locale } from '../lib/i18n';

export function Language({ locale }: { locale: Locale }) {
  return <form action={setLocale}><input type="hidden" name="locale" value={locale === 'ar' ? 'en' : 'ar'}/>
    <button className="language"><Globe2 size={17}/>{copy[locale].locale}</button>
  </form>;
}

export function Gate({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = copy[locale];
  return <main className="gate">
    <section className="brand-stage">
      <div className="brand-lines" aria-hidden="true"/>
      <Image className="stage-emblem" src="/emblem.png" alt="" width={520} height={520} priority unoptimized />
      <div className="brand-copy">
        <p className="eyebrow">{t.philosophy}</p>
        <h1>{t.slogan[0]}<br/>{t.slogan[1]}</h1>
      </div>
    </section>
    <section className="gate-side">
      <div className="gate-top"><span className="badge"><LockKeyhole size={15}/>{t.private}</span><Language locale={locale}/></div>
      <div className="gate-content">
        <Image className="logo" src="/logo.jpg" alt="AI HUB" width={76} height={81} priority unoptimized />
        {children}
      </div>
      <footer className="gate-footer"><span>AI HUB</span><span>{t.workspace}</span></footer>
    </section>
  </main>;
}
