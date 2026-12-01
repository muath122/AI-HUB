'use client';

import { useState } from 'react';
import { Check, Layers3 } from 'lucide-react';
import { copy, type Locale } from '../lib/i18n';
import { MemberForm } from './forms';

import { skillLevels } from '../lib/skills';

export function SkillPicker({ locale, builder, domains, ratings }: {
  locale: Locale;
  builder?: string;
  domains: { id: string; name: string }[];
  ratings: Record<string, number>;
}) {
  const [domain, setDomain] = useState(domains[0]?.id ?? '');
  const t = copy[locale];
  return <div className="skill-picker">
    <fieldset className="pick-group">
      <legend>{t.domainName}</legend>
      <div className="domain-options">{domains.map((item) => <button
        type="button" key={item.id} aria-pressed={domain === item.id}
        className="domain-option" onClick={() => setDomain(item.id)}
      ><Layers3 size={15}/><bdi>{item.name}</bdi>{domain === item.id && <Check size={14}/>}</button>)}</div>
    </fieldset>
    {domain && <MemberForm key={domain + ':' + (ratings[domain] ?? 0)} locale={locale} kind={builder ? "level" : "selfLevel"}>
      {builder && <input type="hidden" name="builder" value={builder}/>}
      <input type="hidden" name="domain" value={domain}/>
      <fieldset className="pick-group">
        <legend>{t.level}</legend>
        <div className="level-options" dir="ltr">{skillLevels.map((level,index) => <label key={level}>
          <input type="radio" name="level" value={index + 1} defaultChecked={ratings[domain] === index + 1} required/>
          <span><small>{index + 1}</small>{level}</span>
        </label>)}</div>
      </fieldset>
    </MemberForm>}
  </div>;
}
