import Image from 'next/image';
import { cookies } from 'next/headers';
import { Bell, ChevronDown, Layers3, House, Megaphone, UserRoundPlus, UsersRound, LogOut, Settings, ShieldCheck } from 'lucide-react';
import { demoEnabled, member } from '../../lib/auth';
import { copy, asLocale } from '../../lib/i18n';
import { pushKey } from '../../lib/push';
import { openDemo, readAnnouncement, signOut } from '../actions';
import { Gate, Language } from '../brand';
import { MemberDirectory, type DirectoryMember } from '../member-directory';
import { Mascot } from '../mascot';
import { Skills } from '../skills';
import { LoginForm, MemberForm, PwaSettings } from '../forms';

export const dynamic = 'force-dynamic';
type Announcement = { id: string; title: string; body: string; published_at: string };

export default async function Home() {
  const jar = await cookies();
  const locale = asLocale(jar.get('ai_hub_locale')?.value);
  const t = copy[locale];
  const session = await member();
  const demo = !session && demoEnabled() && jar.get('ai_hub_demo')?.value === '1';
  if (!session && !demo) return <Gate locale={locale}>
    <a className="gate-return" href={locale === "ar" ? "https://ai-hub-website-ashen.vercel.app/ar/" : "https://ai-hub-website-ashen.vercel.app/"}>{locale === "ar" ? "موقع AI HUB" : "AI HUB website"}</a>
    <h2>{t.login}</h2><p>{t.intro}</p>
    <LoginForm locale={locale}/>
    <p className="gate-note">{t.privacy}</p>
    {demoEnabled() && <form action={openDemo}><button className="secondary">{t.preview}</button></form>}
  </Gate>;

  const isAdmin = session?.profile.role === 'admin';
  const name = session?.profile.display_name ?? (demo ? (locale === 'ar' ? 'سارة' : 'Sara') : '');
  let announcements: Announcement[] = [];
  let reads = new Set<string>();
  let count: number | null = null;
  let failed = false;
  let directory: DirectoryMember[] | null = null;
  if (session) {
    const [feed, viewed, members, directoryResult] = await Promise.all([
      session.client.from('announcements').select('id,title,body,published_at').order('published_at', { ascending: false }).limit(30),
      session.client.from('announcement_reads').select('announcement_id').eq('member_id', session.user.id),
      isAdmin ? session.client.from('profiles').select('id', { count: 'exact', head: true }).eq('active', true) : null,
      isAdmin ? session.client.rpc('admin_member_directory') : null,
    ]);
    announcements = feed.data ?? [];
    reads = new Set(viewed.data?.map((row) => row.announcement_id));
    count = members?.count ?? null;
    directory = directoryResult?.data ?? null;
    failed = Boolean(feed.error || viewed.error || members?.error);
  } else if (demo) {
    announcements = [{
      id: 'demo',
      title: locale === 'ar' ? 'أهلًا بك في مساحة البنّائين' : 'Welcome to the Builders workspace',
      body: locale === 'ar' ? 'ستجد هنا إعلانات الفريق وتحديثات مساحة العمل.' : 'Team announcements and workspace updates will appear here.',
      published_at: '2026-12-01T06:00:00Z',
    }];
  }
  const unread = announcements.filter((item) => !reads.has(item.id)).length;
  const nav: { href: string; label: string; Icon: typeof Bell }[] = [
    { href: '#home', label: isAdmin ? t.today : t.personalDashboard, Icon: House },
    { href: '#skills', label: t.skills, Icon: Layers3 },
    { href: '#announcements', label: t.inbox, Icon: Bell },
    { href: '#settings', label: t.settings, Icon: Settings },
  ];
  if (isAdmin) nav.push({ href: '#admin', label: t.admin, Icon: ShieldCheck });
  const publicKey = pushKey();

  return <div className="workspace">
    <aside className="rail">
      <a href="#home" className="rail-brand"><Image src="/icon-192.png" width={43} height={43} alt=""/><span>AI HUB<small>{t.workspace}</small></span></a>
      <nav aria-label={t.workspace}>{nav.map(({ href, label, Icon }) => <a key={href} href={href}><Icon size={20}/><span>{label}</span></a>)}</nav>
      <form action={signOut} className="rail-exit"><button className="secondary"><LogOut size={18}/>{t.back}</button></form>
    </aside>
    <main className="workspace-main" id="home">
      <header className="top"><span className="top-brand"><Image src="/icon-192.png" width={32} height={32} alt=""/>{demo ? t.demo : "AI HUB"}</span><div className="top-actions"><Language locale={locale}/><form action={signOut} className="mobile-exit"><button className="language" aria-label={t.back}><LogOut size={18}/></button></form></div></header>
      <section className="welcome">
        <div><p className="eyebrow" dir="ltr">Learn · Build · Share</p><h1>{t.welcome}{name ? (locale === 'ar' ? '، ' : ', ') + name : ''}</h1><span className="role-chip">{isAdmin ? "Admin" : "Builder"}</span></div>
        <Image src="/icon-512.png" width={108} height={108} alt="" />
      </section>
      <Skills locale={locale} session={session}/>
      <section className="feed" id="announcements">
        <header className="section-header"><h2>{t.latest}</h2><span className="badge"><Bell size={16}/>{unread} {t.unread}</span></header>
        {failed && <p role="status" className="error">{t.error}</p>}
        {!failed && announcements.length === 0 && <p className="panel">{t.none}</p>}
        {announcements.map((item) => <article key={item.id} className="panel announcement">
          <h3>{item.title}</h3>
          <time dateTime={item.published_at}>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'Asia/Riyadh' }).format(new Date(item.published_at))}</time>
          <p dir="auto">{item.body}</p>
          <div className="announcement-actions">
          {!demo && !reads.has(item.id) && <form action={readAnnouncement}><input type="hidden" name="id" value={item.id}/><button className="secondary">{t.mark}</button></form>}
          {isAdmin && <details className="announcement-delete">
            <summary>{t.deleteAnnouncement}</summary>
            <MemberForm locale={locale} kind="deleteAnnouncement">
              <input type="hidden" name="id" value={item.id}/>
              <label className="check"><input type="checkbox" name="confirm" required/>{t.confirmDeleteAnnouncement}</label>
            </MemberForm>
          </details>}
          </div>
        </article>)}
      </section>
      {isAdmin && <section id="admin">
        <header className="section-header"><h2>{t.admin}</h2>{count !== null && <span className="badge">{count} {t.members}</span>}</header>
        <a className="panel directory-link" href="#members"><span className="tile-icon"><UsersRound size={19}/></span>{t.memberDirectory}</a>
        <div className="panels"><details className="panel action-panel"><summary><span className="tile-icon"><UserRoundPlus size={19}/></span>{t.invite}<ChevronDown size={16}/></summary>
          <MemberForm kind="invite" locale={locale}><label>{t.email}<input type="email" dir="ltr" name="email" maxLength={254} required/></label></MemberForm>
        </details><details className="panel action-panel"><summary><span className="tile-icon"><Megaphone size={19}/></span>{t.publish}<ChevronDown size={16}/></summary>
          <MemberForm kind="publish" locale={locale}>
            <label>{t.title}<input name="title" maxLength={100} required/></label>
            <label>{t.body}<textarea name="body" maxLength={2000} rows={4} required/></label>
            {publicKey && <label className="check"><input name="push" type="checkbox"/>{t.sendPush}</label>}
          </MemberForm></details></div>
      </section>}
      {isAdmin && <section id="members">
        <header className="section-header"><h2>{t.memberDirectory}</h2><a href="#admin" className="secondary">{t.admin}</a></header>
        {directory === null ? <p role="status" className="error">{t.error}</p> : <MemberDirectory locale={locale} members={directory}/>}
      </section>}
      <section id="settings">
        <header className="section-header"><h2>{t.settings}</h2></header>
        <div className="panels">
          {session && <section className="panel"><h2>{t.profile}</h2><MemberForm locale={locale} kind="profile">
            <label>{t.name}<input name="name" defaultValue={name} maxLength={80} required/></label>
          </MemberForm></section>}
          <PwaSettings locale={locale} publicKey={demo ? null : publicKey}/>
        </div>
      </section>
      <Mascot locale={locale}/>
    </main>
  </div>;
}
