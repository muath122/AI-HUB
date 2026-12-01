'use client';

import { useState } from 'react';
import { ChevronDown, Search, UserRound } from 'lucide-react';
import { copy, type Locale } from '../lib/i18n';
import { MemberForm } from './forms';

export type DirectoryMember = {
  id: string;
  display_name: string | null;
  email: string | null;
  role: 'admin' | 'builder';
  active: boolean;
  joined_at: string;
  email_confirmed_at: string | null;
  last_sign_in_at: string | null;
};

export function MemberDirectory({ members, locale }: { members: DirectoryMember[]; locale: Locale }) {
  const [search, setSearch] = useState('');
  const t = copy[locale];
  const query = search.trim().toLowerCase();
  const filtered = members.filter(({ display_name, email }) =>
    (display_name ?? '').toLowerCase().includes(query) || (email ?? '').toLowerCase().includes(query));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'Asia/Riyadh' });
  const admins = members.filter((person) => person.role === 'admin').length;
  const active = members.filter((person) => person.active && person.email_confirmed_at).length;

  return <>
    <ul className="directory-metrics" aria-label={t.memberDirectory}>
      <li><strong>{members.length}</strong><span>{t.memberDirectory}</span></li>
      <li><strong>{admins}</strong><span>Admins</span></li>
      <li><strong>{active}</strong><span>{t.memberActive}</span></li>
    </ul>
    <label className="directory-search"><Search size={18} aria-hidden="true"/><input type="search" value={search}
      onChange={(event) => setSearch(event.target.value)} aria-label={t.memberSearch} placeholder={t.memberSearch}/></label>
    {filtered.length === 0 ? <p>{t.noMembers}</p> : <div className="directory-list">{filtered.map((person) => {
      const role = person.role === 'admin' ? 'Admin' : 'Builder';
      const status = !person.active ? t.memberInactive : person.email_confirmed_at ? t.memberActive : t.memberPending;
      return <details className="panel skill-manage directory-member" key={person.id}>
        <summary>
          <span className="tile-icon"><UserRound size={18}/></span>
          <span className="directory-identity"><strong dir="auto">{person.display_name || role}</strong>
            {person.email && <bdi>{person.email}</bdi>}</span>
          <span className="directory-role" data-role={person.role}>{role}</span><ChevronDown size={17}/>
        </summary>
        <div className="skill-detail">
          <dl className="directory-details">
            <div><dt>{t.joined}</dt><dd>{date.format(new Date(person.joined_at))}</dd></div>
            <div><dt>{t.lastSignIn}</dt><dd>{person.last_sign_in_at ? date.format(new Date(person.last_sign_in_at)) : t.noSignIn}</dd></div>
          </dl>
          <p className="directory-status">{status}</p>
          {person.role === 'builder' && person.active && person.email_confirmed_at && <MemberForm locale={locale} kind="promotion">
            <input type="hidden" name="member" value={person.id}/>
            <label className="check"><input name="confirm" type="checkbox" required/>{t.promoteConfirm}</label>
          </MemberForm>}
        </div>
      </details>;
    })}</div>}
  </>;
}
