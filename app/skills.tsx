import { BrainCircuit, ChevronDown, Eye, Layers3, MessageCircle, Sparkles, UserRound, Workflow } from 'lucide-react';
import { member } from '../lib/auth';
import { copy, type Locale } from '../lib/i18n';
import { MemberForm } from './forms';

import { skillLevels as levels } from '../lib/skills';
import { SkillPicker } from './skill-picker';
import { SkillChart } from './skill-chart';

const domainIcons = new Map([['Machine Learning', BrainCircuit], ['Generative AI', Sparkles], ['Computer Vision', Eye], ['AI Agents', Workflow]]);
type Domain = { id: string; name: string };
type Person = { id: string; display_name: string | null; role: 'builder' | 'admin' };
type Progress = { builder_id: string; domain_id: string; level: number };
type Update = { id: string; builder_id: string; body: string; created_at: string };
const label = (person: Person) => person.display_name || `${person.role === 'admin' ? 'Admin' : 'Builder'} · ${person.id.slice(-6)}`;

function SkillList({ domains, progress, locale }: { domains: Domain[]; progress: Progress[]; locale: Locale }) {
  const t = copy[locale];
  if (!domains.length) return <p>{t.noDomains}</p>;
  const byDomain = new Map(progress.map((record) => [record.domain_id, record.level]));
  return <ul className="skill-overview" aria-label={t.domains}>{domains.map((domain) => {
    const level = byDomain.get(domain.id) ?? 0;
    const Icon = domainIcons.get(domain.name) ?? Layers3;
    return <li className="skill-row" key={domain.id}>
      <span className="tile-icon" aria-hidden="true"><Icon size={18}/></span>
      <div className="skill-label"><strong dir="auto">{domain.name}</strong>
        <span>{level ? <bdi>{levels[level - 1]}</bdi> : t.unassessed}</span></div>
      <div className="skill-score" dir="ltr">
        <span className="skill-meter" aria-hidden="true">{levels.map((step,index) =>
          <i key={step} data-complete={index < level}/>)}</span>
        {level > 0 && <bdi>{level}/4</bdi>}
      </div>
    </li>;
  })}</ul>;
}

function Updates({ entries, locale }: { entries: Update[]; locale: Locale }) {
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'Asia/Riyadh' });
  if (!entries.length) return <p>{copy[locale].noUpdates}</p>;
  return <ul className="mentor-history">{entries.map((update) => <li key={update.id}>
    <p dir="auto">{update.body}</p><time dateTime={update.created_at}>{format.format(new Date(update.created_at))}</time>
  </li>)}</ul>;
}

export async function Skills({ session, locale }: { session: Awaited<ReturnType<typeof member>>; locale: Locale }) {
  const t = copy[locale];
  if (!session) return <><SkillChart locale={locale} domains={[{ id: 'sample', name: 'Machine Learning' }]} ratings={[{ domain_id: 'sample', level: 2 }]} builderCount={1} admin={false}/><section id="skills"><header className="section-header"><h2>{t.skills}</h2></header>
    <SkillList locale={locale} domains={[{ id: 'sample', name: 'Machine Learning' }]} progress={[{ builder_id: 'demo', domain_id: 'sample', level: 2 }]}/>
  </section></>;
  const { client, profile } = session;
  const admin = profile.role === 'admin';
  const [domainResult, progressResult, assignmentResult, updateResult, peopleResult, mentorResult, selfResult] = await Promise.all([
    client.from('skill_domains').select('id,name').order('name'),
    client.from('skill_progress').select('builder_id,domain_id,level'),
    admin ? client.from('mentor_assignments').select('builder_id,mentor_id') : null,
    client.from('mentor_updates').select('id,builder_id,body,created_at').order('created_at', { ascending: false }),
    admin ? client.from('profiles').select('id,display_name,role').eq('active', true).order('display_name') : null,
    admin ? null : client.rpc('assigned_mentor_label'),
    client.from('builder_self_assessments').select('builder_id,domain_id,level'),
  ]);
  const failed = [domainResult, progressResult, assignmentResult, updateResult, peopleResult, mentorResult, selfResult].some((result) => result?.error);
  const domains: Domain[] = domainResult.data ?? [];
  const progress: Progress[] = progressResult.data ?? [];
  const entries: Update[] = updateResult.data ?? [];
  const people: Person[] = peopleResult?.data ?? [];
  const builders = people.filter((person) => person.role === 'builder');
  const mentors = people.filter((person) => person.role === 'admin');
  const assignments = new Map(assignmentResult?.data?.map((row) => [row.builder_id, row.mentor_id]));
  const activeBuilders = new Set(builders.map((builder) => builder.id));
  const self: Progress[] = selfResult.data ?? [];
  const ownSelf = self.filter((entry) => entry.builder_id === profile.id);
  const ratings = admin ? progress.filter((entry) => activeBuilders.has(entry.builder_id)) : ownSelf;
  return <>{!failed && <SkillChart locale={locale} domains={domains} builderCount={admin ? builders.length : 1} ratings={ratings} admin={admin}/>}<section id="skills">
    <header className="section-header"><h2>{admin ? t.manageSkills : t.skills}</h2></header>
    {failed ? <p role="status" className="error">{t.error}</p> : admin ? <>
      <details className="panel skill-manage">
        <summary><span className="tile-icon"><UserRound size={19}/></span><strong>{t.selfAssessment}</strong><ChevronDown size={18}/></summary>
        <div className="skill-detail">
          <SkillList locale={locale} domains={domains} progress={ownSelf}/>
          {domains.length > 0 && <SkillPicker locale={locale} domains={domains}
            ratings={Object.fromEntries(ownSelf.map((record) => [record.domain_id, record.level]))}/>}
        </div>
      </details>
      <details className="panel skill-manage">
        <summary><span className="tile-icon"><Layers3 size={19}/></span><strong>{t.domains}</strong><ChevronDown size={18}/></summary>
        <div className="skill-detail">
          {domains.length > 0 && <ul className="domain-tags">{domains.map((domain) => <li dir="auto" key={domain.id}>{domain.name}</li>)}</ul>}
          <MemberForm locale={locale} kind="domain"><label>{t.domainName}<input name="name" maxLength={80} required dir="auto"/></label></MemberForm>
        </div>
      </details>
      {!builders.length && <p>{t.noBuilders}</p>}
      {builders.map((builder) => {
        const mentor = assignments.get(builder.id);
        const builderProgress = progress.filter((entry) => entry.builder_id === builder.id);
        const builderSelf = self.filter((entry) => entry.builder_id === builder.id);
        const mentorPerson = mentors.find((person) => person.id === mentor);
        return <details className="panel skill-manage" key={builder.id}>
          <summary><span className="tile-icon"><UserRound size={19}/></span><strong dir="auto">{label(builder)}</strong><ChevronDown size={18}/></summary>
          <div className="skill-detail">
            <div className="panels">
              <MemberForm locale={locale} kind="mentor">
                <input type="hidden" name="builder" value={builder.id}/>
                <label>{t.mentor}<select name="mentor" key={mentor ?? 'none'} defaultValue={mentorPerson?.id ?? ''}>
                  <option value="">{t.noMentor}</option>
                  {mentors.map((person) => <option key={person.id} value={person.id}>{label(person)}</option>)}
                </select></label>
              </MemberForm>
            </div>
            <section className="assessment-group">
              <h3>{t.builderAssessment}</h3>
              {builderSelf.length ? <SkillList locale={locale} domains={domains} progress={builderSelf}/> : <p>{t.unassessed}</p>}
            </section>
            <section className="assessment-group">
              <h3>{t.adminAssessment}</h3>
              <SkillList locale={locale} domains={domains} progress={builderProgress}/>
              {domains.length > 0 && <SkillPicker locale={locale} builder={builder.id} domains={domains}
                ratings={Object.fromEntries(builderProgress.map((record) => [record.domain_id, record.level]))}/>}
            </section>
            <div className="mentor-section"><h3>{t.mentoring}</h3>
              {mentor === profile.id && <MemberForm locale={locale} kind="followup">
                <input type="hidden" name="builder" value={builder.id}/>
                <label>{t.note}<textarea dir="auto" name="body" maxLength={1000} rows={3} required/></label>
              </MemberForm>}
              <Updates locale={locale} entries={entries.filter((entry) => entry.builder_id === builder.id)}/>
            </div>
          </div>
        </details>;
      })}
    </> : <>
      <section className="panel self-assessment">
        <h3>{t.selfAssessment}</h3>
        {domains.length > 0 ? <SkillPicker locale={locale} domains={domains}
          ratings={Object.fromEntries(ownSelf.map((record) => [record.domain_id, record.level]))}/>
          : <p>{t.noDomains}</p>}
      </section>
      {progress.length > 0 && <section className="mentor-section">
        <h3>{t.adminAssessment}</h3><SkillList domains={domains} progress={progress} locale={locale}/>
      </section>}
      <section className="panel mentor-section">
        <div className="skill-card-head"><span className="tile-icon"><MessageCircle size={19}/></span><h3>{t.mentoring}</h3></div>
        <p>{mentorResult?.data ? <><bdi>Mentor</bdi> · <bdi>{mentorResult.data}</bdi></> : t.unassigned}</p>
        <Updates locale={locale} entries={entries}/>
      </section>
    </>}
  </section></>;
}
