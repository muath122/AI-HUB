import { ChevronDown, Layers3, MessageCircle, UserRound } from 'lucide-react';
import { member } from '../lib/auth';
import { copy, type Locale } from '../lib/i18n';
import { MemberForm } from './forms';

const levels = ['Foundation', 'Beginner', 'Intermediate', 'Advanced'] as const;
type Domain = { id: string; name: string };
type Person = { id: string; display_name: string | null; role: 'builder' | 'admin' };
type Progress = { builder_id: string; domain_id: string; level: number };
type Update = { id: string; builder_id: string; body: string; created_at: string };
const label = (person: Person) => person.display_name || `${person.role === 'admin' ? 'Admin' : 'Builder'} · ${person.id.slice(-6)}`;

function SkillList({ domains, progress, locale }: { domains: Domain[]; progress: Progress[]; locale: Locale }) {
  const t = copy[locale];
  if (!domains.length) return <p>{t.noDomains}</p>;
  const byDomain = new Map(progress.map((record) => [record.domain_id, record.level]));
  return <div className="skill-grid">{domains.map((domain) => {
    const level = byDomain.get(domain.id) ?? 0;
    return <article className="panel skill-card" key={domain.id}>
      <div className="skill-card-head"><span className="tile-icon"><Layers3 size={19}/></span><h3 dir="auto">{domain.name}</h3></div>
      <p className="skill-current">{level ? <bdi>{levels[level - 1]}</bdi> : t.unassessed}</p>
      <ol className="skill-steps" dir="ltr" aria-label={t.level}>
        {levels.map((step, index) => <li key={step} data-complete={index < level} aria-current={index + 1 === level ? 'step' : undefined}><span/>{step}</li>)}
      </ol>
    </article>;
  })}</div>;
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
  if (!session) return <section id="skills"><header className="section-header"><h2>{t.skills}</h2></header>
    <SkillList locale={locale} domains={[{ id: 'sample', name: 'Machine Learning' }]} progress={[{ builder_id: 'demo', domain_id: 'sample', level: 2 }]}/>
  </section>;
  const { client, profile } = session;
  const admin = profile.role === 'admin';
  const [domainResult, progressResult, assignmentResult, updateResult, peopleResult, mentorResult] = await Promise.all([
    client.from('skill_domains').select('id,name').order('name'),
    client.from('skill_progress').select('builder_id,domain_id,level'),
    admin ? client.from('mentor_assignments').select('builder_id,mentor_id') : null,
    client.from('mentor_updates').select('id,builder_id,body,created_at').order('created_at', { ascending: false }),
    admin ? client.from('profiles').select('id,display_name,role').eq('active', true).order('display_name') : null,
    admin ? null : client.rpc('assigned_mentor_label'),
  ]);
  const failed = [domainResult, progressResult, assignmentResult, updateResult, peopleResult, mentorResult].some((result) => result?.error);
  const domains: Domain[] = domainResult.data ?? [];
  const progress: Progress[] = progressResult.data ?? [];
  const entries: Update[] = updateResult.data ?? [];
  const people: Person[] = peopleResult?.data ?? [];
  const builders = people.filter((person) => person.role === 'builder');
  const mentors = people.filter((person) => person.role === 'admin');
  const assignments = new Map(assignmentResult?.data?.map((row) => [row.builder_id, row.mentor_id]));
  return <section id="skills">
    <header className="section-header"><h2>{admin ? t.manageSkills : t.skills}</h2></header>
    {failed ? <p role="status" className="error">{t.error}</p> : admin ? <>
      <details className="panel skill-manage">
        <summary><span className="tile-icon"><Layers3 size={19}/></span><strong>{t.domains}</strong><ChevronDown size={18}/></summary>
        <div className="skill-detail">
          {domains.length > 0 && <p className="domain-list" dir="auto">{domains.map((domain) => domain.name).join(' · ')}</p>}
          <MemberForm locale={locale} kind="domain"><label>{t.domainName}<input name="name" maxLength={80} required dir="auto"/></label></MemberForm>
        </div>
      </details>
      {!builders.length && <p>{t.noBuilders}</p>}
      {builders.map((builder) => {
        const mentor = assignments.get(builder.id);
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
              {domains.length > 0 && <MemberForm locale={locale} kind="level">
                <input type="hidden" name="builder" value={builder.id}/>
                <label>{t.domainName}<select name="domain" required>{domains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}</select></label>
                <label>{t.level}<select dir="ltr" name="level" defaultValue="" required>
                  <option value="" disabled>{t.selectLevel}</option>
                  {levels.map((step, index) => <option key={step} value={index + 1}>{step}</option>)}
                </select></label>
              </MemberForm>}
            </div>
            <SkillList domains={domains} progress={progress.filter((record) => record.builder_id === builder.id)} locale={locale}/>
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
      <SkillList domains={domains} progress={progress} locale={locale}/>
      <section className="panel mentor-section">
        <div className="skill-card-head"><span className="tile-icon"><MessageCircle size={19}/></span><h3>{t.mentoring}</h3></div>
        <p>{mentorResult?.data ? <><bdi>Mentor</bdi> · <bdi>{mentorResult.data}</bdi></> : t.unassigned}</p>
        <Updates locale={locale} entries={entries}/>
      </section>
    </>}
  </section>;
}
