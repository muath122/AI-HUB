import { ChartNoAxesColumn, Layers3 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { copy, type Locale } from '../lib/i18n';
import { skillLevels } from '../lib/skills';

type Domain = { id: string; name: string };
type Rating = { domain_id: string; level: number };

export function SkillChart({ locale, domains, ratings, admin, builderCount }: {
  locale: Locale; domains: Domain[]; ratings: Rating[]; admin: boolean; builderCount: number;
}) {
  const t = copy[locale];
  const total = domains.length * builderCount;
  const byDomain = new Map<string, number[]>();
  for (const { domain_id, level } of ratings) {
    const counts = byDomain.get(domain_id) ?? [0, 0, 0, 0];
    counts[level - 1]++;
    byDomain.set(domain_id, counts);
  }
  const coverage = total ? Math.round(ratings.length / total * 100) : 0;
  const teamView = admin && builderCount > 1;
  return <section className="home-overview" aria-label={t.progressTitle}>
    <article className="insight-card coverage-card">
      <div className="insight-heading"><Layers3 size={18}/><h2>{t.progressTitle}</h2></div>
      <div className="coverage-content">
        <div className="coverage-ring" aria-hidden="true" style={{ '--coverage': `${coverage}%` } as CSSProperties}><span>{coverage}%</span></div>
        <div><strong><bdi>{ratings.length} / {total}</bdi></strong><span>{admin ? t.teamRated : t.rated}</span></div>
      </div>
    </article>
    <article className="insight-card">
      <div className="insight-heading"><ChartNoAxesColumn size={18}/><h2>{admin ? t.distribution : t.selfAssessment}</h2></div>
      {domains.length === 0 ? <p>{t.noDomains}</p> : <ul className="domain-distribution">
        {domains.map((domain) => {
          const counts = byDomain.get(domain.id) ?? [0, 0, 0, 0];
          const assessmentCount = counts.reduce((sum, count) => sum + count, 0);
          const currentLevel = counts.findIndex(Boolean);
          return <li key={domain.id}>
            <div className="domain-distribution-heading">
              <strong dir="auto">{domain.name}</strong>
              {assessmentCount === 0 && <span>{t.unassessed}</span>}
              {!teamView && currentLevel >= 0 && <bdi className="domain-current" data-level={currentLevel + 1}>{skillLevels[currentLevel]}</bdi>}
            </div>
            {teamView ? <>
              <span className="domain-team-bar" dir="ltr" aria-hidden="true">
                {counts.map((count, index) => count > 0 && <i key={skillLevels[index]} data-level={index + 1} style={{ width: `${count / builderCount * 100}%` }}/>)}
              </span>
              {assessmentCount > 0 && <ul className="domain-level-key" aria-label={t.level}>
                {counts.map((count, index) => count > 0 && <li key={skillLevels[index]} data-level={index + 1}><i aria-hidden="true"/><bdi>{skillLevels[index]} · {count}</bdi></li>)}
                {assessmentCount < builderCount && <li>{t.unassessed} · {builderCount - assessmentCount}</li>}
              </ul>}
            </> : <span className="domain-stage-bar" dir="ltr" aria-hidden="true">
              {skillLevels.map((stage, index) => <i key={stage} data-level={index <= currentLevel ? currentLevel + 1 : undefined}/>)}
            </span>}
          </li>;
        })}
      </ul>}
    </article>
  </section>;
}
