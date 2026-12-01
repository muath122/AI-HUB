import { ChartNoAxesColumn, Layers3 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { copy, type Locale } from '../lib/i18n';
import { skillLevels } from '../lib/skills';

export function SkillChart({ locale, total, ratings, admin }: {
  locale: Locale; total: number; ratings: number[]; admin: boolean;
}) {
  const t = copy[locale];
  const count = ratings.filter((rating) => rating >= 1 && rating <= 4).length;
  const coverage = total ? Math.round(count / total * 100) : 0;
  const distribution = skillLevels.map((_,index) => ratings.filter((rating) => rating === index + 1).length);
  const max = Math.max(1,...distribution);
  return <section className="home-overview" aria-label={t.progressTitle}>
    <article className="insight-card coverage-card">
      <div className="insight-heading"><Layers3 size={18}/><h2>{t.progressTitle}</h2></div>
      <div className="coverage-content">
        <div className="coverage-ring" aria-hidden="true" style={{ '--coverage': `${coverage}%` } as CSSProperties}><span>{coverage}%</span></div>
        <div><strong><bdi>{count} / {total}</bdi></strong><span>{admin ? t.teamRated : t.rated}</span></div>
      </div>
    </article>
    <article className="insight-card">
      <div className="insight-heading"><ChartNoAxesColumn size={18}/><h2>{t.distribution}</h2></div>
      <ul className="distribution" dir="ltr">
        {distribution.map((amount,index) => <li key={skillLevels[index]}>
          <span>{skillLevels[index]}</span>
          <span className="bar-track" aria-hidden="true"><i style={{ width: `${amount / max * 100}%` }}/></span>
          <strong>{amount}</strong>
        </li>)}
      </ul>
    </article>
  </section>;
}
